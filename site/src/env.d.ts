// Optional secrets and settings not listed in wrangler.jsonc secrets.required,
// because the site deploys before Stripe is live (the concierge D1 flow runs without STRIPE_SECRET_KEY).
declare namespace Cloudflare {
  interface Env {
    STRIPE_SECRET_KEY?: string;
    STRIPE_WEBHOOK_SECRET?: string;
    STRIPE_PRICE_REPAIR?: string;
    STRIPE_PRICE_BEAT?: string;
    REPORT_FROM_EMAIL?: string;
    ALERT_EMAIL?: string;
  }
}
