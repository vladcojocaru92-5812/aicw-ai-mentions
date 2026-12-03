// Daily cron tasks (src/worker.ts):
//   1. Alert hello@mentiontally.com and log any paid order still undelivered after 1 hour.
//   2. Delete R2 reports and D1 checks/requests older than 12 months (geox.md 2.0.4, point 6).
import { sendFailureAlert } from './email.ts';

const OLDER = "created_at < datetime('now', '-12 months')";
const STUCK_PAID = "paid_at IS NOT NULL AND delivered_at IS NULL AND paid_at < datetime('now', '-1 hour')";
const R2_DELETE_BATCH = 1000;

type StuckOrder = {
  id: number;
  brand: string;
  domain: string;
  email: string;
  plan: string;
  check_id: string | null;
  report_id: string | null;
  stripe_session_id: string | null;
  paid_at: string;
  error: string | null;
};

/** Logs every paid order undelivered for over an hour and re-sends the failure alert email. */
export async function alertUndeliveredOrders(
  db: D1Database,
  email: SendEmail | undefined,
  opts: { from?: string; to?: string } = {},
): Promise<number> {
  const rows = await db.prepare(
    `SELECT id, brand, domain, email, plan, check_id, report_id, stripe_session_id, paid_at, error
     FROM requests WHERE ${STUCK_PAID} ORDER BY paid_at ASC`
  ).all<StuckOrder>();

  const stuck = rows.results ?? [];
  for (const row of stuck) {
    const detail = row.error
      ? `Paid at ${row.paid_at} and still undelivered after 1 hour. Last error: ${row.error}`
      : `Paid at ${row.paid_at} and still undelivered after 1 hour (no error recorded).`;
    console.error(`undelivered paid order #${row.id} (${row.domain}, session ${row.stripe_session_id ?? 'none'}): ${detail}`);
    if (!email) continue;
    try {
      await sendFailureAlert(email, {
        from: opts.from,
        to: opts.to,
        subject: `[MentionTally] Undelivered paid order #${row.id} (${row.domain})`,
        orderId: row.id,
        sessionId: row.stripe_session_id ?? 'unknown',
        domain: row.domain,
        brand: row.brand,
        plan: row.plan,
        email: row.email,
        checkId: row.check_id,
        reportId: row.report_id,
        error: detail,
      });
    } catch (err) {
      console.error(`undelivered alert email failed for order #${row.id}:`, err instanceof Error ? err.message : String(err));
    }
  }
  return stuck.length;
}

async function deleteKeys(bucket: R2Bucket, keys: string[]): Promise<void> {
  for (let i = 0; i < keys.length; i += R2_DELETE_BATCH) {
    await bucket.delete(keys.slice(i, i + R2_DELETE_BATCH));
  }
}

async function deletePrefix(bucket: R2Bucket, prefix: string): Promise<void> {
  let cursor: string | undefined;
  do {
    const page = await bucket.list({ prefix, cursor, limit: R2_DELETE_BATCH });
    if (page.objects.length) await deleteKeys(bucket, page.objects.map((o) => o.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
}

/** Deletes R2 report objects for expired orders and any orphaned objects uploaded more than 12 months ago. */
export async function deleteOldReports(db: D1Database, bucket: R2Bucket, now = new Date()): Promise<void> {
  const expired = await db.prepare(`SELECT report_id FROM requests WHERE ${OLDER} AND report_id IS NOT NULL`)
    .all<{ report_id: string }>();
  for (const row of expired.results ?? []) {
    if (row.report_id) await deletePrefix(bucket, `${row.report_id}/`);
  }

  const cutoff = new Date(now.getTime());
  cutoff.setUTCMonth(cutoff.getUTCMonth() - 12);
  let cursor: string | undefined;
  do {
    const page = await bucket.list({ cursor, limit: R2_DELETE_BATCH });
    const stale = page.objects.filter((o) => o.uploaded.getTime() < cutoff.getTime()).map((o) => o.key);
    if (stale.length) await deleteKeys(bucket, stale);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
}

export async function deleteOldData(db: D1Database, reports?: R2Bucket): Promise<void> {
  // Delete R2 reports before removing the D1 rows so a transient R2 error is retried on the next run.
  if (reports) await deleteOldReports(db, reports);

  await db.batch([
    db.prepare(`DELETE FROM requests WHERE ${OLDER}`),
    // A newer request keeps its row; the old check it came from goes.
    db.prepare(`UPDATE requests SET check_id = NULL WHERE check_id IN (SELECT id FROM checks WHERE ${OLDER})`),
    db.prepare(`DELETE FROM checks WHERE ${OLDER}`),
  ]);
}
