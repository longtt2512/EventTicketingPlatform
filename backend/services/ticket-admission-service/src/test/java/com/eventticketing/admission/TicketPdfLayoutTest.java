package com.eventticketing.admission;

import static org.assertj.core.api.Assertions.*;

import com.eventticketing.admission.application.*;
import com.eventticketing.admission.application.TicketModels.Ticket;

import java.time.Instant;
import java.util.UUID;
import java.nio.file.*;

import org.junit.jupiter.api.Test;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.text.PDFTextStripper;

class TicketPdfLayoutTest {
  @Test
  void ticketAndOrderIdentifiersRoundTripWithoutLigatures() throws Exception {
    var ticket = new Ticket(UUID.fromString("eeba1998-be6c-3989-aff9-8ce27e34d74d"),
        UUID.fromString("328deff7-91f2-4233-88c6-4af5fc841aff"), UUID.randomUUID(),
        "Đêm nhạc", "Nhà hát", "Hà Nội", "Asia/Ho_Chi_Minh", Instant.now().plusSeconds(3600),
        Instant.now().plusSeconds(7200), "Vé thường", "Nguyễn Văn An", "ISSUED", false,
        Instant.now(), null, 1, TicketQr.dataUri("ticket-identifier-test"));
    try (var doc = Loader.loadPDF(new TicketPdfRenderer().render(ticket))) {
      String text = new PDFTextStripper().getText(doc);
      assertThat(text).contains("Mã vé: " + ticket.id(), "Mã đơn: " + ticket.orderId(), "Nguyễn Văn An");
    }
  }

  @Test
  void longVietnameseFieldsAndUnbrokenTextDoNotOverlapQr() throws Exception {
    var t = new Ticket(UUID.fromString("ffffffff-ffff-4fff-bfff-ffffffffffff"), UUID.randomUUID(), UUID.randomUUID(), "Sự kiện âm nhạc và nghệ thuật ".repeat(7), "Nhà hát thử nghiệm ".repeat(10), "Địa chỉ cần giữ đầy đủ thông tin ".repeat(16), "Asia/Ho_Chi_Minh", Instant.now().plusSeconds(3600), Instant.now().plusSeconds(7200), "V".repeat(160), "Nguyễn Thị Người mua có tên dài ".repeat(5), "ISSUED", false, Instant.now(), null, 1, TicketQr.dataUri("layout-fixture-not-a-live-credential"));
    byte[] bytes = new TicketPdfRenderer().render(t);
    try (var doc = Loader.loadPDF(bytes)) {
      assertThat(doc.getNumberOfPages()).isEqualTo(2);
      String text = new PDFTextStripper().getText(doc);
      assertThat(text).contains(t.id().toString(), "Nguyễn", "trang tiếp theo");
      assertThat(text.replaceAll("\\s+", "")).contains("V".repeat(160));
    }
    Path file = Path.of("build/qa/ticket-long.pdf");
    Files.createDirectories(file.getParent());
    Files.write(file, bytes);
  }
}
