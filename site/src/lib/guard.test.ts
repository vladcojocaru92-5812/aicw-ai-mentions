import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { reserveCheck } from './guard.ts';

// ponytail: the few D1 calls reserveCheck makes, over node:sqlite with the real migrations.
function d1() {
  const sql = new DatabaseSync(':memory:');
  const dir = new URL('../../migrations/', import.meta.url);
  for (const f of readdirSync(dir).sort()) sql.exec(readFileSync(new URL(f, dir), 'utf8'));
  const db = {
    prepare: (q: string) => ({
      bind: (...a: (string | number)[]) => ({
        run: async () => ({ meta: { changes: Number(sql.prepare(q).run(...a).changes) } }),
        first: async () => sql.prepare(q).get(...a) ?? null,
      }),
    }),
  } as unknown as D1Database;
  return { db, sql };
}

test('one check per address a day; a failed one does not count; the same domain reuses its check', async () => {
  const { db, sql } = d1();
  assert.deepEqual(await reserveCheck(db, 'a', 'one.com', 'ip1', 1000), { ok: true });
  assert.deepEqual(await reserveCheck(db, 'b', 'two.com', 'ip1', 1000), { ok: false, existing: null, reason: 'ip' });
  assert.deepEqual(await reserveCheck(db, 'c', 'one.com', 'ip2', 1000), { ok: false, existing: 'a', reason: 'domain' });
  sql.exec("UPDATE checks SET status = 'failed' WHERE id = 'a'");
  assert.deepEqual(await reserveCheck(db, 'd', 'one.com', 'ip1', 1000), { ok: true });
});

test('the daily fuse stops everyone, failed checks included', async () => {
  const { db, sql } = d1();
  assert.deepEqual(await reserveCheck(db, 'a', 'one.com', 'ip1', 2), { ok: true });
  sql.exec("UPDATE checks SET status = 'failed' WHERE id = 'a'");
  assert.deepEqual(await reserveCheck(db, 'b', 'two.com', 'ip2', 2), { ok: true });
  assert.deepEqual(await reserveCheck(db, 'c', 'three.com', 'ip3', 2), { ok: false, existing: null, reason: 'cap' });
});
