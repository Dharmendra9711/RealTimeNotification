# Real-Time Notification Service

A scalable, real-time notification broadcast service using Spring Framework 4 WebSocket backend and React frontend. This PoC demonstrates horizontal scaling with multiple backend instances coordinated through Redis pub/sub.

## Features

- ✅ Multiple users can connect via WebSockets
- ✅ Notifications delivered to all connected users across multiple backend instances
- ✅ Horizontal scaling via Docker
- ✅ REST endpoints for health checks and triggering notifications
- ✅ Redis pub/sub for cross-instance message coordination

## Architecture

```
┌─────────────┐
│   React     │
│  Frontend   │
└──────┬──────┘
       │
       ├──────────────┬──────────────┐
       │              │              │
┌──────▼──────┐ ┌─────▼─────┐ ┌─────▼─────┐
│  Backend-1  │ │ Backend-2 │ │ Backend-N │
│  (Port 8080)│ │(Port 8081)│ │           │
└──────┬──────┘ └─────┬─────┘ └─────┬─────┘
       │              │              │
       └──────────────┴──────────────┘
                      │
              ┌───────▼───────┐
              │     Redis     │
              │   (Pub/Sub)   │
              └───────────────┘
```

## Prerequisites

- Java 8 or higher
- Maven 3.6+
- Node.js 18+ and npm
- Docker and Docker Compose (for containerized deployment)
- Redis (or use Docker Compose which includes Redis)

## Local Development Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Build the project:
```bash
mvn clean package
```

3. Run the application:
```bash
java -jar target/notification-backend-1.0.0.war
```

Or use Maven:
```bash
mvn spring-boot:run
```

The backend will start on `http://localhost:8080`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will start on `http://localhost:3000`

### Redis Setup

Make sure Redis is running on `localhost:6379`. You can use Docker:

```bash
docker run -d -p 6379:6379 redis:7-alpine
```

## Docker Deployment

To run the entire stack with multiple backend instances:

```bash
docker-compose up --build
```

This will start:
- Redis on port 6379
- Backend instance 1 on port 8080
- Backend instance 2 on port 8081
- Frontend on port 3000

## API Endpoints

### Health Check
```
GET /api/health
```

Response:
```json
{
  "status": "UP",
  "service": "Real-Time Notification Service"
}
```

### Trigger Notification
```
POST /api/notifications
Content-Type: application/json

{
  "message": "Your notification message",
  "type": "info",
  "source": "system"
}
```

Response:
```json
{
  "status": "success",
  "message": "Notification broadcasted to all connected clients",
  "notificationId": "uuid-here"
}
```

## WebSocket Connection

The frontend connects to the WebSocket endpoint at `/ws` using SockJS and STOMP protocol.

Notifications are broadcasted to the topic `/topic/notifications`.

## Testing Horizontal Scaling

1. Start the Docker Compose stack:
```bash
docker-compose up
```

2. Open multiple browser tabs/windows to `http://localhost:3000`

3. Send a notification from one tab

4. Observe that all connected clients receive the notification, regardless of which backend instance they're connected to

## Configuration

### Backend Configuration

Edit `backend/src/main/resources/application.properties`:

```properties
server.port=8080
spring.redis.host=localhost
spring.redis.port=6379
```

### Environment Variables (Docker)

- `REDIS_HOST`: Redis host (default: localhost)
- `REDIS_PORT`: Redis port (default: 6379)

## Project Structure

```
RealTimeNotification/
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/realtimenotification/
│   │   │   │   ├── config/          # Spring configuration
│   │   │   │   ├── controller/       # REST controllers
│   │   │   │   ├── service/          # Business logic
│   │   │   │   └── model/            # Data models
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── webapp/
│   ├── pom.xml
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── services/
│   │   │   └── NotificationService.js
│   │   └── index.js
│   ├── public/
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
├── docker-compose.yml
└── README.md
```

## Technologies Used

### Backend
- Spring Framework 4.3.30
- Spring WebSocket
- Spring Messaging
- Spring Data Redis
- Jedis (Redis client)
- Jackson (JSON processing)

### Frontend
- React 18
- SockJS Client
- STOMP.js
- Modern CSS with gradients and animations

## License

This is a Proof of Concept project for demonstration purposes.
