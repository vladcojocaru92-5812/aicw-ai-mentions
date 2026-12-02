# GEOX site

Astro on Cloudflare Workers. The landing form (`POST /api/request`) stores free-score requests in D1.

```bash
npm install
npx wrangler d1 migrations apply geox --local   # once, creates the local table
npm run dev                                      # http://localhost:4321
npm test                                         # form validation
```

Local secrets: `cp .dev.vars.example .dev.vars` (Cloudflare's Turnstile test keys, no real secret).

## First deploy

```bash
npx wrangler d1 create geox                      # paste the id into wrangler.jsonc
npx wrangler d1 migrations apply geox --remote
npx wrangler secret put TURNSTILE_SECRET_KEY     # the widget's secret key (below)
npx wrangler secret put IP_HASH_KEY              # any long random string: openssl rand -hex 32
PUBLIC_TURNSTILE_SITE_KEY=<site key> npm run build && npx wrangler deploy
```

**Turnstile:** Cloudflare dashboard > Turnstile > Add widget, hostname = the site's domain, mode Managed. The site key is
public and goes into the build (`PUBLIC_TURNSTILE_SITE_KEY`); the secret key goes in with `wrangler secret put`. A build
without the site key uses Cloudflare's test key, which the real secret refuses: every free check fails until it is set.

**What protects the paid model calls** (`src/lib/guard.ts`): Turnstile checked on the server, 3 checks in 24 hours from
one address (an HMAC of the IP with `IP_HASH_KEY`, never the IP; an IPv6 counts by its /64), `FREE_CHECKS_PER_DAY` in
`wrangler.jsonc` for everyone together in 24 hours (each check costs up to $0.08), and the same domain within 24 hours
gets the check it already has. Without `TURNSTILE_SECRET_KEY`, `IP_HASH_KEY` or `FREE_CHECKS_PER_DAY` no check runs.

## Concierge flow (until scans are automatic)

```bash
# new requests
npx wrangler d1 execute geox --remote --command "SELECT id, brand, domain, email, created_at FROM requests WHERE status = 'new'"
# after you scan / after you email the link
npx wrangler d1 execute geox --remote --command "UPDATE requests SET status = 'scanned' WHERE id = 1"
npx wrangler d1 execute geox --remote --command "UPDATE requests SET status = 'sent' WHERE id = 1"
```
