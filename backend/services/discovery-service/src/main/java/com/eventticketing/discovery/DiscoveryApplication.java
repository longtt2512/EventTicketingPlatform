package com.eventticketing.discovery;

@org.springframework.scheduling.annotation.EnableScheduling
@org.springframework.boot.autoconfigure.SpringBootApplication
public class DiscoveryApplication {
  public static void main(String[] args) {
    org.springframework.boot.SpringApplication.run(DiscoveryApplication.class, args);
  }
}
