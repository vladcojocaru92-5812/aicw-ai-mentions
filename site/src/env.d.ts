// Worker secrets (set with `wrangler secret put` or locally in .dev.vars).
// Declared here rather than wrangler.jsonc secrets.required so Stripe secrets stay optional before launch
// and Wrangler local dev loads all keys from .dev.vars.
declare namespace Cloudflare {
  interface Env {
    TURNSTILE_SECRET_KEY?: string;
    IP_HASH_KEY?: string;
    ENGINE_URL?: string;
    ENGINE_SECRET?: string;
    STRIPE_SECRET_KEY?: string;
    STRIPE_WEBHOOK_SECRET?: string;
    STRIPE_PRICE_REPAIR?: string;
    STRIPE_PRICE_BEAT?: string;
    REPORT_FROM_EMAIL?: string;
    ALERT_EMAIL?: string;
  }
}
