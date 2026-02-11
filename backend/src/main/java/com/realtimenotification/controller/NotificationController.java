package com.realtimenotification.controller;

import com.realtimenotification.model.Notification;
import com.realtimenotification.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "Real-Time Notification Service");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/notifications")
    public ResponseEntity<Map<String, String>> triggerNotification(
            @RequestBody Map<String, String> request) {
        String message = request.getOrDefault("message", "Default notification");
        String type = request.getOrDefault("type", "info");
        String source = request.getOrDefault("source", "system");

        Notification notification = new Notification(message, type, source);
        notificationService.broadcastNotification(notification);

        Map<String, String> response = new HashMap<>();
        response.put("status", "success");
        response.put("message", "Notification broadcasted to all connected clients");
        response.put("notificationId", notification.getId());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
