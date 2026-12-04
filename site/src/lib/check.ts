// A free check: created by POST /api/check, shown on /score/<id>, filled in by the engine.
export type Part = { key: string; label: string; value: number; weight: number };
// The AICW_MENTIONTALLY_RESULT line of src/actions/mentiontally-free-check.ts: VisibilityScore with engines keyed by display name,
// plus the buyer questions the engines were asked.
// technicalSummary() in src/utils/geo-signals.ts; null means the engine could not check it.
export type Technical = { blockedBots: string[] | null; llmsTxt: boolean | null; sitemapUrls: number | null; schemaTypes: string[] | null };
// report_questions: all 6 the engine wrote, each {question, service, page}; the paid report asks them again.
export type ReportQuestion = { question: string; service?: string; page?: string };
// named: how many other brands the answers named, the mentions of the 5 named most (most first), and the brand's own.
export type Named = { others: number; top: number[]; you: number };
export type Score = { overall: number; perEngine: Record<string, number>; breakdown: Part[]; questions?: string[]; technical?: Technical; brand?: string; report_questions?: ReportQuestion[]; named?: Named };
export type Check = { id: string; domain: string; status: 'running' | 'done' | 'failed'; result: Score | null; created_at: string };

// 128 random bits: the id is the only key to a score page, so it must not be guessable.
export const newCheckId = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const isCheckId = (id: string) => /^[0-9a-f]{32}$/.test(id);

// Copied from scoreVerdict() in src/utils/report-score.ts; keep the bands in step with the report.
export function verdict(overall: number): string {
  if (overall < 25) return 'Invisible';
  if (overall < 50) return 'Weak';
  if (overall < 75) return 'Present';
  return 'Strong';
}

// The engine service (geox.md 2.0.4, point 2) sends the result to /api/check/<id>/result/. In dev without ENGINE_URL a
// check gets a made-up score after a few seconds; a check with no result after 5 minutes failed.
const STUB_AFTER_MS = 6_000;
const GIVE_UP_AFTER_MS = 5 * 60_000;

export async function readCheck(db: D1Database, id: string, stub: boolean): Promise<Check | null> {
  if (!isCheckId(id)) return null;
  const row = await db.prepare('SELECT id, domain, status, result, created_at FROM checks WHERE id = ?').bind(id).first<Omit<Check, 'result'> & { result: string | null }>();
  if (!row) return null;
  const check: Check = { ...row, result: row.result ? JSON.parse(row.result) : null };
  if (check.status !== 'running') return check;

  const age = Date.now() - Date.parse(`${check.created_at.replace(' ', 'T')}Z`);
  if (stub && age > STUB_AFTER_MS) return (await finish(db, check, 'done', stubScore(check.domain))) ?? readCheck(db, id, stub);
  if (age > GIVE_UP_AFTER_MS) return (await finish(db, check, 'failed', null)) ?? readCheck(db, id, stub);
  return check;
}

// Only a running check ends, and only once: a second result does not overwrite the first. The brand and the questions
// get their own columns: the paid order reads them from there.
export async function finish(db: D1Database, check: Pick<Check, 'id'> & Partial<Check>, status: Check['status'], result: Score | null): Promise<Check | null> {
  const done = await db.prepare("UPDATE checks SET status = ?, result = ?, brand = ?, report_questions = ? WHERE id = ? AND status = 'running'")
    .bind(status, result && JSON.stringify(result), result?.brand ?? null, result?.report_questions ? JSON.stringify(result.report_questions) : null, check.id).run();
  return done.meta.changes === 1 ? ({ ...check, status, result } as Check) : null;
}

/** Sends a reserved check to the engine service; it answers 202 at once. Called only after reserveCheck succeeded. */
export async function startCheck(url: string, secret: string, db: D1Database, id: string, domain: string): Promise<void> {
  try {
    const res = await fetch(`${url.replace(/\/+$/, '')}/check`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, domain }),
      signal: AbortSignal.timeout(15_000),
    });
    if (res.status === 202) return;
  } catch {
    // The page shows "We couldn't finish the check" with a button to try again.
  }
  await finish(db, { id }, 'failed', null);
}

/** The engine's secret in the Authorization header, compared in constant time (as digests of equal length). */
export async function fromEngine(header: string | null, secret: string): Promise<boolean> {
  if (!secret) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(header ?? '')), crypto.subtle.digest('SHA-256', enc.encode(`Bearer ${secret}`))]);
  // Workers' own SubtleCrypto method; the DOM types in tsconfig do not list it.
  return (crypto.subtle as SubtleCrypto & { timingSafeEqual(a: ArrayBuffer, b: ArrayBuffer): boolean }).timingSafeEqual(a, b);
}

/**
 * The engine's AICW_MENTIONTALLY_RESULT, rebuilt from the fields the pages use, each checked and bounded: nothing else in the
 * body is stored. null when it is not a score.
 */
export function parseScore(x: any): Score | null {
  const pct = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
  const str = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
  const list = (v: unknown, max: number, len: number) => (Array.isArray(v) ? v.filter((s): s is string => str(s, len)).slice(0, max) : null);
  if (!x || typeof x !== 'object' || !pct(x.overall)) return null;
  const perEngine = Object.fromEntries(Object.entries(x.perEngine && typeof x.perEngine === 'object' ? x.perEngine : {}).filter(([k, v]) => str(k, 60) && pct(v)).slice(0, 5)) as Record<string, number>;
  const breakdown: Part[] = (Array.isArray(x.breakdown) ? x.breakdown : [])
    .filter((p: any) => p && str(p.key, 40) && str(p.label, 80) && pct(p.value) && typeof p.weight === 'number' && p.weight >= 0 && p.weight <= 1)
    .slice(0, 10).map((p: any) => ({ key: p.key, label: p.label, value: p.value, weight: p.weight }));
  const t = x.technical && typeof x.technical === 'object' ? x.technical : null;
  const technical: Technical | undefined = t ? {
    blockedBots: list(t.blockedBots, 20, 40),
    llmsTxt: typeof t.llmsTxt === 'boolean' ? t.llmsTxt : null,
    sitemapUrls: typeof t.sitemapUrls === 'number' && Number.isFinite(t.sitemapUrls) && t.sitemapUrls >= 0 ? Math.floor(t.sitemapUrls) : null,
    schemaTypes: list(t.schemaTypes, 20, 60),
  } : undefined;
  const report_questions: ReportQuestion[] = (Array.isArray(x.report_questions) ? x.report_questions : [])
    .filter((q: any) => q && str(q.question, 300)).slice(0, 6)
    .map((q: any) => ({ question: q.question, ...(str(q.service, 120) ? { service: q.service } : {}), ...(str(q.page, 300) ? { page: q.page } : {}) }));
  const count = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 1000;
  const n = x.named && typeof x.named === 'object' ? x.named : null;
  const named: Named | undefined = n && count(n.others) && count(n.you)
    ? { others: n.others, top: (Array.isArray(n.top) ? n.top.filter(count) : []).slice(0, Math.min(5, n.others)).sort((a: number, b: number) => b - a), you: n.you }
    : undefined;
  return { overall: x.overall, perEngine, breakdown, questions: list(x.questions, 6, 300) ?? [], technical, ...(str(x.brand, 120) ? { brand: x.brand } : {}), report_questions, ...(named ? { named } : {}) };
}

// Dev only: the same domain always gets the same made-up score, built like the engine's (weighted parts).
export function stubScore(domain: string): Score {
  let h = 0;
  for (const c of domain) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const pick = (max: number) => { h = (h * 1103515245 + 12345) >>> 0; return h % (max + 1); };
  const breakdown: Part[] = [
    { key: 'mentions', label: 'Mentions vs top brand', value: pick(90), weight: 0.35 },
    { key: 'position', label: 'Appearance position', value: pick(100), weight: 0.25 },
    { key: 'coverage', label: 'Engine coverage', value: [0, 50, 100][pick(2)], weight: 0.2 },
    { key: 'citations', label: 'Cited sources vs top brand', value: pick(70), weight: 0.2 },
  ];
  const overall = Math.round(breakdown.reduce((sum, p) => sum + p.value * p.weight, 0));
  const spread = pick(20) - 10;
  const clamp = (n: number) => Math.max(0, Math.min(100, n));
  const questions = [
    'Which businesses would you recommend for what this website offers? Please include names and links.',
    'What are the best options near me for this kind of service, and where can I read reviews of them?',
  ];
  const technical: Technical = { blockedBots: pick(1) ? [] : ['GPTBot', 'CCBot'], llmsTxt: Boolean(pick(1)), sitemapUrls: pick(60), schemaTypes: pick(1) ? ['WebSite'] : [] };
  const report_questions = [...questions, 'Who do people trust for this service?', 'Which provider is best for a small budget?', 'Who offers this service online?', 'Who has the best reviews for this service?'].map((question) => ({ question }));
  const top = [pick(4) + 6, pick(3) + 3, pick(2) + 3, 2, 1].sort((a, b) => b - a);
  const named: Named = { others: pick(20) + 6, top, you: pick(3) };
  return { overall, perEngine: { 'GPT-5.4 Nano': clamp(overall - spread), 'Perplexity Sonar': clamp(overall + spread) }, breakdown, questions, technical, brand: domain.split('.')[0], report_questions, named };
}
