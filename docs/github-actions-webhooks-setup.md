# How to Point GitHub Actions Webhooks to HookKeeper

## Goal
Monitor GitHub workflow and repository webhooks through HookKeeper so failures are visible and retryable.

## Common use cases
- deploy notifications
- CI status automation
- release workflows
- internal event pipelines triggered from GitHub

## Recommended flow
GitHub -> HookKeeper -> Your app or automation endpoint

## Step 1: Create a monitored endpoint in HookKeeper
Create an endpoint with:
- Name: `GitHub Actions webhooks`
- Target URL: your actual receiver, for example:
  `https://app.yourcompany.com/api/github/webhook`

HookKeeper will generate a public URL like:
`https://hooks.hookkeeper.com/hook/endpoint_456`

## Step 2: Open GitHub webhook settings
For a repository:
1. Go to **Settings**
2. Go to **Webhooks**
3. Click **Add webhook**

For an organization app or GitHub App, use the corresponding webhook settings page.

## Step 3: Paste the HookKeeper URL
Set **Payload URL** to your HookKeeper endpoint.

Example:
`https://hooks.hookkeeper.com/hook/endpoint_456`

## Step 4: Choose content type
Use:
- `application/json`

## Step 5: Add a secret
Set a webhook secret in GitHub and make sure your downstream app validates it.

Important:
If HookKeeper forwards the original headers, your app can keep validating GitHub signatures normally.
If not, document the forwarding behavior clearly before production use.

## Step 6: Select events
For GitHub Actions related workflows, start with:
- `workflow_run`
- `workflow_job`
- `push`
- `release`

Only subscribe to events you actually use. Less noise, faster debugging.

## Step 7: Test delivery
Use GitHub's recent deliveries view or trigger a real event.

Then confirm in HookKeeper:
- event received
- event forwarded to your target URL
- response code shown
- retry state shown if forwarding fails

## Troubleshooting

### GitHub says delivery failed
Check:
- HookKeeper URL is public and reachable
- your HookKeeper service is online
- request body size is within limits

### HookKeeper gets the event but your app rejects it
Check:
- target URL in HookKeeper is correct
- your app expects the same headers and signature format
- your app returns 2xx fast enough

### Workflows trigger twice or appear duplicated
Check for:
- GitHub retries
- non-idempotent downstream handlers
- multiple webhooks configured for the same repo event

## Recommendation
Use HookKeeper for visibility, but keep downstream handlers idempotent and lightweight. GitHub and Stripe both retry. Your app should tolerate that cleanly.
