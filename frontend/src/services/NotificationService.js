import SockJS from 'sockjs-client';
import { Client } from 'stompjs';

class NotificationService {
  constructor(onNotification, onConnectionChange) {
    this.onNotification = onNotification;
    this.onConnectionChange = onConnectionChange;
    this.stompClient = null;
    this.connected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectDelay = 3000;
  }

  connect() {
    const socket = new SockJS('/ws');
    this.stompClient = Client.over(socket);
    
    this.stompClient.connect({}, 
      () => {
        console.log('Connected to WebSocket');
        this.connected = true;
        this.reconnectAttempts = 0;
        this.onConnectionChange(true);
        
        // Subscribe to notifications topic
        this.stompClient.subscribe('/topic/notifications', (message) => {
          try {
            const notification = JSON.parse(message.body);
            this.onNotification(notification);
          } catch (error) {
            console.error('Error parsing notification:', error);
          }
        });
      },
      (error) => {
        console.error('WebSocket connection error:', error);
        this.connected = false;
        this.onConnectionChange(false);
        this.attemptReconnect();
      }
    );
  }

  attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
      setTimeout(() => {
        this.connect();
      }, this.reconnectDelay);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  disconnect() {
    if (this.stompClient && this.connected) {
      this.stompClient.disconnect(() => {
        console.log('Disconnected from WebSocket');
        this.connected = false;
        this.onConnectionChange(false);
      });
    }
  }

  isConnected() {
    return this.connected;
  }
}

export default NotificationService;
