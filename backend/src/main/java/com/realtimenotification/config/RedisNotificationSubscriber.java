package com.realtimenotification.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.realtimenotification.model.Notification;
import com.realtimenotification.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class RedisNotificationSubscriber {

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private ObjectMapper objectMapper;

    public void onMessage(String message) {
        try {
            // Deserialize the JSON message from Redis
            Notification notification = objectMapper.readValue(message, Notification.class);
            // Forward it to local WebSocket clients
            notificationService.sendToLocalClients(notification);
        } catch (Exception e) {
            System.err.println("Error processing Redis message: " + e.getMessage());
        }
    }
}
