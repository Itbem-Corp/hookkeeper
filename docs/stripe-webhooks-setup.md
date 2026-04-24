# How to Point Stripe Webhooks to HookKeeper

## Goal
Route Stripe events through HookKeeper so you can monitor failures, latency, and retries before they affect customers.

## Before you start
You need:
- a HookKeeper endpoint URL
- your real application webhook URL
- access to your Stripe dashboard

## Recommended flow
Stripe -> HookKeeper -> Your app

This lets HookKeeper receive the event first, log delivery state, and then forward it to your actual backend.

## Step 1: Create a monitored endpoint in HookKeeper
In HookKeeper, create a new endpoint and set:
- Name: `Stripe billing webhooks`
- Target URL: your real app webhook, for example:
  `https://app.yourcompany.com/api/stripe/webhook`

HookKeeper will generate a public URL like:
`https://hooks.hookkeeper.com/hook/endpoint_123`

## Step 2: Open Stripe Webhooks settings
In Stripe:
1. Go to **Developers**
2. Go to **Webhooks**
3. Click **Add destination** or edit an existing endpoint

## Step 3: Set HookKeeper as the destination URL
Paste the HookKeeper URL as the endpoint destination.

Example:
`https://hooks.hookkeeper.com/hook/endpoint_123`

## Step 4: Select events to send
For SaaS billing, start with:
- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

If you use one-time payments, also include:
- `payment_intent.succeeded`
- `payment_intent.payment_failed`

## Step 5: Save and send a test event
Use Stripe's test mode and send a sample event.

Then confirm in HookKeeper:
- event received
- event forwarded to your target URL
- response code displayed correctly
- latency visible

## Step 6: Configure alerts
For Pro:
- enable email alerts

For Team:
- enable email alerts
- enable Slack integration when available

Recommended first alert:
- notify on first failed delivery

## What good looks like
You should be able to see:
- event type
- delivery timestamp
- response code from your app
- retry attempts
- failure history

## Troubleshooting

### Stripe shows delivery failures
Check:
- target URL is reachable
- your app returns a 2xx quickly
- your app does not block on heavy synchronous work
- webhook signing secret in your app still matches Stripe

### HookKeeper receives events but forwarding fails
Check:
- target URL was entered correctly in HookKeeper
- your backend accepts POST requests from HookKeeper
- your backend timeout is not too low

### You are seeing duplicate effects in your app
This is normal for webhook systems if your app is not idempotent.

Fix:
- store Stripe event IDs
- ignore already-processed events
- make billing handlers idempotent

## Recommendation
For billing-critical paths, keep your app webhook handler fast:
- verify signature
- enqueue work
- return 200

Do not perform long database or third-party operations before responding.
