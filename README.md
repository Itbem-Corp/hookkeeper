# HookKeeper

**Webhook monitoring for indie hackers and small SaaS teams.**

Receive webhooks, forward them to your targets, and get retry logic when things fail. Simple, reliable, yours.

## Features

- 🌐 **Webhook Reception** - Get a unique URL for each endpoint
- 🔄 **Automatic Retries** - Failed webhooks retry with exponential backoff (5min, 15min, 1hr)
- 📊 **Event History** - Track all webhook deliveries and their status
- ⚡ **Fast & Light** - SQLite for MVP, designed to scale
- 🔒 **Secure by Default** - Helmet.js, rate limiting, input sanitization

## Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │     │                 │
│   Your Service  │────▶│   HookKeeper    │────▶│  Target URL     │
│   (webhook)     │     │   Server        │     │  (your app)     │
│                 │     │                 │     │                 │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │   SQLite DB     │
                        │   (events,      │
                        │    endpoints)   │
                        └─────────────────┘
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repo
git clone <repository-url>
cd hookwatch

# Install frontend dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..
```

### Configuration

Create a `.env` file in the `server/` directory:

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
PORT=8080
BASE_URL=http://localhost:8080
NODE_ENV=development
```

### Run

```bash
# Terminal 1: Run the backend server
cd server && npm run dev

# Terminal 2: Run the frontend (from project root)
npm run dev
```

Visit `http://localhost:3000`

## API Documentation

### Endpoints

#### Create Endpoint
```http
POST /api/endpoints
Content-Type: application/json

{
  "target_url": "https://your-app.com/webhook",
  "name": "My Webhook"
}
```

Response:
```json
{
  "id": "abc123",
  "url": "http://localhost:8080/hook/abc123",
  "target_url": "https://your-app.com/webhook",
  "name": "My Webhook",
  "created_at": "2024-01-15T10:30:00.000Z"
}
```

#### List Endpoints
```http
GET /api/endpoints
```

#### Get Endpoint
```http
GET /api/endpoints/:id
```

#### Update Endpoint
```http
PATCH /api/endpoints/:id
Content-Type: application/json

{
  "name": "Updated Name",
  "is_active": true
}
```

#### Delete Endpoint
```http
DELETE /api/endpoints/:id
```

### Events

#### Get Events for Endpoint
```http
GET /api/endpoints/:id/events
```

#### Get Single Event
```http
GET /api/events/:eventId
```

#### Retry Failed Event
```http
POST /api/endpoints/:id/retry
Content-Type: application/json

{
  "eventId": "event-uuid"
}
```

### Webhooks

#### Receive Webhook (for your users)
```http
POST /hook/:endpointId
Content-Type: application/json

{
  // any payload
}
```

### Health Check

```http
GET /health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime_seconds": 3600,
  "memory": {
    "used_mb": 45.2,
    "total_mb": 128.0
  },
  "stats": {
    "events_today": 150,
    "total_events": 5000,
    "total_endpoints": 25
  },
  "retry_queue_size": 3
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `8080` |
| `BASE_URL` | Base URL for webhook URLs | `http://localhost:8080` |
| `NODE_ENV` | Environment mode | `development` |

## Event Statuses

| Status | Description |
|--------|-------------|
| `pending` | Received, awaiting delivery |
| `success` | Delivered successfully (2xx response) |
| `failed` | Delivery failed after all retries |
| `retrying` | Scheduled for retry |

## Retry Policy

1. **First retry**: 5 minutes
2. **Second retry**: 15 minutes
3. **Third retry**: 1 hour
4. After 3 retries, event is marked as `failed`

## Security Features

- **Helmet.js** - Security headers (XSS protection, content-type sniffing, etc.)
- **Rate Limiting** - 100 requests/minute per IP on API endpoints
- **Input Sanitization** - HTML characters stripped from user input
- **CORS** - Configured for known origins
- **Request Size Limit** - 10MB max body size
- **URL Validation** - Only http/https protocols allowed

## Deployment

### Production Checklist

1. Set `NODE_ENV=production` in environment
2. Configure `BASE_URL` to your production domain
3. Set up proper CORS origins
4. Use a production-grade database (PostgreSQL recommended for scale)
5. Set up monitoring/alerting
6. Configure proper SSL/TLS

### Example Production Setup (PM2)

```bash
cd server
npm install -g pm2
pm2 start server.js --name hookkeeper
pm2 save
pm2 startup
```

### Docker (future)

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY server/package*.json ./
RUN npm ci --only=production
COPY server/ .
EXPOSE 8080
CMD ["node", "server.js"]
```

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: SQLite (MVP) / PostgreSQL (production)
- **Security**: Helmet.js, express-rate-limit

## TODO

- [ ] User authentication
- [ ] Webhook signature verification (HMAC)
- [ ] Slack/Discord notifications
- [ ] API key authentication
- [ ] PostgreSQL support for production
- [ ] WebSocket real-time updates
- [ ] Dashboard analytics

## License

MIT