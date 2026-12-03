import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { verifyStripeSignature, workflowIdForSession } from '../../../lib/stripe.ts';

export const prerender = false;

const MAX_BODY = 256_000;

type StripeSessionObject = {
  id?: string;
  client_reference_id?: string | null;
  payment_status?: string;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
};

type StripeEvent = {
  id?: string;
  type?: string;
  data?: { object?: StripeSessionObject };
};

async function findOrder(db: D1Database, session: StripeSessionObject): Promise<{ id: number; paid_at: string | null } | null> {
  const ref = session.client_reference_id ? Number(session.client_reference_id) : NaN;
  if (Number.isInteger(ref) && ref > 0) {
    const byRef = await db.prepare('SELECT id, paid_at FROM requests WHERE id = ?')
      .bind(ref).first<{ id: number; paid_at: string | null }>();
    if (byRef) return byRef;
  }
  if (session.id) {
    return db.prepare('SELECT id, paid_at FROM requests WHERE stripe_session_id = ?')
      .bind(session.id).first<{ id: number; paid_at: string | null }>();
  }
  return null;
}

// Stripe webhook endpoint (/api/stripe/webhook/): verifies Stripe-Signature on raw bytes,
// then starts the delivery Workflow keyed by the session id so replays do nothing.
export const POST: APIRoute = async ({ request }) => {
  if (!env.STRIPE_WEBHOOK_SECRET) return new Response('Webhook not configured', { status: 503 });
  if (Number(request.headers.get('Content-Length') ?? 0) > MAX_BODY) return new Response('Payload too large', { status: 413 });

  const rawBytes = new Uint8Array(await request.arrayBuffer());
  if (rawBytes.byteLength > MAX_BODY) return new Response('Payload too large', { status: 413 });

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
    (event.type === 'checkout.session.completed' && session.payment_status === 'paid')
    || event.type === 'checkout.session.async_payment_succeeded';
  if (!shouldFulfill) return new Response(null, { status: 200 });

  const order = await findOrder(env.DB, session);
  if (!order) {
    console.error(`stripe webhook: no matching order for session ${session.id}`);
    return new Response(null, { status: 200 });
  }

  const buyerEmail = session.customer_details?.email || session.customer_email || null;
  await env.DB.prepare(
    "UPDATE requests SET paid_at = COALESCE(paid_at, datetime('now')), stripe_session_id = COALESCE(stripe_session_id, ?), email = COALESCE(?, email), error = NULL WHERE id = ?"
  ).bind(session.id, buyerEmail, order.id).run();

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
