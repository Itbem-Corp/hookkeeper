const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const { initDb, statements, saveDb } = require('./database');

const app = express();
const PORT = process.env.PORT || 8080;
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`;
const NODE_ENV = process.env.NODE_ENV || 'development';
const JSON_BODY_LIMIT = process.env.JSON_BODY_LIMIT || '1mb';
const WEBHOOK_BODY_LIMIT = process.env.WEBHOOK_BODY_LIMIT || '2mb';

// ============================================
// SECURITY MIDDLEWARE
// ============================================

// Helmet.js - Security headers
app.use(helmet());

// Rate limiting - 100 requests per minute per IP
const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: NODE_ENV === 'production' ? 100 : 500,
  message: { error: 'Too many requests, please try again later', code: 'RATE_LIMIT_EXCEEDED' },
  standardHeaders: true,
  legacyHeaders: false,
});

const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: NODE_ENV === 'production' ? 300 : 2000,
  message: { error: 'Too many webhook requests, please try again later', code: 'WEBHOOK_RATE_LIMIT_EXCEEDED' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api', apiLimiter);
app.use('/hook', webhookLimiter);

// CORS configuration
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowedOrigins = [
    'http://localhost:3000',
    'https://hookkeeper.com',
    'https://www.hookkeeper.com'
  ];
  
  if (NODE_ENV === 'production') {
    if (allowedOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
    }
  } else {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  }
  
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
  
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  next();
});

// Body parsing - keep webhook payload raw for compatibility/signature validation
app.use('/api', express.json({ limit: JSON_BODY_LIMIT }));
app.use('/api', express.urlencoded({ extended: false, limit: JSON_BODY_LIMIT }));
app.use('/hook/:endpointId', express.raw({ type: '*/*', limit: WEBHOOK_BODY_LIMIT }));

// Retry queue: Map<eventId, retryTimeout>
const retryQueue = new Map();

// Retry backoff delays: 5min, 15min, 1hr
const RETRY_DELAYS = [5 * 60 * 1000, 15 * 60 * 1000, 60 * 60 * 1000];
const MAX_RETRIES = 3;

// Server start time for uptime calculation
const SERVER_START_TIME = Date.now();

// ============================================
// INPUT SANITIZATION
// ============================================

function sanitizeString(str, maxLength = 10000) {
  if (typeof str !== 'string') return str;
  return str.substring(0, maxLength).replace(/[<>]/g, '');
}

function isPrivateHostname(hostname) {
  const normalized = hostname.toLowerCase();
  return normalized === 'localhost'
    || normalized === '::1'
    || normalized.endsWith('.local')
    || /^127\./.test(normalized)
    || /^10\./.test(normalized)
    || /^192\.168\./.test(normalized)
    || /^172\.(1[6-9]|2\d|3[0-1])\./.test(normalized)
    || /^169\.254\./.test(normalized)
    || normalized === '0.0.0.0';
}

function isValidUrl(string) {
  try {
    const url = new URL(string);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return false;
    }

    if (isPrivateHostname(url.hostname)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

function getWebhookRequestBody(req) {
  if (Buffer.isBuffer(req.body)) {
    return req.body;
  }

  if (typeof req.body === 'string') {
    return Buffer.from(req.body);
  }

  if (req.body && typeof req.body === 'object') {
    return Buffer.from(JSON.stringify(req.body));
  }

  return Buffer.alloc(0);
}

// ============================================
// STANDARDIZED ERROR RESPONSES
// ============================================

function errorResponse(res, statusCode, message, code) {
  return res.status(statusCode).json({ error: message, code: code });
}

// ============================================
// FORWARD WEBHOOK
// ============================================

async function forwardWebhook(endpoint, requestBody, headers) {
  const startTime = Date.now();
  
  // Clone headers, remove host and content-length
  const forwardHeaders = {};
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== 'host' && key.toLowerCase() !== 'content-length') {
      forwardHeaders[key] = value;
    }
  }
  
  const response = await fetch(endpoint.target_url, {
    method: 'POST',
    headers: forwardHeaders,
    body: requestBody,
    redirect: 'follow',
    signal: AbortSignal.timeout(30000) // 30s timeout
  });
  
  const latencyMs = Date.now() - startTime;
  const responseBody = await response.text();
  
  return {
    status: response.status,
    body: responseBody,
    latencyMs
  };
}

// ============================================
// RETRY LOGIC
// ============================================

function scheduleRetry(eventId, currentRetryCount) {
  if (currentRetryCount >= MAX_RETRIES) {
    statements.updateEvent(eventId, null, null, null, 'failed', currentRetryCount);
    return;
  }
  
  const delay = RETRY_DELAYS[currentRetryCount];
  const newRetryCount = currentRetryCount + 1;
  
  statements.updateEvent(eventId, null, null, null, 'retrying', newRetryCount);
  
  const timeout = setTimeout(() => {
    retryQueue.delete(eventId);
    processWebhookEvent(eventId);
  }, delay);
  
  retryQueue.set(eventId, timeout);
}

async function processWebhookEvent(eventId) {
  const event = statements.getEventById(eventId);
  if (!event) return;
  
  const endpoint = statements.getEndpointById(event.endpoint_id);
  if (!endpoint || !endpoint.is_active) {
    statements.updateEvent(eventId, null, 'Endpoint not found', 0, 'failed', event.retry_count);
    return;
  }
  
  let result;
  try {
    result = await forwardWebhook(endpoint, event.request_body, JSON.parse(event.request_headers || '{}'));
    const status = result.status >= 200 && result.status < 300 ? 'success' : 'failed';
    statements.updateEvent(
      eventId,
      result.status,
      result.body.substring(0, 10000),
      result.latencyMs,
      status,
      event.retry_count
    );
  } catch (error) {
    statements.updateEvent(eventId, 0, error.message, 0, 'failed', event.retry_count);
    scheduleRetry(eventId, event.retry_count);
  }
}

// ============================================
// WEBHOOK ENDPOINT - POST /hook/:endpointId
// ============================================

app.post('/hook/:endpointId', async (req, res) => {
  try {
    const { endpointId } = req.params;
    
    if (!/^[a-zA-Z0-9-]+$/.test(endpointId)) {
      return errorResponse(res, 400, 'Invalid endpoint ID', 'INVALID_ENDPOINT_ID');
    }
    
    const endpoint = statements.getEndpointById(endpointId);
    if (!endpoint) {
      return errorResponse(res, 404, 'Endpoint not found', 'ENDPOINT_NOT_FOUND');
    }
    
    if (!endpoint.is_active) {
      return errorResponse(res, 410, 'Endpoint is inactive', 'ENDPOINT_INACTIVE');
    }
    
    const eventId = uuidv4();
    const rawBody = getWebhookRequestBody(req);
    const requestBody = rawBody.toString('utf8');
    const requestHeaders = JSON.stringify(req.headers);
    
    // Store event as pending first
    statements.insertEvent(eventId, endpointId, requestHeaders, requestBody);
    
    // Forward to target in background (non-blocking)
    forwardWebhook(endpoint, rawBody, req.headers)
      .then(result => {
        const status = result.status >= 200 && result.status < 300 ? 'success' : 'failed';
        statements.updateEvent(
          eventId,
          result.status,
          result.body.substring(0, 10000),
          result.latencyMs,
          status,
          0
        );
        if (status === 'failed') {
          scheduleRetry(eventId, 0);
        }
      })
      .catch(error => {
        statements.updateEvent(eventId, 0, error.message, 0, 'failed', 0);
        scheduleRetry(eventId, 0);
      });
    
    // Return immediately to caller
    res.json({ status: 'received', event_id: eventId });
  } catch (error) {
    console.error('POST /hook/:endpointId error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

// ============================================
// API ENDPOINTS
// ============================================

/**
 * POST /api/endpoints
 * Create new endpoint
 */
app.post('/api/endpoints', (req, res) => {
  try {
    const { target_url, name, user_id } = req.body;
    
    // Validation: target_url is required
    if (!target_url) {
      return errorResponse(res, 400, 'target_url is required', 'MISSING_TARGET_URL');
    }
    
    // Validation: target_url must be http/https only
    if (!isValidUrl(target_url)) {
      return errorResponse(res, 400, 'Invalid target_url format', 'INVALID_TARGET_URL');
    }
    
    // Validation: name must be string, max 100 chars
    if (name !== undefined && name !== null) {
      if (typeof name !== 'string') {
        return errorResponse(res, 400, 'name must be a string', 'INVALID_NAME_TYPE');
      }
      if (name.length > 100) {
        return errorResponse(res, 400, 'name must be 100 characters or less', 'NAME_TOO_LONG');
      }
    }
    
    const userId = user_id || 'default'; // TODO: auth
    const endpoint = statements.insertEndpoint(userId, target_url, sanitizeString(name, 100));
    
    res.json({
      id: endpoint.id,
      url: `${BASE_URL}/hook/${endpoint.id}`,
      target_url: endpoint.target_url,
      name: endpoint.name,
      created_at: endpoint.created_at
    });
  } catch (error) {
    console.error('POST /api/endpoints error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

/**
 * GET /api/endpoints
 * List all endpoints
 */
app.get('/api/endpoints', (req, res) => {
  try {
    const endpoints = statements.getAllEndpoints();
    res.json({
      endpoints: endpoints.map(ep => ({
        id: ep.id,
        url: `${BASE_URL}/hook/${ep.id}`,
        target_url: ep.target_url,
        name: ep.name || `Endpoint ${ep.id.substring(0, 6)}`,
        created_at: ep.created_at,
        is_active: ep.is_active === 1,
        event_count: ep.event_count || 0
      }))
    });
  } catch (error) {
    console.error('GET /api/endpoints error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

/**
 * GET /api/endpoints/:id
 * Get single endpoint
 */
app.get('/api/endpoints/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!/^[a-zA-Z0-9-]+$/.test(id)) {
      return errorResponse(res, 400, 'Invalid endpoint ID', 'INVALID_ENDPOINT_ID');
    }
    
    const endpoint = statements.getEndpointById(id);
    if (!endpoint) {
      return errorResponse(res, 404, 'Endpoint not found', 'ENDPOINT_NOT_FOUND');
    }
    
    res.json({
      endpoint: {
        id: endpoint.id,
        url: `${BASE_URL}/hook/${endpoint.id}`,
        target_url: endpoint.target_url,
        name: endpoint.name || `Endpoint ${endpoint.id.substring(0, 6)}`,
        created_at: endpoint.created_at,
        is_active: endpoint.is_active === 1,
        event_count: endpoint.event_count || 0
      }
    });
  } catch (error) {
    console.error('GET /api/endpoints/:id error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

/**
 * DELETE /api/endpoints/:id
 * Delete endpoint
 */
app.delete('/api/endpoints/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!/^[a-zA-Z0-9-]+$/.test(id)) {
      return errorResponse(res, 400, 'Invalid endpoint ID', 'INVALID_ENDPOINT_ID');
    }
    
    const endpoint = statements.getEndpointById(id);
    if (!endpoint) {
      return errorResponse(res, 404, 'Endpoint not found', 'ENDPOINT_NOT_FOUND');
    }
    
    statements.deleteEndpoint(id);
    res.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/endpoints/:id error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

/**
 * PATCH /api/endpoints/:id
 * Update endpoint (name, is_active)
 */
app.patch('/api/endpoints/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, is_active } = req.body;
    
    if (!/^[a-zA-Z0-9-]+$/.test(id)) {
      return errorResponse(res, 400, 'Invalid endpoint ID', 'INVALID_ENDPOINT_ID');
    }
    
    const endpoint = statements.getEndpointById(id);
    if (!endpoint) {
      return errorResponse(res, 404, 'Endpoint not found', 'ENDPOINT_NOT_FOUND');
    }
    
    // Validation: name must be string, max 100 chars
    if (name !== undefined && name !== null) {
      if (typeof name !== 'string') {
        return errorResponse(res, 400, 'name must be a string', 'INVALID_NAME_TYPE');
      }
      if (name.length > 100) {
        return errorResponse(res, 400, 'name must be 100 characters or less', 'NAME_TOO_LONG');
      }
    }
    
    statements.updateEndpoint(id, sanitizeString(name, 100), is_active);
    res.json({ success: true });
  } catch (error) {
    console.error('PATCH /api/endpoints/:id error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

/**
 * GET /api/endpoints/:id/events
 * Get events for endpoint
 */
app.get('/api/endpoints/:id/events', (req, res) => {
  try {
    const { id } = req.params;
    
    if (!/^[a-zA-Z0-9-]+$/.test(id)) {
      return errorResponse(res, 400, 'Invalid endpoint ID', 'INVALID_ENDPOINT_ID');
    }
    
    const endpoint = statements.getEndpointById(id);
    if (!endpoint) {
      return errorResponse(res, 404, 'Endpoint not found', 'ENDPOINT_NOT_FOUND');
    }
    
    const events = statements.getEventsByEndpoint(id);
    res.json({
      events: events.map(ev => ({
        id: ev.id,
        endpoint_id: ev.endpoint_id,
        received_at: ev.received_at,
        status: ev.status,
        latency_ms: ev.latency_ms,
        response_status: ev.response_status,
        retry_count: ev.retry_count
      }))
    });
  } catch (error) {
    console.error('GET /api/endpoints/:id/events error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

/**
 * POST /api/endpoints/:id/retry
 * Retry a failed event
 */
app.post('/api/endpoints/:id/retry', (req, res) => {
  try {
    const { id } = req.params;
    const { eventId } = req.body;
    
    if (!/^[a-zA-Z0-9-]+$/.test(id)) {
      return errorResponse(res, 400, 'Invalid endpoint ID', 'INVALID_ENDPOINT_ID');
    }
    
    const endpoint = statements.getEndpointById(id);
    if (!endpoint) {
      return errorResponse(res, 404, 'Endpoint not found', 'ENDPOINT_NOT_FOUND');
    }
    
    const event = statements.getEventById(eventId);
    if (!event) {
      return errorResponse(res, 404, 'Event not found', 'EVENT_NOT_FOUND');
    }
    
    // Reset retry count to trigger a fresh retry cycle
    statements.updateEvent(eventId, null, null, null, 'pending', 0);
    
    // Process immediately (non-blocking)
    processWebhookEvent(eventId);
    
    res.json({ status: 'retrying', event_id: eventId });
  } catch (error) {
    console.error('POST /api/endpoints/:id/retry error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

/**
 * GET /api/events/:eventId
 * Get single event details
 */
app.get('/api/events/:eventId', (req, res) => {
  try {
    const { eventId } = req.params;
    
    if (!/^[a-zA-Z0-9-]+$/.test(eventId)) {
      return errorResponse(res, 400, 'Invalid event ID', 'INVALID_EVENT_ID');
    }
    
    const event = statements.getEventById(eventId);
    if (!event) {
      return errorResponse(res, 404, 'Event not found', 'EVENT_NOT_FOUND');
    }
    
    res.json({
      event: {
        id: event.id,
        endpoint_id: event.endpoint_id,
        received_at: event.received_at,
        request_headers: JSON.parse(event.request_headers || '{}'),
        request_body: event.request_body,
        response_status: event.response_status,
        response_body: event.response_body,
        latency_ms: event.latency_ms,
        status: event.status,
        retry_count: event.retry_count
      }
    });
  } catch (error) {
    console.error('GET /api/events/:eventId error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

// ============================================
// HEALTH CHECK - ENHANCED
// ============================================

app.get('/health', (req, res) => {
  try {
    const todayEvents = statements.getEventsToday();
    const totalStats = statements.getTotalStats();
    
    // Calculate uptime in seconds
    const uptimeSeconds = Math.floor((Date.now() - SERVER_START_TIME) / 1000);
    
    // Memory usage
    const memoryUsage = process.memoryUsage();
    const memoryUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024 * 100) / 100;
    const memoryTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024 * 100) / 100;
    
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime_seconds: uptimeSeconds,
      memory: {
        used_mb: memoryUsedMB,
        total_mb: memoryTotalMB
      },
      stats: {
        events_today: todayEvents.count,
        total_events: totalStats.totalEvents,
        total_endpoints: totalStats.totalEndpoints
      },
      retry_queue_size: retryQueue.size
    });
  } catch (error) {
    console.error('GET /health error:', error);
    return errorResponse(res, 500, 'Internal server error', 'INTERNAL_ERROR');
  }
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

process.on('SIGTERM', () => {
  console.log('SIGTERM received, clearing retry queue...');
  for (const [eventId, timeout] of retryQueue) {
    clearTimeout(timeout);
  }
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down...');
  for (const [eventId, timeout] of retryQueue) {
    clearTimeout(timeout);
  }
  process.exit(0);
});

// ============================================
// 404 HANDLER
// ============================================

app.use((req, res) => {
  errorResponse(res, 404, 'Not found', 'NOT_FOUND');
});

// ============================================
// ERROR HANDLER
// ============================================

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  // Don't leak error details in production
  const message = NODE_ENV === 'production' ? 'Internal server error' : err.message;
  errorResponse(res, 500, message, 'INTERNAL_ERROR');
});

// ============================================
// START SERVER
// ============================================

async function start() {
  await initDb();
  console.log('Database initialized');
  
  app.listen(PORT, () => {
    console.log(`HookKeeper server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/health`);
    console.log(`Environment: ${NODE_ENV}`);
  });
}

start().catch(console.error);