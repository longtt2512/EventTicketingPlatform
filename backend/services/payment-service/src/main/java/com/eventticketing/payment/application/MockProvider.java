package com.eventticketing.payment.application;

import static com.eventticketing.payment.application.PaymentModels.*;
import static com.eventticketing.payment.application.PaymentRepository.*;

import com.fasterxml.jackson.databind.ObjectMapper;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Persistent local provider. Only this boundary manufactures payment outcomes.
 */
@Service
@ConditionalOnProperty(name = "app.mock.enabled", havingValue = "true")
public class MockProvider {
  private final JdbcTemplate db;
  private final PaymentRepository repo;
  private final ReceiptService receipts;
  private final MockProperties config;
  private final ObjectMapper json;
  private final FinancialLedger financial;
  private final PaymentFacts facts;

  public MockProvider(JdbcTemplate db, PaymentRepository repo, ReceiptService receipts, MockProperties config,
                      ObjectMapper json, FinancialLedger financial, PaymentFacts facts) {
    this.financial = financial;
    this.facts = facts;
    this.db = db;
    this.repo = repo;
    this.receipts = receipts;
    this.config = config;
    this.json = json;
  }

  @Transactional
  public Attempt choose(UUID id, UUID actor, String scenario) {
    return choose(id, actor, scenario, false);
  }

  @Transactional
  public Attempt choose(UUID id, UUID actor, String scenario, boolean admin) {
    repo.owner(id, actor, admin);
    var row = db.queryForList("select * from payment.mock_sessions where attempt_id=? for update", id).getFirst();
    var a = repo.get(id);
    if ("EXPIRED".equals(a.status())) throw invalid("Phiên thanh toán đã hết hạn.");
    if (row.get("scenario") != null && !"UNKNOWN".equals(row.get("scenario"))) {
      if (scenario.equals(row.get("scenario"))) return a;
      throw invalid("Kịch bản đã được chọn. Kiểm tra kết quả giao dịch trước khi tiếp tục.");
    }
    Instant available = switch (scenario) {
      case "DELAYED" -> Instant.now().plusSeconds(15);
      case "LATE_SUCCESS" -> a.expiresAt().plusSeconds(2);
      default -> Instant.now();
    };
    String state = scenario.equals("FAILED") ? "FAILED" : scenario.equals("UNKNOWN") ? "PENDING" : "SUCCESS";
    long amount = a.expectedAmount() + (scenario.equals("WRONG_AMOUNT") ? 1000 : 0);
    db.update("update payment.mock_sessions set scenario=?,status=?,received_amount=?,available_at=?,paid_at=?,duplicate_delivery=? where attempt_id=?", scenario, state, amount, scenario.equals("UNKNOWN") ? null : Timestamp.from(available), state.equals("SUCCESS") ? Timestamp.from(available) : null, scenario.equals("DUPLICATE"), id);
    repo.audit(id, actor, "MOCK_SCENARIO", scenario);
    return repo.get(id);
  }

  @Transactional
  public void query(UUID id) {
    var attempt = repo.get(id);
    if (attempt.status().equals("PENDING") && attempt.scenario() == null
        && attempt.paymentMethod() == null && !attempt.expiresAt().isAfter(Instant.now())) {
      closeUnused(attempt.orderId(), id);
      return;
    }
    deliver(id, true);
  }

  // A terminal order or expired hold is only a trigger. The provider must also
  // prove that no method, scheduled outcome or transaction ever existed.
  @Transactional
  public void closeUnused(UUID orderId, UUID id) {
    var events = db.queryForList("select event_id from payment.attempts where id=? and order_id=? and status='PENDING'",
        UUID.class, id, orderId);
    if (events.isEmpty()) return;
    UUID event = events.getFirst();
    financial.lock(event);
    int closed = db.update("""
        update payment.mock_sessions m set status='EXPIRED'
        where m.attempt_id=? and m.status='PENDING' and m.payment_method is null and m.scenario is null
          and m.available_at is null and m.paid_at is null and m.delivered_at is null
          and exists (select 1 from payment.attempts a where a.id=m.attempt_id and a.status='PENDING')
          and not exists (select 1 from payment.transactions t where t.attempt_id=m.attempt_id or t.reference=m.reference)
        """, id);
    if (closed == 0) return;
    db.update("""
        update payment.attempts set status='EXPIRED', result='EXPIRED',
          outcome_at=clock_timestamp(), updated_at=clock_timestamp() where id=?
        """, id);
    repo.audit(id, null, "CHECKOUT_EXPIRED", "Unused local provider session closed without a transaction");
    facts.emit(orderId, "expired", Map.of("attemptId", id, "orderId", orderId, "status", "EXPIRED"));
    financial.changed(event);
  }

  public void deliver(UUID id, boolean query) {
    var rows = db.queryForList("select m.*,a.order_id,a.currency from payment.mock_sessions m join payment.attempts a on a.id=m.attempt_id where m.attempt_id=?", id);
    if (rows.isEmpty()) return;
    var m = rows.getFirst();
    if ("PENDING".equals(m.get("status")) || m.get("available_at") == null || ((Timestamp) m.get("available_at")).toInstant().isAfter(Instant.now()) || (!query && "LOST_CALLBACK".equals(m.get("scenario"))))
      return;
    try {
      // A query verifies the same provider contract as a callback; it never infers success from a browser return.
      int deliveries = Boolean.TRUE.equals(m.get("duplicate_delivery")) ? 2 : 1;
      for (int i = 0; i < deliveries; i++) {
        var r = new Receipt(UUID.randomUUID(), "local-mock", config.merchant(), id, (UUID) m.get("order_id"), (String) m.get("reference"), ((Number) m.get("received_amount")).longValue(), (String) m.get("currency"), (String) m.get("status"), Instant.now(), m.get("paid_at") == null ? null : ((Timestamp) m.get("paid_at")).toInstant());
        String body = json.writeValueAsString(r);
        receipts.receive(body, receipts.sign(body));
      }
      db.update("update payment.mock_sessions set delivered_at=clock_timestamp() where attempt_id=?", id);
    } catch (com.fasterxml.jackson.core.JsonProcessingException ex) {
      throw new IllegalStateException(ex);
    }
  }
}
