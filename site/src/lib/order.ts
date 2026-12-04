// A paid order as the thanks page sees it, found by the Stripe Checkout session id in its success URL
// (request.ts stores it when it opens Checkout). The id is long and random: knowing it is what lets the buyer follow the order.

export type OrderState =
  | { status: 'running'; elapsed: number }
  | { status: 'ready'; reportId: string }
  | { status: 'failed' };

export const isSessionId = (id: string) => /^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(id);

/** null when there is no such order. elapsed: seconds since payment (0 until the webhook records it). */
export async function readOrder(db: D1Database | undefined, sessionId: string): Promise<OrderState | null> {
  if (!db || !isSessionId(sessionId)) return null;
  const row = await db.prepare(
    "SELECT report_id, error, CAST(strftime('%s', 'now') - strftime('%s', paid_at) AS INTEGER) AS elapsed FROM requests WHERE stripe_session_id = ?",
  ).bind(sessionId).first<{ report_id: string | null; error: string | null; elapsed: number | null }>();
  if (!row) return null;
  if (row.report_id) return { status: 'ready', reportId: row.report_id };
  // The Workflow writes error only once every retry has failed (report-workflow.ts).
  if (row.error) return { status: 'failed' };
  return { status: 'running', elapsed: Math.max(0, row.elapsed ?? 0) };
}
