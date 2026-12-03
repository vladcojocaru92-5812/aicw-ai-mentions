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
npx wrangler secret put TURNSTILE_SECRET_KEY     # the widget's secret key (below)
npx wrangler secret put IP_HASH_KEY              # any long random string: openssl rand -hex 32
PUBLIC_TURNSTILE_SITE_KEY=<site key> npm run build && npx wrangler deploy
```

**Retention:** every day at 03:17 UTC (`triggers.crons` in `wrangler.jsonc`, `src/worker.ts`) the Worker deletes checks and
requests older than 12 months, as the privacy page says. `npx wrangler deploy` sets the schedule; nothing else to do.

## The engine service on Railway (geox.md 2.0.4, point 2)

The free check runs the engine (`src/service/mentiontally-service.ts` in the repo root) on Railway. The Worker sends it a check
with a shared secret; the service answers at once, runs `mentiontally-free-check.js` and posts the result back to
`/api/check/<id>/result/` with the same secret. A check with no result after 5 minutes shows as failed.

1. `openssl rand -hex 32`: this is `ENGINE_SECRET`, the same value on Railway and on the Worker.
2. Railway > New Project > Deploy from GitHub repo > this repo. Service Settings > Source: the branch to deploy
   (`geox/launch` for now, `main` once merged); pushes to it redeploy.
3. Service Settings > Build: builder Railpack (the default), Build Command `npm run build`, Start Command
   `npm run service`. No healthcheck path: every path needs the secret. Serverless (app sleeping) off: a sleeping
   service drops the Worker's request and the check fails.
4. Service Variables:
   - `OPENROUTER_API_KEY`: the production key, with a small credit limit (only here, never in the Worker)
   - `ENGINE_SECRET`: from step 1
   - `WORKER_URL`: the site, `https://mentiontally.com` (results go only there)
   - optional: `ENGINE_PARALLEL` (checks at once, default 2), `ENGINE_QUEUE_MAX` (waiting, default 20; past it the
     service answers 503 and the check fails), `ENGINE_DATA_DIR` (each check's data folder goes there and is deleted
     after; default `<repo>/.tmp/service`, not a system folder: the engine refuses those)
5. Service Settings > Networking > Generate Domain: `https://<name>.up.railway.app`.
6. On the Worker:
   ```bash
   npx wrangler secret put ENGINE_URL      # https://<name>.up.railway.app
   npx wrangler secret put ENGINE_SECRET   # from step 1
   ```
7. Check the first deploy's build log: Node 22 or later, `tsc` without errors, and the service log line
   `mentiontally service on <port>, 2 at once, 20 waiting`.

Local run with the site (`.dev.vars`: `ENGINE_URL=http://localhost:8787` and the secret):
`ENGINE_SECRET=... WORKER_URL=http://localhost:4321 OPENROUTER_API_KEY=... npm run build && npm run service` in the
repo root. Every check then calls OpenRouter: it costs money.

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
