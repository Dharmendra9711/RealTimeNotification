import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import NotificationService from './services/NotificationService';

function App() {
  const [notifications, setNotifications] = useState([]);
  const [connected, setConnected] = useState(false);
  const [message, setMessage] = useState('');
  const [notificationType, setNotificationType] = useState('info');
  const notificationServiceRef = useRef(null);

  useEffect(() => {
    // Initialize WebSocket connection
    notificationServiceRef.current = new NotificationService(
      (notification) => {
        setNotifications((prev) => [notification, ...prev]);
      },
      (isConnected) => {
        setConnected(isConnected);
      }
    );

    // Connect to WebSocket
    notificationServiceRef.current.connect();

    return () => {
      if (notificationServiceRef.current) {
        notificationServiceRef.current.disconnect();
      }
    };
  }, []);

  const handleSendNotification = async () => {
    if (!message.trim()) {
      alert('Please enter a message');
      return;
    }

    try {
      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          type: notificationType,
          source: 'user',
        }),
      });

      if (response.ok) {
        setMessage('');
        alert('Notification sent successfully!');
      } else {
        alert('Failed to send notification');
      }
    } catch (error) {
      console.error('Error sending notification:', error);
      alert('Error sending notification');
    }
  };

  const formatTimestamp = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getNotificationClass = (type) => {
    const classes = {
      info: 'notification-info',
      success: 'notification-success',
      warning: 'notification-warning',
      error: 'notification-error',
    };
    return classes[type] || classes.info;
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>Real-Time Notification Service</h1>
          <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
            <span className="status-dot"></span>
            {connected ? 'Connected' : 'Disconnected'}
          </div>
        </header>

        <div className="main-content">
          <div className="send-section">
            <h2>Send Notification</h2>
            <div className="form-group">
              <label htmlFor="message">Message:</label>
              <textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter notification message..."
                rows="3"
              />
            </div>
            <div className="form-group">
              <label htmlFor="type">Type:</label>
              <select
                id="type"
                value={notificationType}
                onChange={(e) => setNotificationType(e.target.value)}
              >
                <option value="info">Info</option>
                <option value="success">Success</option>
                <option value="warning">Warning</option>
                <option value="error">Error</option>
              </select>
            </div>
            <button
              onClick={handleSendNotification}
              className="send-button"
              disabled={!connected}
            >
              Send Notification
            </button>
          </div>

          <div className="notifications-section">
            <h2>Notifications ({notifications.length})</h2>
            <div className="notifications-list">
              {notifications.length === 0 ? (
                <div className="no-notifications">
                  No notifications yet. Send one to see it here!
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`notification-item ${getNotificationClass(notification.type)}`}
                  >
                    <div className="notification-header">
                      <span className="notification-type">{notification.type}</span>
                      <span className="notification-time">
                        {formatTimestamp(notification.timestamp)}
                      </span>
                    </div>
                    <div className="notification-message">{notification.message}</div>
                    {notification.source && (
                      <div className="notification-source">From: {notification.source}</div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
