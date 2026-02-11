package com.realtimenotification.service;

import com.realtimenotification.model.Notification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    @Autowired
    private ChannelTopic notificationTopic;

    public void broadcastNotification(Notification notification) {
        try {
            // Serialize notification to JSON and publish to Redis for cross-instance coordination
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            String json = mapper.writeValueAsString(notification);
            redisTemplate.convertAndSend(notificationTopic.getTopic(), json);
        } catch (Exception e) {
            System.err.println("Error broadcasting notification: " + e.getMessage());
        }
    }

    public void sendToLocalClients(Notification notification) {
        // Send to all connected clients on this instance
        messagingTemplate.convertAndSend("/topic/notifications", notification);
    }
}
