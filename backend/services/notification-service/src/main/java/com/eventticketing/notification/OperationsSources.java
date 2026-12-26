package com.eventticketing.notification;

import com.fasterxml.jackson.databind.JsonNode;

import java.util.*;

import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class OperationsSources {
  private final Map<String, RestClient> clients = new LinkedHashMap<>();
  private final String token;

  public OperationsSources(Environment env) {
    token = env.getRequiredProperty("app.service-token");
    for (String source : List.of("organization", "commerce", "finance", "operations", "admission")) {
      var factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
      factory.setConnectTimeout(java.time.Duration.ofSeconds(2));
      factory.setReadTimeout(java.time.Duration.ofSeconds(3));
      clients.put(source, RestClient.builder().baseUrl(env.getRequiredProperty("app." + source + "-base-url")).requestFactory(factory).build());
    }
  }

  public JsonNode read(String source, String path) {
    return clients.get(source).get().uri(path).header("X-Service-Token", token).retrieve().body(JsonNode.class);
  }

  public void ack(String source, UUID id) {
    clients.get(source).post().uri("/internal/notifications/{id}/ack", id).header("X-Service-Token", token).retrieve().toBodilessEntity();
  }

  public int hours() {
    for (var setting : read("operations", "/internal/operations/settings").path("settings"))
      if ("reminderLeadHours".equals(setting.path("key").asText())) return setting.path("value").intValue();
    throw new IllegalStateException("Reminder policy unavailable");
  }

  public enum Eligibility { ELIGIBLE, WAITING, CLOSED }

  public Eligibility reminderEligibility(JsonNode p) {
    String query = "/internal/notifications/reminder-check?eventId=" + p.required("eventId").asText()
        + "&userId=" + p.required("userId").asText();
    var order = eligibility(read("commerce", query + "&hours=" + hours()));
    if (order != Eligibility.ELIGIBLE) return order;
    return eligibility(read("admission", query));
  }

  private Eligibility eligibility(JsonNode response) {
    if (response.path("terminal").asBoolean()) return Eligibility.CLOSED;
    return response.path("eligible").asBoolean() ? Eligibility.ELIGIBLE : Eligibility.WAITING;
  }

  public record TicketStatus(String eventName, boolean ready) {}

  public TicketStatus ticketStatus(UUID order, UUID user) {
    var result = read("admission", "/internal/notifications/ticket-check?orderId=" + order + "&userId=" + user);
    String name = result.path("eventName").asText("");
    if (name.isBlank() || !result.path("ready").isBoolean())
      throw new IllegalStateException("Ticket status unavailable");
    return new TicketStatus(name, result.path("ready").asBoolean());
  }
}
