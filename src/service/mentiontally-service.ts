/**
 * MentionTally engine service (geox.md 2.0.4, point 2): the free check on Railway.
 *
 *   node dist/service/mentiontally-service.js        (npm run service)
 *
 * The site's Worker sends POST /check {"id", "domain"} with "Authorization: Bearer <ENGINE_SECRET>"; the service answers
 * 202 at once, runs mentiontally-free-check.js and sends its AICW_MENTIONTALLY_RESULT (or {"failed": true}) to
 * <WORKER_URL>/api/check/<id>/result/ with the same secret. Nothing waits on an open connection.
 *
 * Env: ENGINE_SECRET (at least 32 characters, the same as the Worker's), WORKER_URL (the site, https), OPENROUTER_API_KEY,
 * PORT (Railway sets it), ENGINE_PARALLEL (checks at once, default 2), ENGINE_QUEUE_MAX (waiting, default 20),
 * ENGINE_DATA_DIR (where each check gets its data folder, default <repo>/.tmp/service: the engine refuses system folders
 * such as the Mac's /var, where os.tmpdir() is).
 * The callback address comes only from env: a request cannot send the result, or the secret, anywhere else.
 */
import { spawn } from 'node:child_process';
import { createHash, timingSafeEqual } from 'node:crypto';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeDomain } from '../utils/mentiontally-site.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FREE_CHECK = path.join(HERE, '..', 'actions', 'mentiontally-free-check.js');
const SECRET = process.env.ENGINE_SECRET ?? '';
const WORKER_URL = (process.env.WORKER_URL ?? '').replace(/\/+$/, '');
const PARALLEL = Math.max(1, Number(process.env.ENGINE_PARALLEL) || 2);
const QUEUE_MAX = Math.max(0, Number(process.env.ENGINE_QUEUE_MAX) || 20);
// The Worker marks a check failed after 5 minutes; past that, a result is no use.
const RUN_LIMIT_MS = 4.5 * 60_000;
const MAX_BODY = 2048;
const DATA_DIR = path.resolve(process.env.ENGINE_DATA_DIR || path.join(HERE, '..', '..', '.tmp', 'service'));
const RESULT_LINE = 'AICW_MENTIONTALLY_RESULT:';

if (SECRET.length < 32) throw new Error('ENGINE_SECRET must be set, at least 32 characters');
if (!/^https:\/\/|^http:\/\/localhost[:/]/.test(`${WORKER_URL}/`)) throw new Error('WORKER_URL must be the site, https://...');
if (!process.env.OPENROUTER_API_KEY) throw new Error('OPENROUTER_API_KEY is not set');

// Compared as digests of equal length, in constant time.
const digest = (s: string) => createHash('sha256').update(s).digest();
const WANT = digest(`Bearer ${SECRET}`);
const authorized = (header: string | undefined) => timingSafeEqual(digest(header ?? ''), WANT);

type Job = { id: string; domain: string };
const waiting: Job[] = [];
const known = new Set<string>();
let running = 0;

function pump(): void {
  while (running < PARALLEL && waiting.length) {
    const job = waiting.shift()!;
    running++;
    runCheck(job).catch((error) => console.error(`check ${job.id}: ${error?.message ?? error}`)).finally(() => {
      running--;
      known.delete(job.id);
      pump();
    });
  }
}

/** Runs the engine in its own data folder, deleted after: the disk is not the record, the Worker's D1 is. */
async function runCheck({ id, domain }: Job): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const data = await mkdtemp(path.join(DATA_DIR, 'check-'));
  try {
    // The engine needs the OpenRouter key, not the service's secret.
    const { code, stdout, stderr } = await run([FREE_CHECK, domain], { ...process.env, ENGINE_SECRET: undefined, AICW_DATA_FOLDER: data });
    const line = stdout.split('\n').find((l) => l.startsWith(RESULT_LINE));
    let result: unknown = null;
    try { result = code === 0 && line ? JSON.parse(line.slice(RESULT_LINE.length)) : null; } catch { result = null; }
    console.error(`check ${id} ${domain}: ${result ? 'done' : `failed (exit ${code}) ${stderr.trim().split('\n').slice(-2).join(' | ')}`}`);
    await report(id, result ?? { failed: true });
  } finally {
    await rm(data, { recursive: true, force: true });
  }
}

/** The engine as a child process group, killed whole (with the scan steps it starts) past the time limit. */
function run(args: string[], env: NodeJS.ProcessEnv): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout = (stdout + d).slice(-200_000); });
    child.stderr.on('data', (d) => { stderr = (stderr + d).slice(-20_000); });
    const timer = setTimeout(() => { try { process.kill(-child.pid!, 'SIGKILL'); } catch { /* already gone */ } }, RUN_LIMIT_MS);
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, stdout, stderr }); });
    child.on('error', () => { clearTimeout(timer); resolve({ code: null, stdout, stderr }); });
  });
}

/** The result to the Worker, a few times if it does not take it; 409 means the check already ended. */
async function report(id: string, body: unknown): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(`${WORKER_URL}/api/check/${id}/result/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${SECRET}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok || res.status === 409) return;
      console.error(`check ${id}: the Worker answered ${res.status}`);
    } catch (error: any) {
      console.error(`check ${id}: ${error?.message ?? error}`);
    }
    await new Promise((r) => setTimeout(r, 2_000 * 2 ** attempt));
  }
}

createServer((req, res) => {
  const send = (status: number, text = '') => { res.writeHead(status, { 'Content-Type': 'text/plain' }); res.end(text); };
  // Before anything else: the service has a public address, and the secret is the only thing in front of it.
  if (!authorized(req.headers.authorization)) return send(401);
  if (req.method !== 'POST' || req.url !== '/check') return send(404);
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > MAX_BODY) { send(413); req.destroy(); }
  });
  req.on('end', () => {
    if (res.headersSent) return;
    let job: Job;
    try {
      const json = JSON.parse(body);
      job = { id: String(json?.id ?? ''), domain: normalizeDomain(String(json?.domain ?? '')) };
    } catch {
      return send(400);
    }
    if (!/^[0-9a-f]{32}$/.test(job.id)) return send(400);
    if (known.has(job.id)) return send(202);
    if (waiting.length >= QUEUE_MAX) return send(503, 'busy');
    known.add(job.id);
    waiting.push(job);
    pump();
    send(202);
  });
}).listen(Number(process.env.PORT) || 8787, () => console.error(`mentiontally service on ${Number(process.env.PORT) || 8787}, ${PARALLEL} at once, ${QUEUE_MAX} waiting`));
