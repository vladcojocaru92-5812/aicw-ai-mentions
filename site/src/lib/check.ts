// A free check: created by POST /api/check, shown on /score/<id>, filled in by the engine.
export type Part = { key: string; label: string; value: number; weight: number };
// The AICW_GEOX_RESULT line of src/actions/geox-free-check.ts: VisibilityScore with engines keyed by display name,
// plus the buyer questions the engines were asked.
// technicalSummary() in src/utils/geo-signals.ts; null means the engine could not check it.
export type Technical = { blockedBots: string[] | null; llmsTxt: boolean | null; sitemapUrls: number | null; schemaTypes: string[] | null };
// report_questions: all 6 the engine wrote, each {question, service, page}; the paid report asks them again.
export type ReportQuestion = { question: string; service?: string; page?: string };
export type Score = { overall: number; perEngine: Record<string, number>; breakdown: Part[]; questions?: string[]; technical?: Technical; brand?: string; report_questions?: ReportQuestion[] };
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

// ponytail: the engine container is not wired yet (geox.md 2.3). Until it is, dev fills a check with a made-up
// score after a few seconds and production lets it fail after the wait below. Replace with the container's result.
const STUB_AFTER_MS = 6_000;
const GIVE_UP_AFTER_MS = 5 * 60_000;

export async function readCheck(db: D1Database, id: string, dev: boolean): Promise<Check | null> {
  if (!isCheckId(id)) return null;
  const row = await db.prepare('SELECT id, domain, status, result, created_at FROM checks WHERE id = ?').bind(id).first<Omit<Check, 'result'> & { result: string | null }>();
  if (!row) return null;
  const check: Check = { ...row, result: row.result ? JSON.parse(row.result) : null };
  if (check.status !== 'running') return check;

  const age = Date.now() - Date.parse(`${check.created_at.replace(' ', 'T')}Z`);
  if (dev && age > STUB_AFTER_MS) return (await finish(db, check, 'done', stubScore(check.domain))) ?? readCheck(db, id, dev);
  if (age > GIVE_UP_AFTER_MS) return (await finish(db, check, 'failed', null)) ?? readCheck(db, id, dev);
  return check;
}

// Only a running check ends, and only once: a second result does not overwrite the first. The brand and the questions
// get their own columns: the paid order reads them from there.
export async function finish(db: D1Database, check: Pick<Check, 'id'> & Partial<Check>, status: Check['status'], result: Score | null): Promise<Check | null> {
  const done = await db.prepare("UPDATE checks SET status = ?, result = ?, brand = ?, report_questions = ? WHERE id = ? AND status = 'running'")
    .bind(status, result && JSON.stringify(result), result?.brand ?? null, result?.report_questions ? JSON.stringify(result.report_questions) : null, check.id).run();
  return done.meta.changes === 1 ? ({ ...check, status, result } as Check) : null;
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
  return { overall, perEngine: { 'GPT-5.4 Nano': clamp(overall - spread), 'Perplexity Sonar': clamp(overall + spread) }, breakdown, questions, technical, brand: domain.split('.')[0], report_questions };
}
