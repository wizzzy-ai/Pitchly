# Pitchly Level 3 — Real-Time Communication

Level 3 Step 17: Socket.IO integration for real-time WebSocket communication.

## Socket.IO Installation

- Backend: `socket.io@^4.8.1`
- Frontend: `socket.io-client@^4.8.1`

## Real-Time Architecture

### Backend Structure
```
src/sockets/
├── index.js           — Socket.IO server initialization
├── socketAuth.js      — JWT authentication middleware
├── pitchEvents.js     — Pitch subscription events
├── matchEvents.js     — Match subscription events
└── notificationEvents.js — Notification read events
```

### Frontend Structure
```
src/
├── context/
│   ├── SocketContext.jsx       — Socket connection management
│   └── NotificationContext.jsx — Notification state
├── services/
│   └── socketService.js         — Socket.IO client wrapper
└── components/notifications/
    ├── NotificationBell.jsx      — Bell with unread badge
    └── Toast.jsx                 — Non-blocking alerts
```

## Socket Rooms

- `user:{userId}` — Private user notifications
- `owner:{ownerId}` — Pitch owner notifications
- `organizer:{organizerId}` — Event organizer notifications
- `pitch:{pitchId}` — Public pitch availability
- `match:{matchId}` — Public ticket inventory
- `admin` — Administrative events

## Socket Events

### Client → Server
- `pitch:subscribe` — Join pitch room
- `pitch:unsubscribe` — Leave pitch room
- `match:subscribe` — Join match room
- `match:unsubscribe` — Leave match room
- `notification:read` — Mark notification as read
- `notification:read-all` — Mark all as read

### Server → Client
- `notification:new` — New notification received
- `notification:updated` — Notification read status changed
- `notification:read-all` — All notifications marked read
- `pitch:availability-updated` — Pitch availability changed
- `match:inventory-updated` — Ticket inventory changed

## Authentication

Socket connections authenticate using the existing HTTP-only JWT cookie via `socketAuth.js`. The middleware:
- Verifies JWT signature and expiration
- Checks active database session
- Validates account status
- Attaches user to socket object

## Notification Model

Fields:
- recipient (User reference)
- type (enum of notification types)
- title
- message
- relatedResourceType
- relatedResourceId
- actionPath
- isRead
- readAt
- priority
- eventId (for deduplication)

Indexes on recipient, unread status, and eventId for performance.

## API Endpoints

- `GET /api/notifications` — List user notifications
- `GET /api/notifications/unread-count` — Unread count
- `PATCH /api/notifications/:id/read` — Mark as read
- `PATCH /api/notifications/read-all` — Mark all as read
- `DELETE /api/notifications/:id` — Delete notification

## Testing

To test real-time updates:
1. Open two browser sessions with different accounts
2. Subscribe to the same pitch or match
3. Make a booking or ticket purchase in one session
4. Observe real-time notification in the other session

## Known Limitations

- Single-server architecture (no Redis adapter for multi-server)
- MongoDB connection currently fails without Atlas URI (server starts in degraded mode)
- Production deployment requires Socket.IO scaling configuration

## For Internship Demo

1. Show the notification bell with unread badge
2. Demonstrate real-time updates by booking in one tab and seeing notifications in another
3. Explain that Socket.IO uses WebSockets for instant bidirectional communication
4. Contrast with REST APIs which require polling for updates
