// The privacy page keeps scan data, keyed IP hashes and order emails for 12 months: every day the cron (src/worker.ts)
// deletes the checks (domain, result, ip_hash, brand, questions) and the requests (email) older than that, in one
// transaction. Paid reports in R2 join this when they exist (geox.md 2.0.4, point 6).
const OLDER = "created_at < datetime('now', '-12 months')";

export async function deleteOldData(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare(`DELETE FROM requests WHERE ${OLDER}`),
    // A newer request keeps its row; the old check it came from goes.
    db.prepare(`UPDATE requests SET check_id = NULL WHERE check_id IN (SELECT id FROM checks WHERE ${OLDER})`),
    db.prepare(`DELETE FROM checks WHERE ${OLDER}`),
  ]);
}
