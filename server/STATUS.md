# HookKeeper Backend Status

## Current health status
- Status: healthy
- Health check: `GET /health` returns `200 OK`
- Current runtime snapshot:
  - uptime_seconds: 11 at verification time after restart
  - total_events: 5
  - total_endpoints: 11
  - retry_queue_size: 0
- Webhook capture verified against existing endpoint `kwshhe0m`
  - Test event: `c76194be-a298-4da2-a2a1-fab836993d18`
  - Result: stored successfully and forwarded with `response_status=200`

## Verification notes
- `POST /hook/test123` returned `404 ENDPOINT_NOT_FOUND`
- This is expected with current product behavior because webhook IDs must exist in the `endpoints` table before capture
- Event logging was verified using a valid endpoint instead

## Issues found and fixed

### 1. Webhook body parsing was not preserving raw payloads
**Issue**
- `express.json()` was mounted before the webhook route, so JSON webhook bodies were parsed before the raw parser ran
- This breaks raw payload forwarding fidelity and would make future signature verification harder

**Fix**
- Scoped JSON parsing to `/api` only
- Kept `/hook/:endpointId` on `express.raw()`
- Added `getWebhookRequestBody()` so forwarding uses the original payload bytes when possible

### 2. No rate limiting on `/hook`
**Issue**
- Only `/api` routes were rate limited
- Webhook ingress was exposed to abuse or accidental flood traffic

**Fix**
- Added dedicated webhook limiter on `/hook`
- Dev threshold is relaxed, production threshold is stricter

### 3. SSRF exposure in endpoint target URLs
**Issue**
- `target_url` validation allowed localhost/private-network destinations
- That could be abused to hit internal services or metadata endpoints

**Fix**
- Hardened URL validation to reject localhost and common private/link-local ranges

## Code review findings

### Security hardening
- Good:
  - `helmet()` enabled
  - input validation exists for IDs and names
  - response errors are standardized
- Gaps / next:
  - No authentication or authorization on `/api`
  - No webhook signature support yet
  - CORS is permissive in development
  - SSRF guard is hostname-based only, not DNS-resolution based

### Rate limiting
- Improved during this pass
- `/api` and `/hook` are now both limited
- Recommendation: move limits to env vars and tune by plan tier or trusted source IPs

### Error handling quality
- Generally acceptable for MVP
- Centralized error responses are in place
- Recommendation: add structured logs with request IDs and avoid `console.error` as the long-term logging strategy

### Database optimization
- Existing indexes are reasonable for MVP
- Main constraint is architectural, not query shape:
  - `sql.js` writes the full DB file on each mutation
  - this will degrade under sustained webhook traffic
- Recommendation: migrate to PostgreSQL before production volume, or at least SQLite with WAL if staying file-based temporarily

## Production hardening recommendations
1. Add authn/authz to endpoint management APIs
2. Add webhook signing / secret verification support
3. Move body-size and rate-limit thresholds to environment variables per environment
4. Replace `sql.js` with PostgreSQL for concurrent writes and durability
5. Add structured logging, request IDs, and basic metrics/alerting
6. Add outbound allowlist or stronger DNS-aware SSRF protection for target URLs
7. Add cleanup/retention policy for old events to keep storage bounded
