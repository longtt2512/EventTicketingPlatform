package com.eventticketing.notification;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MailWorker {
  private final JdbcTemplate db;
  private final IdentityContact identity;
  private final JavaMailSender mail;
  private final String web;

  public MailWorker(JdbcTemplate db, IdentityContact identity, JavaMailSender mail, @Value("${app.web-base-url}") String web) {
    this.db = db;
    this.identity = identity;
    this.mail = mail;
    this.web = web;
  }

  @Scheduled(fixedDelayString = "${app.mail.poll-millis:2000}", initialDelayString = "${app.mail.poll-millis:2000}")
  @Transactional
  public void deliver() {
    for (var r : db.queryForList("select * from notification.email_deliveries where delivered_at is null and skipped_at is null and available_at<=clock_timestamp() order by created_at limit 20 for update skip locked")) {
      try {
        UUID order = (UUID) r.get("order_id");
        // A delayed confirmation must not supersede an already sent cancellation.
        if (db.update("""
            update notification.email_deliveries set skipped_at=clock_timestamp()
            where order_id=? and exists (select 1 from notification.ticket_deliveries
              where order_id=? and kind='CANCELLED' and delivered_at is not null)
            """, order, order) > 0) continue;
        var contact = identity.read((UUID) r.get("customer_id"));
        var message = new SimpleMailMessage();
        message.setFrom("no-reply@event-ticketing.local");
        message.setTo(contact.email());
        String link = web + "/account/orders/" + order;
        if ("en".equals(contact.locale())) {
          message.setSubject("Order confirmation - Event Ticketing");
          message.setText("""
              Your order has been confirmed.
              Event: %s
              Order ID: %s
              Total: %s VND
              We'll email you when your tickets are ready.
              View your order: %s""".formatted(r.get("event_name"), order, r.get("total_vnd"), link));
        } else {
          message.setSubject("Xác nhận đơn hàng Event Ticketing");
          message.setText("""
              Đơn hàng của bạn đã được xác nhận.
              Sự kiện: %s
              Mã đơn: %s
              Tổng giá vé: %s VND
              Bạn sẽ nhận thêm email khi vé sẵn sàng.
              Xem trạng thái hiện tại: %s""".formatted(r.get("event_name"), order, r.get("total_vnd"), link));
        }
        mail.send(message);
        db.update("update notification.email_deliveries set delivered_at=clock_timestamp(),attempts=attempts+1 where order_id=?", r.get("order_id"));
      } catch (RuntimeException ex) {
        db.update("update notification.email_deliveries set attempts=attempts+1,available_at=clock_timestamp()+interval '30 seconds' where order_id=?", r.get("order_id"));
      }
    }
  }
}
