const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'hookkeeper.db');
let db = null;

// ============================================
// DATABASE INITIALIZATION
// ============================================

async function initDb() {
  const SQL = await initSqlJs();

  // Load existing db or create new one
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Initialize schema
  db.run(`
    CREATE TABLE IF NOT EXISTS endpoints (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      name TEXT,
      target_url TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      is_active INTEGER DEFAULT 1
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      endpoint_id TEXT NOT NULL,
      received_at TEXT DEFAULT (datetime('now')),
      request_headers TEXT,
      request_body TEXT,
      response_status INTEGER,
      response_body TEXT,
      latency_ms INTEGER,
      status TEXT DEFAULT 'pending',
      retry_count INTEGER DEFAULT 0,
      FOREIGN KEY(endpoint_id) REFERENCES endpoints(id)
    )
  `);

  // Create indexes for performance
  try {
    db.run('CREATE INDEX IF NOT EXISTS idx_events_endpoint_id ON events(endpoint_id)');
    db.run('CREATE INDEX IF NOT EXISTS idx_events_received_at ON events(received_at)');
    db.run('CREATE INDEX IF NOT EXISTS idx_events_status ON events(status)');
    db.run('CREATE INDEX IF NOT EXISTS idx_endpoints_user_id ON endpoints(user_id)');
  } catch (e) {
    // Indexes may already exist (ignore errors)
  }

  saveDb();
  return db;
}

// ============================================
// DATABASE PERSISTENCE
// ============================================

function saveDb() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

// ============================================
// QUERY HELPERS
// ============================================

function all(sql, params = []) {
  try {
    const stmt = db.prepare(sql);
    if (params.length) stmt.bind(params);
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  } catch (error) {
    console.error('Database all error:', error.message);
    throw error;
  }
}

function get(sql, params = []) {
  try {
    const results = all(sql, params);
    return results[0] || null;
  } catch (error) {
    console.error('Database get error:', error.message);
    throw error;
  }
}

function run(sql, params = []) {
  try {
    if (params.length) {
      db.run(sql, params);
    } else {
      db.run(sql);
    }
    saveDb();
  } catch (error) {
    console.error('Database run error:', error.message);
    throw error;
  }
}

// ============================================
// DATABASE OPERATIONS
// ============================================

const statements = {

  insertEndpoint(userId, targetUrl, name = null) {
    const id = generateId();
    const now = new Date().toISOString();
    const endpointName = name || `Endpoint ${id.substring(0, 6)}`;

    run(
      `INSERT INTO endpoints (id, user_id, name, target_url, created_at, is_active) VALUES (?, ?, ?, ?, ?, 1)`,
      [id, userId, endpointName, targetUrl, now]
    );

    return { id, user_id: userId, name: endpointName, target_url: targetUrl, created_at: now, is_active: true };
  },

  getEndpointById(id) {
    return get(`SELECT * FROM endpoints WHERE id = ?`, [id]);
  },

  getAllEndpoints() {
    return all(`
      SELECT e.*, COUNT(ev.id) as event_count 
      FROM endpoints e 
      LEFT JOIN events ev ON e.id = ev.endpoint_id 
      GROUP BY e.id 
      ORDER BY e.created_at DESC
    `);
  },

  deleteEndpoint(id) {
    // Delete all events first
    run(`DELETE FROM events WHERE endpoint_id = ?`, [id]);
    // Delete the endpoint
    run(`DELETE FROM endpoints WHERE id = ?`, [id]);
  },

  updateEndpoint(id, name, is_active) {
    if (name !== undefined) {
      run(`UPDATE endpoints SET name = ? WHERE id = ?`, [name, id]);
    }
    if (is_active !== undefined) {
      run(`UPDATE endpoints SET is_active = ? WHERE id = ?`, [is_active ? 1 : 0, id]);
    }
  },

  insertEvent(eventId, endpointId, requestHeaders, requestBody) {
    const now = new Date().toISOString();
    run(
      `INSERT INTO events (id, endpoint_id, received_at, request_headers, request_body, status, retry_count) VALUES (?, ?, ?, ?, ?, 'pending', 0)`,
      [eventId, endpointId, now, requestHeaders, requestBody]
    );
    return { id: eventId, endpoint_id: endpointId, received_at: now };
  },

  updateEvent(eventId, responseStatus, responseBody, latencyMs, status, retryCount) {
    run(
      `UPDATE events SET response_status = ?, response_body = ?, latency_ms = ?, status = ?, retry_count = ? WHERE id = ?`,
      [responseStatus, responseBody, latencyMs, status, retryCount, eventId]
    );
  },

  getEventById(eventId) {
    return get(`SELECT * FROM events WHERE id = ?`, [eventId]);
  },

  getEventsByEndpoint(endpointId) {
    return all(`SELECT * FROM events WHERE endpoint_id = ? ORDER BY received_at DESC`, [endpointId]);
  },

  getEventsToday() {
    const today = new Date().toISOString().split('T')[0];
    const result = get(`SELECT COUNT(*) as count FROM events WHERE date(received_at) = date(?)`, [today]);
    return { count: result ? result.count : 0 };
  },

  getTotalStats() {
    const eventsResult = get(`SELECT COUNT(*) as total FROM events`);
    const endpointsResult = get(`SELECT COUNT(*) as total FROM endpoints`);
    return {
      totalEvents: eventsResult ? eventsResult.total : 0,
      totalEndpoints: endpointsResult ? endpointsResult.total : 0
    };
  }
};

// ============================================
// ID GENERATION
// ============================================

function generateId() {
  return Math.random().toString(36).substring(2, 10);
}

module.exports = {
  initDb,
  statements,
  saveDb,
  getDb: () => db
};