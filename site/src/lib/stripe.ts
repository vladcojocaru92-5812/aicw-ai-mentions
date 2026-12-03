// Stripe REST API helpers (no SDK): hosted Checkout with Managed Payments (Merchant of Record)
// and Web Crypto HMAC-SHA256 webhook signature verification (geox.md 2.0.4, points 5-6).
import type { Plan } from './request.ts';

const CHECKOUT_API = 'https://api.stripe.com/v1/checkout/sessions';
// Managed Payments on Checkout reached GA in 2026-04-22.dahlia.
export const STRIPE_API_VERSION = '2026-04-22.dahlia';
// Electronically Delivered Information Services - Business Use (eligible for Managed Payments).
export const MANAGED_PAYMENTS_TAX_CODE = 'txcd_10701410';
export const WEBHOOK_TOLERANCE_SECONDS = 300;

export const PLAN_CATALOG: Record<Plan, { amount: number; name: (domain: string) => string; description: string }> = {
  repair: {
    amount: 900,
    name: (domain) => `MentionTally Repair Report (${domain})`,
    description: 'One-time AI visibility repair report: six buyer questions, cited pages, actions and full answers.',
  },
  beat: {
    amount: 1900,
    name: (domain) => `MentionTally Beat Them Report (${domain})`,
    description: 'One-time AI visibility repair report plus two comparison questions and your top three competitors.',
  },
};

export type CheckoutInput = {
  secretKey: string;
  orderId: number;
  plan: Plan;
  domain: string;
  email: string;
  checkId: string | null;
  origin: string;
  priceId?: string;
};

export type CheckoutSession = { id: string; url: string };

/**
 * Creates a one-time Stripe Checkout Session with Managed Payments enabled, idempotent per orderId.
 * Managed Payments handles tax, payment methods, receipts, invoices and standard checkout copy,
 * so automatic_tax, tax_id_collection, payment_method_types, custom_text, invoice_creation and
 * shipping parameters are intentionally omitted.
 */
export async function createCheckoutSession(input: CheckoutInput): Promise<CheckoutSession> {
  const origin = input.origin.replace(/\/+$/, '');
  const item = PLAN_CATALOG[input.plan];
  const form = new URLSearchParams();
  form.set('mode', 'payment');
  form.set('managed_payments[enabled]', 'true');
  form.set('client_reference_id', String(input.orderId));
  form.set('customer_email', input.email);
  form.set('success_url', `${origin}/thanks/?paid=1&session_id={CHECKOUT_SESSION_ID}`);
  form.set('cancel_url', input.checkId ? `${origin}/score/${input.checkId}/` : `${origin}/`);
  form.set('metadata[order_id]', String(input.orderId));
  form.set('metadata[plan]', input.plan);
  form.set('metadata[domain]', input.domain);
  if (input.checkId) form.set('metadata[check_id]', input.checkId);

  if (input.priceId) {
    form.set('line_items[0][price]', input.priceId);
    form.set('line_items[0][quantity]', '1');
  } else {
    form.set('line_items[0][price_data][currency]', 'usd');
    form.set('line_items[0][price_data][unit_amount]', String(item.amount));
    form.set('line_items[0][price_data][product_data][name]', item.name(input.domain));
    form.set('line_items[0][price_data][product_data][description]', item.description);
    form.set('line_items[0][price_data][product_data][tax_code]', MANAGED_PAYMENTS_TAX_CODE);
    form.set('line_items[0][quantity]', '1');
  }

  const res = await fetch(CHECKOUT_API, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${input.secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Stripe-Version': STRIPE_API_VERSION,
      'Idempotency-Key': `checkout-order-${input.orderId}`,
    },
    body: form.toString(),
    signal: AbortSignal.timeout(15_000),
  });

  const data = (await res.json().catch(() => null)) as { id?: string; url?: string; error?: { message?: string } } | null;
  if (!res.ok || typeof data?.id !== 'string' || typeof data?.url !== 'string') {
    throw new Error(`Stripe Checkout failed (${res.status}): ${data?.error?.message ?? 'unexpected response'}`);
  }
  return { id: data.id, url: data.url };
}

function hexToBytes(hex: string): Uint8Array | null {
  if (!/^[0-9a-f]{64}$/i.test(hex)) return null;
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  // Use Cloudflare Workers' native SubtleCrypto.timingSafeEqual when present; XOR loop fallback for plain Node checks.
  const subtle = crypto.subtle as SubtleCrypto & { timingSafeEqual?: (x: BufferSource, y: BufferSource) => boolean };
  if (typeof subtle.timingSafeEqual === 'function') return subtle.timingSafeEqual(a, b);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/**
 * Verifies a Stripe-Signature header on the exact raw webhook body with Web Crypto HMAC-SHA256,
 * a 5-minute timestamp tolerance and constant-time comparison across all v1 signatures.
 */
export async function verifyStripeSignature(
  rawBody: Uint8Array | string,
  signatureHeader: string | null,
  webhookSecret: string,
  nowSeconds = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  if (!signatureHeader || !webhookSecret) return false;

  let timestampRaw = '';
  const signatures: Uint8Array[] = [];
  for (const part of signatureHeader.split(',')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key === 't' && !timestampRaw) timestampRaw = val;
    else if (key === 'v1') {
      const bytes = hexToBytes(val);
      if (bytes) signatures.push(bytes);
    }
  }

  if (!/^\d+$/.test(timestampRaw) || signatures.length === 0) return false;
  const timestamp = Number(timestampRaw);
  if (!Number.isSafeInteger(timestamp) || Math.abs(nowSeconds - timestamp) > WEBHOOK_TOLERANCE_SECONDS) return false;

  const enc = new TextEncoder();
  const prefix = enc.encode(`${timestampRaw}.`);
  const bodyBytes = typeof rawBody === 'string' ? enc.encode(rawBody) : rawBody;
  const signedPayload = new Uint8Array(prefix.length + bodyBytes.length);
  signedPayload.set(prefix, 0);
  signedPayload.set(bodyBytes, prefix.length);

  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(webhookSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const expected = new Uint8Array(await crypto.subtle.sign('HMAC', key, signedPayload));

  let matched = false;
  for (const candidate of signatures) {
    if (timingSafeEqualBytes(expected, candidate)) matched = true;
  }
  return matched;
}

/** Deterministic Cloudflare Workflow instance ID keyed by Stripe session ID (<= 100 safe chars). */
export async function workflowIdForSession(sessionId: string): Promise<string> {
  if (/^[a-zA-Z0-9_][a-zA-Z0-9-_]{0,99}$/.test(sessionId)) return sessionId;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sessionId));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
