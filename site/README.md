# MentionTally site

Astro on Cloudflare Workers. The landing form (`POST /api/request`) stores free-score requests in D1.

```bash
npm install
npx wrangler d1 migrations apply mentiontally --local   # once, creates the local table
npm run dev                                      # http://localhost:4321
npm test                                         # form validation
```

Local secrets: `cp .dev.vars.example .dev.vars` (Cloudflare's Turnstile test keys, no real secret).

## First deploy

```bash
npx wrangler d1 create mentiontally                      # paste the id into wrangler.jsonc
npx wrangler d1 migrations apply mentiontally --remote
npx wrangler r2 bucket create mentiontally-reports       # private paid report folders
npx wrangler secret put TURNSTILE_SECRET_KEY     # the widget's secret key (below)
npx wrangler secret put IP_HASH_KEY              # any long random string: openssl rand -hex 32
PUBLIC_TURNSTILE_SITE_KEY=<site key> npm run build && npx wrangler deploy
```

**Retention and alerts:** every day at 03:17 UTC (`triggers.crons` in `wrangler.jsonc`, `src/worker.ts`) the Worker logs
and re-alerts `hello@mentiontally.com` for any paid order still undelivered after 1 hour, then deletes R2 reports in
`mentiontally-reports` and expired checks and requests in D1 older than 12 months, as the privacy page says.
`npx wrangler deploy` sets the schedule; nothing else to do.

## The engine service on Railway (geox.md 2.0.4, points 2 and 6)

The engine service (`src/service/mentiontally-service.ts` in the repo root) runs on Railway for both free checks and paid
reports. For free checks, the Worker sends `POST /check` with a shared secret; the service answers 202 at once, runs
`mentiontally-free-check.js` and posts the result back to `/api/check/<id>/result/`. For paid reports, the delivery
Workflow sends `POST /report` with the check's `report_questions` (`beat: true` for $19); the service answers 202 at once,
runs `mentiontally-repair-report.js`, uploads the report folder through `/api/report/<reportId>/upload/` into R2, and
notifies `/api/report/<workflowId>/complete/`. A free check with no result after 5 minutes shows as failed.

1. `openssl rand -hex 32`: this is `ENGINE_SECRET`, the same value on Railway and on the Worker.
2. Railway > New Project > Deploy from GitHub repo > this repo. Service Settings > Source: the branch to deploy
   (`geox/launch` for now, `main` once merged); pushes to it redeploy.
3. Service Settings > Build: builder Railpack (the default), Build Command `npm run build`, Start Command
   `npm run service`. No healthcheck path: every path needs the secret. Serverless (app sleeping) off: a sleeping
   service drops the Worker's request and the check or report fails.
4. Service Variables:
   - `OPENROUTER_API_KEY`: the production key, with a small credit limit (only here, never in the Worker)
   - `ENGINE_SECRET`: from step 1
   - `WORKER_URL`: the site, `https://mentiontally.com` (results and report uploads go only there)
   - optional: `ENGINE_PARALLEL` (free checks at once, default 2), `ENGINE_QUEUE_MAX` (waiting free checks, default 20),
     `ENGINE_REPORT_PARALLEL` (paid reports at once, default 2), `ENGINE_REPORT_QUEUE_MAX` (waiting paid reports, default 20),
     `ENGINE_DATA_DIR` (each job's data folder goes there and is deleted after; default `<repo>/.tmp/service`, not a system
     folder: the engine refuses those)
5. Service Settings > Networking > Generate Domain: `https://<name>.up.railway.app`.
6. On the Worker:
   ```bash
   npx wrangler secret put ENGINE_URL      # https://<name>.up.railway.app
   npx wrangler secret put ENGINE_SECRET   # from step 1
   ```
7. Check the first deploy's build log: Node 22 or later, `tsc` without errors, and the service log line
   `mentiontally service on <port>, 2 checks / 2 reports at once, 20 / 20 waiting`.

Local run with the site (`.dev.vars`: `ENGINE_URL=http://localhost:8787` and the secret):
`ENGINE_SECRET=... WORKER_URL=http://localhost:4321 OPENROUTER_API_KEY=... npm run build && npm run service` in the
repo root. Every check or report then calls OpenRouter: it costs money.

## Payments and automated report delivery (geox.md 2.0.4, points 5-7)

Without `STRIPE_SECRET_KEY` on the Worker, `POST /api/request/` keeps using the concierge D1 flow below and redirects to
`/thanks/`. Once `STRIPE_SECRET_KEY` is set, Checkout requires `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_REPAIR`/`STRIPE_PRICE_BEAT`
and `IP_HASH_KEY` (returning 503 if any is missing, so buyers are never charged while webhooks cannot be verified) and limits
checkout sessions per IP hash over 24 hours. Set the Stripe secrets below only when you are ready to turn on hosted Checkout
with Managed Payments (Stripe as Merchant of Record).

### 1. Cloudflare R2, D1 migration and Email Sending

1. Create the R2 bucket bound as `REPORTS` in `wrangler.jsonc`:
   ```bash
   npx wrangler r2 bucket create mentiontally-reports
   ```
2. Apply migration `0005_payments.sql` to remote D1:
   ```bash
   npx wrangler d1 migrations apply mentiontally --remote
   ```
3. Enable Cloudflare Email Sending on `mentiontally.com` (Cloudflare dashboard > Email > Email Sending > Onboard domain
   `mentiontally.com`): approve the SPF, DKIM and DMARC DNS records Cloudflare adds on the zone so the `EMAIL` (`send_email`)
   binding can send from `hello@mentiontally.com`. Stripe emails receipts and invoices; MentionTally only emails the private
   `/r/<id>/` report link to buyers and final-failure alerts to `hello@mentiontally.com`.
4. Deploy the Worker (`PUBLIC_TURNSTILE_SITE_KEY=<site key> npm run build && npx wrangler deploy`) so the `mentiontally-report`
   Workflow (`ReportWorkflow`) and `/api/stripe/webhook/` route are live before testing webhooks.

### 2. Stripe Managed Payments, products and webhook

1. Accept the Managed Payments terms at `https://dashboard.stripe.com/settings/managed-payments` in the sandbox first, and
   again in live mode when ready. Note: Managed Payments adds a 3.5% fee per transaction, and Stripe can refund within 60 days
   in some cases.
2. Create the two one-time products in Stripe (Product catalog, separately in sandbox and live; price IDs differ between modes),
   both with tax code `txcd_10701410` (Electronically Delivered Information Services - Business Use):
   - Repair report: $9.00 USD one-time -> save the price ID for `STRIPE_PRICE_REPAIR`
   - Beat Them report: $19.00 USD one-time -> save the price ID for `STRIPE_PRICE_BEAT`
3. Create the webhook endpoint in Stripe (Developers > Webhooks > Add destination):
   - Endpoint URL: `https://mentiontally.com/api/stripe/webhook/` (keep the trailing slash; Astro uses `trailingSlash: 'always'`)
   - Events to listen to:
     - `checkout.session.completed`
     - `checkout.session.async_payment_succeeded`
     - `checkout.session.async_payment_failed`
   - Copy the signing secret (`whsec_...`) for `STRIPE_WEBHOOK_SECRET`.
4. Copy the secret API key (`sk_test_...` for test mode, `sk_live_...` for live) from Developers > API keys.

### 3. Set the Worker secrets

```bash
npx wrangler secret put STRIPE_SECRET_KEY       # sk_test_... or sk_live_...
npx wrangler secret put STRIPE_WEBHOOK_SECRET   # whsec_... from the webhook endpoint above
npx wrangler secret put STRIPE_PRICE_REPAIR     # price_... ($9 USD, tax code txcd_10701410)
npx wrangler secret put STRIPE_PRICE_BEAT       # price_... ($19 USD, tax code txcd_10701410)
```

Optional overrides (only if you want different addresses than `hello@mentiontally.com`):
- `REPORT_FROM_EMAIL`: sender and Reply-To address on `mentiontally.com` (default `hello@mentiontally.com`)
- `ALERT_EMAIL`: recipient for final workflow failure alerts (default `hello@mentiontally.com`)

**Turnstile:** Cloudflare dashboard > Turnstile > Add widget, hostname = the site's domain, mode Managed. The site key is
public and goes into the build (`PUBLIC_TURNSTILE_SITE_KEY`); the secret key goes in with `wrangler secret put`. A build
without the site key uses Cloudflare's test key, which the real secret refuses: every free check fails until it is set.

**What protects the paid model calls** (`src/lib/guard.ts`): Turnstile checked on the server, 3 checks in 24 hours from
one address (an HMAC of the IP with `IP_HASH_KEY`, never the IP; an IPv6 counts by its /64), `FREE_CHECKS_PER_DAY` in
`wrangler.jsonc` for everyone together in 24 hours (each check costs up to $0.08), and the same domain within 24 hours
gets the check it already has. Without `TURNSTILE_SECRET_KEY`, `IP_HASH_KEY`, `FREE_CHECKS_PER_DAY`, `ENGINE_URL` or `ENGINE_SECRET` no check runs
(in dev, without `ENGINE_URL`, a check gets a made-up score).

## Concierge flow (until scans are automatic)

```bash
# new requests
npx wrangler d1 execute mentiontally --remote --command "SELECT id, brand, domain, email, created_at FROM requests WHERE status = 'new'"
# after you scan / after you email the link
npx wrangler d1 execute mentiontally --remote --command "UPDATE requests SET status = 'scanned' WHERE id = 1"
npx wrangler d1 execute mentiontally --remote --command "UPDATE requests SET status = 'sent' WHERE id = 1"
```
