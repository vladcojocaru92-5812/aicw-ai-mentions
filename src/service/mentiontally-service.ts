/**
 * MentionTally engine service (geox.md 2.0.4, points 2 and 6): free checks and paid reports on Railway.
 *
 *   node dist/service/mentiontally-service.js        (npm run service)
 *
 * Free checks: the site's Worker sends POST /check {"id", "domain"} with "Authorization: Bearer <ENGINE_SECRET>";
 * the service answers 202 at once, runs mentiontally-free-check.js and sends its AICW_MENTIONTALLY_RESULT
 * (or {"failed": true}) to <WORKER_URL>/api/check/<id>/result/ with the same secret.
 *
 * Paid reports: the delivery Workflow sends POST /report {"workflowId", "attempt", "reportId", "domain", "brand",
 * "questions", "beat"}; the service answers 202 at once, runs mentiontally-repair-report.js (--beat for $19),
 * uploads the generated report folder through <WORKER_URL>/api/report/<reportId>/upload/?path=<relPath> into R2
 * (index.html last), and posts {"attempt", "ok", "reportId"|"error"} to <WORKER_URL>/api/report/<workflowId>/complete/.
 *
 * Env: ENGINE_SECRET (at least 32 characters, the same as the Worker's), WORKER_URL (the site, https), OPENROUTER_API_KEY,
 * PORT (Railway sets it), ENGINE_PARALLEL (checks at once, default 2), ENGINE_QUEUE_MAX (waiting checks, default 20),
 * ENGINE_REPORT_PARALLEL (reports at once, default 2), ENGINE_REPORT_QUEUE_MAX (waiting reports, default 20),
 * ENGINE_DATA_DIR (where each job gets its data folder, default <repo>/.tmp/service: the engine refuses system folders
 * such as the Mac's /var, where os.tmpdir() is).
 * The callback address comes only from env: a request cannot send results, files or the secret anywhere else.
 */
import { spawn } from 'node:child_process';
import { createHash, timingSafeEqual } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeDomain } from '../utils/mentiontally-site.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FREE_CHECK = path.join(HERE, '..', 'actions', 'mentiontally-free-check.js');
const REPAIR_REPORT = path.join(HERE, '..', 'actions', 'mentiontally-repair-report.js');
const SECRET = process.env.ENGINE_SECRET ?? '';
const WORKER_URL = (process.env.WORKER_URL ?? '').replace(/\/+$/, '');
const PARALLEL = Math.max(1, Number(process.env.ENGINE_PARALLEL) || 2);
const QUEUE_MAX = Math.max(0, Number(process.env.ENGINE_QUEUE_MAX) || 20);
const REPORT_PARALLEL = Math.max(1, Number(process.env.ENGINE_REPORT_PARALLEL) || 2);
const REPORT_QUEUE_MAX = Math.max(0, Number(process.env.ENGINE_REPORT_QUEUE_MAX) || 20);
// The Worker marks a check failed after 5 minutes; past that, a result is no use.
const CHECK_RUN_LIMIT_MS = 4.5 * 60_000;
// The delivery Workflow waits up to 45 minutes per attempt (to cover queueing plus the 12-minute run limit).
const REPORT_RUN_LIMIT_MS = 12 * 60_000;
const MAX_CHECK_BODY = 2048;
const MAX_REPORT_BODY = 32_768;
const DATA_DIR = path.resolve(process.env.ENGINE_DATA_DIR || path.join(HERE, '..', '..', '.tmp', 'service'));
const RESULT_LINE = 'AICW_MENTIONTALLY_RESULT:';
const REPAIR_LINE = 'AICW_MENTIONTALLY_REPAIR:';
const UPLOAD_EXTENSIONS = new Set(['.html', '.js', '.css', '.json', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.txt']);
const WORKFLOW_ID = /^[a-zA-Z0-9_][a-zA-Z0-9-_]{0,99}$/;
const HEX_128 = /^[0-9a-f]{32}$/;

if (SECRET.length < 32) throw new Error('ENGINE_SECRET must be set, at least 32 characters');
if (!/^https:\/\/|^http:\/\/localhost[:/]/.test(`${WORKER_URL}/`)) throw new Error('WORKER_URL must be the site, https://...');
if (!process.env.OPENROUTER_API_KEY) throw new Error('OPENROUTER_API_KEY is not set');

// Compared as digests of equal length, in constant time.
const digest = (s: string) => createHash('sha256').update(s).digest();
const WANT = digest(`Bearer ${SECRET}`);
const authorized = (header: string | undefined) => timingSafeEqual(digest(header ?? ''), WANT);

type CheckJob = { id: string; domain: string };
type ReportQuestion = { question: string; service?: string; page?: string };
type ReportJob = {
  workflowId: string;
  attempt: number;
  reportId: string;
  domain: string;
  brand: string;
  questions: ReportQuestion[];
  beat: boolean;
};

const waiting: CheckJob[] = [];
const known = new Set<string>();
let running = 0;

// Separate queue so slow paid reports never starve free checks and vice versa.
const reportWaiting: ReportJob[] = [];
const knownReports = new Set<string>();
let reportRunning = 0;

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

function pumpReports(): void {
  while (reportRunning < REPORT_PARALLEL && reportWaiting.length) {
    const job = reportWaiting.shift()!;
    reportRunning++;
    runReport(job).catch((error) => console.error(`report ${job.workflowId}#${job.attempt}: ${error?.message ?? error}`)).finally(() => {
      reportRunning--;
      knownReports.delete(job.workflowId);
      pumpReports();
    });
  }
}

/** Runs the engine in its own data folder, deleted after: the disk is not the record, the Worker's D1 is. */
async function runCheck({ id, domain }: CheckJob): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const data = await mkdtemp(path.join(DATA_DIR, 'check-'));
  try {
    // The engine needs the OpenRouter key, not the service's secret.
    const { code, stdout, stderr } = await run([FREE_CHECK, domain], { ...process.env, ENGINE_SECRET: undefined, AICW_DATA_FOLDER: data }, CHECK_RUN_LIMIT_MS);
    const line = stdout.split('\n').find((l) => l.startsWith(RESULT_LINE));
    let result: unknown = null;
    try { result = code === 0 && line ? JSON.parse(line.slice(RESULT_LINE.length)) : null; } catch { result = null; }
    console.error(`check ${id} ${domain}: ${result ? 'done' : `failed (exit ${code}) ${stderr.trim().split('\n').slice(-2).join(' | ')}`}`);
    await postCallback(`${WORKER_URL}/api/check/${id}/result/`, `check ${id}`, result ?? { failed: true });
  } finally {
    await rm(data, { recursive: true, force: true });
  }
}

/** Runs mentiontally-repair-report in an isolated folder, uploads every report file through the Worker into R2, then notifies the Workflow. */
async function runReport(job: ReportJob): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const data = await mkdtemp(path.join(DATA_DIR, 'report-'));
  const tag = `report ${job.workflowId}#${job.attempt} ${job.domain}`;
  try {
    // ponytail: single pass per Workflow attempt; the Workflow retries the whole step on failure.
    const args = [
      REPAIR_REPORT,
      job.domain,
      '--brand',
      job.brand,
      '--questions',
      JSON.stringify(job.questions),
      ...(job.beat ? ['--beat'] : []),
    ];
    const { code, stdout, stderr } = await run(args, { ...process.env, ENGINE_SECRET: undefined, AICW_DATA_FOLDER: data }, REPORT_RUN_LIMIT_MS);
    const line = stdout.split('\n').find((l) => l.startsWith(REPAIR_LINE));
    let parsed: { report?: unknown } | null = null;
    try { parsed = code === 0 && line ? JSON.parse(line.slice(REPAIR_LINE.length)) : null; } catch { parsed = null; }
    if (!parsed || typeof parsed.report !== 'string') {
      const reason = `engine failed (exit ${code}): ${stderr.trim().split('\n').slice(-2).join(' | ') || 'no report output'}`;
      console.error(`${tag}: ${reason}`);
      await postCallback(`${WORKER_URL}/api/report/${job.workflowId}/complete/`, tag, { attempt: job.attempt, ok: false, error: reason.slice(0, 500) });
      return;
    }

    const reportIndex = path.resolve(parsed.report);
    if (!reportIndex.startsWith(`${data}${path.sep}`)) {
      throw new Error('report output path escaped temporary data directory');
    }
    const reportDir = path.dirname(reportIndex);
    const files = await listReportFiles(reportDir);
    if (!files.includes('index.html')) throw new Error('generated report folder has no index.html');

    // Upload companion assets first, then index.html last so /r/<id>/ is never half-ready.
    const others = files.filter((f) => f !== 'index.html');
    await uploadBatch(job.reportId, reportDir, others, 4);
    await uploadFile(job.reportId, reportDir, 'index.html');

    console.error(`${tag}: uploaded ${files.length} files to ${job.reportId}`);
    await postCallback(`${WORKER_URL}/api/report/${job.workflowId}/complete/`, tag, { attempt: job.attempt, ok: true, reportId: job.reportId });
  } catch (error: any) {
    const reason = String(error?.message ?? error).slice(0, 500);
    console.error(`${tag}: failed (${reason})`);
    await postCallback(`${WORKER_URL}/api/report/${job.workflowId}/complete/`, tag, { attempt: job.attempt, ok: false, error: reason });
  } finally {
    await rm(data, { recursive: true, force: true });
  }
}

async function listReportFiles(rootDir: string, prefix = ''): Promise<string[]> {
  const dir = prefix ? path.join(rootDir, prefix) : rootDir;
  const entries = await readdir(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.isSymbolicLink()) continue;
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      out.push(...await listReportFiles(rootDir, rel));
    } else if (entry.isFile() && UPLOAD_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      out.push(rel);
    }
  }
  return out;
}

async function uploadBatch(reportId: string, rootDir: string, files: string[], concurrency: number): Promise<void> {
  let cursor = 0;
  const workers = Array.from({ length: Math.min(concurrency, files.length) }, async () => {
    while (cursor < files.length) {
      const rel = files[cursor++];
      await uploadFile(reportId, rootDir, rel);
    }
  });
  await Promise.all(workers);
}

async function uploadFile(reportId: string, rootDir: string, relPath: string): Promise<void> {
  const buf = await readFile(path.join(rootDir, ...relPath.split('/')));
  const body = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  const url = `${WORKER_URL}/api/report/${reportId}/upload/?path=${encodeURIComponent(relPath)}`;
  for (let attempt = 0; attempt < 3; attempt++) {
    let status = 0;
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${SECRET}` },
        body,
        signal: AbortSignal.timeout(30_000),
      });
      if (res.ok) return;
      status = res.status;
    } catch (error: any) {
      if (attempt === 2) throw new Error(`upload ${relPath} failed: ${error?.message ?? error}`);
    }
    if (status >= 400 && status < 500 && status !== 429) {
      throw new Error(`Worker rejected ${relPath} with ${status}`);
    }
    if (attempt === 2) throw new Error(`upload ${relPath} failed with ${status}`);
    await new Promise((r) => setTimeout(r, 1_000 * 2 ** attempt));
  }
}

/** The engine as a child process group, killed whole (with the scan steps it starts) past the time limit. */
function run(args: string[], env: NodeJS.ProcessEnv, limitMs: number): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, args, { env, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout = (stdout + d).slice(-200_000); });
    child.stderr.on('data', (d) => { stderr = (stderr + d).slice(-20_000); });
    const timer = setTimeout(() => { try { process.kill(-child.pid!, 'SIGKILL'); } catch { /* already gone */ } }, limitMs);
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, stdout, stderr }); });
    child.on('error', () => { clearTimeout(timer); resolve({ code: null, stdout, stderr }); });
  });
}

/** Sends a callback JSON body to the Worker, retrying transient errors; 409 means the job already ended. */
async function postCallback(url: string, label: string, body: unknown): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${SECRET}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15_000),
      });
      if (res.ok || res.status === 409) return;
      console.error(`${label}: the Worker answered ${res.status}`);
    } catch (error: any) {
      console.error(`${label}: ${error?.message ?? error}`);
    }
    await new Promise((r) => setTimeout(r, 2_000 * 2 ** attempt));
  }
}

function parseReportJob(json: any): ReportJob | null {
  const workflowId = String(json?.workflowId ?? '');
  const attempt = Number(json?.attempt);
  const reportId = String(json?.reportId ?? '');
  const brand = String(json?.brand ?? '').trim();
  const beat = json?.beat === true;
  if (!WORKFLOW_ID.test(workflowId) || !Number.isInteger(attempt) || attempt < 1 || attempt > 10) return null;
  if (!HEX_128.test(reportId) || !brand || brand.length > 120) return null;

  let domain: string;
  try { domain = normalizeDomain(String(json?.domain ?? '')); } catch { return null; }

  const rawQuestions = Array.isArray(json?.questions) ? json.questions : [];
  const questions: ReportQuestion[] = [];
  for (const q of rawQuestions.slice(0, 6)) {
    const question = typeof q === 'string' ? q.trim() : String(q?.question ?? '').trim();
    if (!question || question.length > 300) continue;
    const service = typeof q === 'object' && typeof q?.service === 'string' ? q.service.trim().slice(0, 120) : '';
    const page = typeof q === 'object' && typeof q?.page === 'string' ? q.page.trim().slice(0, 300) : '';
    questions.push({ question, ...(service ? { service } : {}), ...(page ? { page } : {}) });
  }
  if (!questions.length) return null;

  return { workflowId, attempt, reportId, domain, brand, questions, beat };
}

let stopping = false;

const server = createServer((req, res) => {
  const send = (status: number, text = '') => { res.writeHead(status, { 'Content-Type': 'text/plain' }); res.end(text); };
  // Before anything else: the service has a public address, and the secret is the only thing in front of it.
  if (!authorized(req.headers.authorization)) return send(401);
  if (req.method !== 'POST' || (req.url !== '/check' && req.url !== '/report')) return send(404);
  if (stopping) return send(503, 'busy');

  const maxBody = req.url === '/report' ? MAX_REPORT_BODY : MAX_CHECK_BODY;
  let body = '';
  req.on('data', (chunk) => {
    body += chunk;
    if (body.length > maxBody) { send(413); req.destroy(); }
  });
  req.on('end', () => {
    if (res.headersSent) return;
    let json: any;
    try { json = JSON.parse(body); } catch { return send(400); }

    if (req.url === '/check') {
      let job: CheckJob;
      try {
        job = { id: String(json?.id ?? ''), domain: normalizeDomain(String(json?.domain ?? '')) };
      } catch {
        return send(400);
      }
      if (!HEX_128.test(job.id)) return send(400);
      if (known.has(job.id)) return send(202);
      if (waiting.length >= QUEUE_MAX) return send(503, 'busy');
      known.add(job.id);
      waiting.push(job);
      pump();
      return send(202);
    }

    const reportJob = parseReportJob(json);
    if (!reportJob) return send(400);
    // Dedup by workflowId (one key per order) so a Workflow retry never starts a second paid run while attempt 1 is still active.
    if (knownReports.has(reportJob.workflowId)) return send(202);
    if (reportWaiting.length >= REPORT_QUEUE_MAX) return send(503, 'busy');
    knownReports.add(reportJob.workflowId);
    reportWaiting.push(reportJob);
    pumpReports();
    return send(202);
  });
}).listen(
  Number(process.env.PORT) || 8787,
  () => console.error(`mentiontally service on ${Number(process.env.PORT) || 8787}, ${PARALLEL} checks / ${REPORT_PARALLEL} reports at once, ${QUEUE_MAX} / ${REPORT_QUEUE_MAX} waiting`),
);

// A new Railway deploy sends this one SIGTERM: finish every accepted job, then exit. The engine children run in their
// own process groups, so the signal does not reach them. ponytail: Railway's RAILWAY_DEPLOYMENT_DRAINING_SECONDS must
// cover the longest job (a report runs up to 12 minutes); past it SIGKILL still cuts what is left.
process.on('SIGTERM', () => {
  if (stopping) return;
  stopping = true;
  console.error(`SIGTERM: finishing ${running + waiting.length} checks and ${reportRunning + reportWaiting.length} reports, then exiting`);
  server.close();
  const idle = setInterval(() => {
    if (running || waiting.length || reportRunning || reportWaiting.length) return;
    clearInterval(idle);
    console.error('SIGTERM: all jobs finished');
    process.exit(0);
  }, 1_000);
});
