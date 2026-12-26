package com.eventticketing.admission.api;

import java.util.*;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

@RestController
public class ReminderEligibilityController {
  private final JdbcTemplate db;
  private final String token;

  public ReminderEligibilityController(JdbcTemplate db, @Value("${app.identity.service-token}") String token) {
    this.db = db;
    this.token = token;
  }

  @GetMapping("/internal/notifications/reminder-check")
  public Map<String, Object> check(@RequestParam UUID eventId, @RequestParam UUID userId, @RequestHeader(value = "X-Service-Token", required = false) String supplied) {
    guard(supplied);
    return db.queryForMap("""
        select coalesce(g.state='OPEN' and bool_or(t.status<>'VOIDED'), false) as eligible,
               coalesce(g.state='FROZEN' or (bool_and(t.status='VOIDED') and not exists (
                 select 1 from ticket_admission.issuance_obligations i
                 where i.event_id=g.event_id and i.customer_id=? and i.state='PENDING'
               )), false) as terminal
        from (select ?::uuid as event_id) e
        left join ticket_admission.event_gates g on g.event_id=e.event_id
        left join ticket_admission.tickets t on t.event_id=e.event_id and t.customer_id=?
        group by g.event_id, g.state
        """, userId, eventId, userId);
  }

  @GetMapping("/internal/notifications/ticket-check")
  public Map<String, Object> ticket(@RequestParam UUID orderId, @RequestParam UUID userId,
                                    @RequestHeader(value = "X-Service-Token", required = false) String supplied) {
    guard(supplied);
    var rows = db.queryForList("""
        select coalesce(nullif(i.snapshot->>'eventName',''), g.snapshot->>'name') as "eventName",
               (i.state='READY' and g.state='OPEN' and (g.snapshot->>'endAt')::timestamptz>clock_timestamp()
                 and exists (select 1 from ticket_admission.tickets t where t.order_id=i.order_id and t.status='ISSUED')
               ) as ready
        from ticket_admission.issuance_obligations i
        join ticket_admission.event_gates g on g.event_id=i.event_id
        where i.order_id=? and i.customer_id=?
        """, orderId, userId);
    if (rows.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND, "ORDER_NOT_FOUND", "Ticket order unavailable.");
    return rows.getFirst();
  }

  private void guard(String supplied) {
    if (supplied == null || !java.security.MessageDigest.isEqual(token.getBytes(java.nio.charset.StandardCharsets.UTF_8), supplied.getBytes(java.nio.charset.StandardCharsets.UTF_8)))
      throw new ApiException(HttpStatus.FORBIDDEN, "SERVICE_AUTH_REQUIRED", "Service authentication is required.");
  }
}
