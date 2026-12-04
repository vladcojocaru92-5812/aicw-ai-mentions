// What stands between a visitor and a paid model call (geox.md 2.0.4, point 1): Turnstile checked on the server, 1 check a
// day from an address (failed ones do not count), a daily fuse for everyone, and the same domain within a day gets the check it already has.
export const CHECKS_PER_IP = 1;
// Max Stripe Checkout sessions one address (/64 for IPv6) can start in 24 hours.
export const ORDERS_PER_IP = 10;

const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Turnstile's answer for the form's token. A token works once: Cloudflare refuses it the second time. */
export async function turnstileOk(secret: string, token: string, ip: string): Promise<boolean> {
  if (!token) return false;
  const body = new FormData();
  body.set('secret', secret);
  body.set('response', token);
  if (ip) body.set('remoteip', ip);
  try {
    const res = await fetch(SITEVERIFY, { method: 'POST', body });
    return ((await res.json()) as { success?: boolean }).success === true;
  } catch {
    return false;
  }
}

/** The address a limit counts: an IPv4 as is, an IPv6 by its /64 (one home or phone gets a whole /64). */
export function ipKey(ip: string): string {
  const v4 = ip.match(/^(?:::ffff:)?(\d{1,3}(?:\.\d{1,3}){3})$/i);
  if (v4) return v4[1];
  if (!ip.includes(':')) return ip;
  const [head, tail] = ip.toLowerCase().split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const groups = tail === undefined ? h : [...h, ...Array(Math.max(0, 8 - h.length - t.length)).fill('0'), ...t];
  return `${groups.slice(0, 4).map((g) => g.padStart(4, '0')).join(':')}::/64`;
}

/** HMAC of the address with a key from env: a plain hash of an IPv4 is undone by trying all 2^32 of them. */
export async function hashIp(ip: string, key: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(ipKey(ip)));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export type Reserved = { ok: true } | { ok: false; existing: string | null; reason: 'domain' | 'ip' | 'cap' };

/**
 * Reserves a check in one statement, so 10 requests at once cannot all pass "1 a day": D1 runs one statement at a
 * time. Nothing is reserved when the domain has a check from the last 24 hours that did not fail (it gets that one),
 * when the address has had 1 that did not fail (so "Check again" after a failure works), or when everyone together has
 * had the day's cap. The cap counts failed checks too: they may have spent model calls.
 */
export async function reserveCheck(db: D1Database, id: string, domain: string, ipHash: string, cap: number): Promise<Reserved> {
  const day = "datetime('now', '-1 day')";
  const done = await db.prepare(`INSERT INTO checks (id, domain, ip_hash) SELECT ?1, ?2, ?3
    WHERE NOT EXISTS (SELECT 1 FROM checks WHERE domain = ?2 AND status != 'failed' AND created_at > ${day})
      AND (SELECT COUNT(*) FROM checks WHERE ip_hash = ?3 AND status != 'failed' AND created_at > ${day}) < ?4
      AND (SELECT COUNT(*) FROM checks WHERE created_at > ${day}) < ?5`).bind(id, domain, ipHash, CHECKS_PER_IP, cap).run();
  if (done.meta.changes === 1) return { ok: true };
  const existing = await db.prepare(`SELECT id FROM checks WHERE domain = ? AND status != 'failed' AND created_at > ${day} ORDER BY created_at DESC LIMIT 1`).bind(domain).first<{ id: string }>();
  if (existing) return { ok: false, existing: existing.id, reason: 'domain' };
  const fromIp = await db.prepare(`SELECT COUNT(*) AS n FROM checks WHERE ip_hash = ? AND status != 'failed' AND created_at > ${day}`).bind(ipHash).first<{ n: number }>();
  return { ok: false, existing: null, reason: (fromIp?.n ?? 0) >= CHECKS_PER_IP ? 'ip' : 'cap' };
}

/** Reserves a paid checkout order atomically in D1, capped per keyed IP hash over the last 24 hours. */
export async function reserveOrder(
  db: D1Database,
  order: { brand: string; domain: string; email: string; plan: string; checkId: string | null; ipHash: string },
): Promise<{ ok: true; id: number } | { ok: false }> {
  const day = "datetime('now', '-1 day')";
  const done = await db.prepare(`INSERT INTO requests (brand, domain, email, plan, check_id, ip_hash)
    SELECT ?1, ?2, ?3, ?4, ?5, ?6
    WHERE (SELECT COUNT(*) FROM requests WHERE ip_hash = ?6 AND created_at > ${day}) < ?7`)
    .bind(order.brand, order.domain, order.email, order.plan, order.checkId, order.ipHash, ORDERS_PER_IP).run();
  if (done.meta.changes !== 1) return { ok: false };
  const id = Number(done.meta.last_row_id);
  return Number.isInteger(id) && id > 0 ? { ok: true, id } : { ok: false };
}
