import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { sendFailureAlert } from '../../../lib/email.ts';
import { verifyStripeSignature, workflowIdForSession } from '../../../lib/stripe.ts';

export const prerender = false;

const MAX_BODY = 256_000;
const ORDER_ID_RE = /^[1-9]\d{0,15}$/;

type StripeSessionObject = {
  id?: string;
  client_reference_id?: string | null;
  payment_status?: string;
  metadata?: Record<string, string | undefined> | null;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
};

type StripeEvent = {
  id?: string;
  type?: string;
  data?: { object?: StripeSessionObject };
};

/** Reads up to maxBytes from the request stream so a chunked or spoofed body cannot blow memory. */
async function readBodyBytes(request: Request, maxBytes: number): Promise<Uint8Array | null> {
  if (Number(request.headers.get('Content-Length') ?? 0) > maxBytes) return null;
  if (!request.body) return new Uint8Array(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

/**
 * Matches a Stripe Checkout Session strictly to the order created for it:
 * positive integer client_reference_id, server-set metadata.order_id match, and matching stripe_session_id.
 */
async function findOrder(db: D1Database, session: StripeSessionObject): Promise<{ id: number; paid_at: string | null } | null> {
  const ref = session.client_reference_id ?? '';
  if (!session.id || !ORDER_ID_RE.test(ref)) return null;
  const id = Number(ref);
  if (!Number.isSafeInteger(id) || session.metadata?.order_id !== ref) return null;
  const order = await db.prepare('SELECT id, paid_at FROM requests WHERE id = ? AND stripe_session_id = ?')
    .bind(id, session.id).first<{ id: number; paid_at: string | null }>();
  if (!order || session.metadata?.order_id !== String(order.id)) return null;
  return order;
}

// Stripe webhook endpoint (/api/stripe/webhook/): verifies Stripe-Signature on raw bytes,
// then starts the delivery Workflow keyed by the session id so replays do nothing.
export const POST: APIRoute = async ({ request }) => {
  if (!env.STRIPE_WEBHOOK_SECRET) return new Response('Webhook not configured', { status: 503 });

  const rawBytes = await readBodyBytes(request, MAX_BODY);
  if (!rawBytes) return new Response('Payload too large', { status: 413 });

  const valid = await verifyStripeSignature(rawBytes, request.headers.get('Stripe-Signature'), env.STRIPE_WEBHOOK_SECRET);
  if (!valid) return new Response('Invalid signature', { status: 400 });

  let event: StripeEvent;
  try {
    event = JSON.parse(new TextDecoder().decode(rawBytes)) as StripeEvent;
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  const session = event.data?.object;
  if (!session?.id) return new Response(null, { status: 200 });

  if (event.type === 'checkout.session.async_payment_failed') {
    const order = await findOrder(env.DB, session);
    if (order && !order.paid_at) {
      await env.DB.prepare("UPDATE requests SET error = 'Async payment failed' WHERE id = ? AND paid_at IS NULL")
        .bind(order.id).run();
    }
    return new Response(null, { status: 200 });
  }

  const shouldFulfill =
    // no_payment_required = a 100%-off promotion code made the total $0 (no PaymentIntent).
    (event.type === 'checkout.session.completed' && (session.payment_status === 'paid' || session.payment_status === 'no_payment_required'))
    || event.type === 'checkout.session.async_payment_succeeded';
  if (!shouldFulfill) return new Response(null, { status: 200 });

  const buyerEmail = session.customer_details?.email || session.customer_email || null;
  const order = await findOrder(env.DB, session);
  if (!order) {
    const msg = `No matching order for paid session ${session.id} (client_reference_id=${session.client_reference_id ?? 'none'}, metadata.order_id=${session.metadata?.order_id ?? 'none'})`;
    console.error(`stripe webhook: ${msg}`);
    try {
      await sendFailureAlert(env.EMAIL, {
        from: env.REPORT_FROM_EMAIL,
        to: env.ALERT_EMAIL,
        subject: `[MentionTally] Paid Stripe session has no matching order (${session.id})`,
        orderId: session.client_reference_id || 'none',
        sessionId: session.id,
        email: buyerEmail ?? undefined,
        domain: session.metadata?.domain,
        plan: session.metadata?.plan,
        error: msg,
      });
    } catch (err) {
      console.error(`stripe webhook: alert email failed for ${session.id}:`, err instanceof Error ? err.message : String(err));
    }
    return new Response(null, { status: 200 });
  }

  await env.DB.prepare(
    "UPDATE requests SET paid_at = COALESCE(paid_at, datetime('now')), email = COALESCE(?, email), error = NULL WHERE id = ? AND stripe_session_id = ?"
  ).bind(buyerEmail, order.id, session.id).run();

  const workflowId = await workflowIdForSession(session.id);
  try {
    await env.REPORT_WORKFLOW.create({
      id: workflowId,
      params: { orderId: order.id, sessionId: session.id },
    });
  } catch (error) {
    // Replayed or concurrent webhook: if the workflow instance already exists, acknowledge without duplicating.
    const existing = await env.REPORT_WORKFLOW.get(workflowId).catch(() => null);
    if (!existing) throw error;
  }

  return new Response(null, { status: 200 });
};
