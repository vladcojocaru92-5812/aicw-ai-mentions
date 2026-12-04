# Stripe integration TODO

Hosted Stripe Checkout (customers are sent to a Stripe-hosted page) with Managed Payments.
Full setup reference: [README.md](README.md#payments-and-automated-report-delivery-geoxmd-204-points-5-7).

## Values to Replace

None. The existing Checkout call already uses real values:

**Files:**
- [src/lib/stripe.ts](src/lib/stripe.ts)

| Field | Current Value | Note |
|-------|--------------|------|
| mode | `payment` | One-time reports ($9, $19). |
| success_url | `<origin>/thanks/?paid=1&session_id={CHECKOUT_SESSION_ID}` | Real page. |
| cancel_url | `<origin>/score/<checkId>/` or `<origin>/` | Real page. |
| line_items[0].price | `STRIPE_PRICE_REPAIR` / `STRIPE_PRICE_BEAT` Worker secrets | Must be the **live** price IDs when going live. |

## Configured Parameters

Set from Checkout Studio.

**Files:**
- [src/lib/stripe.ts](src/lib/stripe.ts)

| Parameter | Value |
|-----------|-------|
| ui_mode | hosted_page |
| billing_address_collection | auto |
| phone_number_collection.enabled | false |
| allow_promotion_codes | true (promotion code MENTIONFREE, 100% off, live production test) |
| submit_type | auto |
| integration_identifier | hosted_web_0001 |
| origin_context | web |

Not applied:
- `automatic_tax.enabled = false`: conflicts with the kept `managed_payments[enabled]=true`. Stripe rejects it ("automatic_tax[enabled] must be true when Managed Payments is enabled"), so it is omitted and Managed Payments turns tax on itself.
- `payment_method_collection = always`: only for `mode=subscription`; these are one-time payments.

Removed parameters: none.

## Go-live steps

**Done on 2026-12-04:** steps 2-6 below are complete and live payments are on (live account acct_1UiYiyAjBbPPBwsz, webhook we_1Uiqo3AjBbPPBwszVRtqizl8, restricted key with Checkout Sessions: Write). Still open: confirm Managed Payments terms acceptance in the Dashboard (a live session with `managed_payments` already succeeds) and run the first real purchase end to end.

1. Finish activating the live Stripe account and accept the Managed Payments terms in live mode: https://dashboard.stripe.com/settings/managed-payments
2. Create the two live one-time products, tax code `txcd_10701410`: Repair report $9.00 USD, Beat Them report $19.00 USD.
3. Add a live webhook endpoint: `https://mentiontally.com/api/stripe/webhook/` (keep the trailing slash), API version `2026-04-22.dahlia`, events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`.
4. Set the Worker secrets (in `site/`):
   ```bash
   npx wrangler secret put STRIPE_SECRET_KEY       # rk_live_ with Checkout Sessions: Write (the only endpoint the code calls), or sk_live_
   npx wrangler secret put STRIPE_WEBHOOK_SECRET   # whsec_ from step 3
   npx wrangler secret put STRIPE_PRICE_REPAIR     # live price_ ($9)
   npx wrangler secret put STRIPE_PRICE_BEAT       # live price_ ($19)
   ```
5. Deploy: `PUBLIC_TURNSTILE_SITE_KEY=<site key> npm run build && npx wrangler deploy`.
6. Delete the sandbox test webhook `we_1UiqG4PE1H9kCVBgcA2UoW5d` (it points at the disabled workers.dev host).

## How it works

Free check done -> `POST /api/request/` creates the Checkout Session ([src/pages/api/request.ts](src/pages/api/request.ts)) -> buyer pays on Stripe -> the signed webhook ([src/pages/api/stripe/webhook.ts](src/pages/api/stripe/webhook.ts)) marks the order paid and starts the `mentiontally-report` Workflow -> Railway builds the report, uploads it to R2 -> the buyer gets the private `/r/<id>/` link by email.

## Testing

Use the sandbox keys (`sk_test_`), never on the live domain: anyone could then get reports with test cards.
- Card that succeeds: `4242 4242 4242 4242`, any future date, any CVC.
- Card that is declined: `4000 0000 0000 0002`.
- Local webhooks: `stripe listen --forward-to localhost:4321/api/stripe/webhook/`, and put the printed `whsec_` in `.dev.vars`.

## Resources

- https://support.stripe.com
- https://docs.stripe.com/mcp
