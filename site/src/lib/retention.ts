// The privacy page keeps scan data, keyed IP hashes, order emails and paid reports for 12 months:
// every day the cron (src/worker.ts) deletes R2 reports older than 12 months, then deletes the
// expired checks and requests in D1 (geox.md 2.0.4, point 6).
const OLDER = "created_at < datetime('now', '-12 months')";
const R2_DELETE_BATCH = 1000;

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
