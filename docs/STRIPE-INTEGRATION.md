# Stripe Integration Spec for HookKeeper

## Status
Draft for Week 1 implementation

## Goal
Enable paid self-serve checkout for HookKeeper so early users can subscribe to a monthly plan in minutes.

Primary monetization target: Stripe users who want webhook monitoring fast.

## Plans to support

### Pro
- Price: **$9/month**
- Early-access promo: **$4.50/month for first 3 months**
- Limits:
  - 10 monitored endpoints
  - Email alerts
  - Delivery history and retry visibility
- Target customer:
  - solo founder
  - small SaaS
  - early production workload

### Team
- Price: **$29/month**
- Early-access promo: **$14.50/month for first 3 months**
- Limits:
  - 50 monitored endpoints
  - Email alerts
  - Slack integration
  - Shared team workflows
- Target customer:
  - multiple services
  - shared ownership of incidents
  - growing SaaS team

## Recommended Stripe setup
Use **Stripe Checkout + Stripe Billing** for MVP.

Why:
- fastest path to revenue
- hosted checkout reduces UI work
- supports coupons/trials cleanly
- easy to add customer portal later

## Stripe objects

### Products
1. HookKeeper Pro
2. HookKeeper Team

### Prices
- `price_pro_monthly` = $9/month recurring
- `price_team_monthly` = $29/month recurring

### Coupon / promotion
- `EARLY50_3MO`
- 50% off for 3 billing cycles
- usable by waitlist customers during early access window

## Data model changes

Add billing fields to account or workspace table.

### Required fields
- `stripe_customer_id`
- `stripe_subscription_id`
- `stripe_price_id`
- `plan_code` (`free`, `pro`, `team`)
- `subscription_status`
- `current_period_end`
- `cancel_at_period_end`
- `billing_email`
- `promo_code_applied` nullable

### Suggested entitlement fields
- `max_endpoints`
- `alerts_email_enabled`
- `alerts_slack_enabled`

Do not hardcode plan limits deep in UI and API. Centralize them in a plan config.

## Plan config for MVP

```ts
const PLANS = {
  free: { maxEndpoints: 2, emailAlerts: false, slackIntegration: false },
  pro: { maxEndpoints: 10, emailAlerts: true, slackIntegration: false },
  team: { maxEndpoints: 50, emailAlerts: true, slackIntegration: true },
}
```

## Checkout flow

### Entry points
- pricing section CTA on landing page
- early-access email CTA
- dashboard upgrade CTA when user hits free limits

### Flow
1. User clicks upgrade to Pro or Team.
2. Frontend calls backend endpoint to create Stripe Checkout Session.
3. Backend creates checkout session with selected price ID.
4. If eligible, backend applies early-access coupon.
5. User completes hosted Stripe Checkout.
6. Stripe redirects user to success page.
7. Webhook confirms `checkout.session.completed` and/or subscription events.
8. Backend updates local billing state.
9. Account entitlements are activated immediately after webhook confirmation.

### Success URL
`/billing/success?session_id={CHECKOUT_SESSION_ID}`

### Cancel URL
`/pricing?checkout=canceled`

## Backend endpoints

### POST `/api/billing/checkout-session`
Create checkout session.

Request:
```json
{
  "plan": "pro",
  "email": "user@company.com",
  "promoCode": "EARLY50_3MO"
}
```

Response:
```json
{
  "checkoutUrl": "https://checkout.stripe.com/..."
}
```

### POST `/api/billing/webhooks/stripe`
Receive Stripe billing webhooks.

Must verify Stripe signature.

### GET `/api/billing/subscription`
Return current billing state for logged-in account.

### POST `/api/billing/customer-portal`
Create Stripe customer portal session for plan changes and cancellations.

## Stripe webhook events to handle
- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

## Entitlement rules

### Free
- max 2 endpoints
- no email alerts
- no Slack integration

### Pro
- max 10 endpoints
- email alerts enabled
- Slack integration disabled

### Team
- max 50 endpoints
- email alerts enabled
- Slack integration enabled

## Enforcement points
- endpoint creation API must reject creations above plan limit
- alert settings UI must hide or disable unavailable channels
- upgrade prompts should appear when limits are reached

## Security requirements
- verify Stripe webhook signatures
- store Stripe secret keys in env vars only
- do not trust success redirect alone for activation
- billing state changes must be webhook-driven
- log billing errors with enough context for support

## Environment variables
```env
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PRO_MONTHLY=
STRIPE_PRICE_TEAM_MONTHLY=
STRIPE_COUPON_EARLY50_3MO=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

## UX requirements
- pricing cards must show monthly price and included endpoint limits clearly
- early-access discount must be visible but not spammy
- show success state after checkout with next steps
- show payment failure state with retry/update card CTA

## MVP implementation order
1. Create Stripe products and monthly prices
2. Add billing schema fields
3. Build checkout-session backend endpoint
4. Add Stripe webhook endpoint with signature verification
5. Activate entitlements from webhook events
6. Add pricing CTA and success/cancel pages
7. Add customer portal endpoint
8. Add upgrade prompts inside dashboard

## Non-goals for Week 1
- annual billing
- seat-based billing
- usage-based pricing
- invoices outside Stripe defaults
- multiple workspaces per account

## Risks
- if auth/account model is incomplete, billing identity mapping may block fast launch
- if Slack integration is not ready, Team can be sold as "Slack integration rolling out during beta" but this must be explicit
- if webhook processing is delayed, users may complete checkout but not get entitlements immediately

## Recommendation
For revenue in 2 to 4 weeks, keep billing simple:
- monthly only
- Pro and Team only as paid plans
- hosted Stripe Checkout
- webhook-driven entitlement updates
- customer portal for self-serve management
