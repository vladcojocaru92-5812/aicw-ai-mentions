// The paid report as data: <reportId>/report.json in R2, written by the engine next to the old index.html
// (src/actions/mentiontally-repair-report.ts in the repo root). The site draws it at /r/<id>/ (pages/r/[id]/index.astro).
// ponytail: these types copy RepairData from src/utils/mentiontally-repair.ts; change both together.

export type Where = { questionId: string; engineId: string };
export type Group = 'site' | 'pages' | 'elsewhere' | 'corrections';
export type PageCheck = 'names-you' | 'does-not' | 'unreadable';

export type ReportData = {
  brand: string;
  domain: string;
  scanDate: string;
  engines: Array<{ id: string; name: string }>;
  questions: Array<{ id: string; text: string; kind?: 'comparison'; service?: string; page?: string }>;
  answers: Array<Where & {
    date: string;
    source: 'web' | 'memory';
    text: string;
    citations: string[];
    named: boolean;
    siteCited: boolean;
    competitors: string[];
  }>;
  namedInstead: Record<string, Array<{ name: string; engineIds: string[] }>>;
  sources: Array<{ url: string; host: string; where: Where[]; competitors: string[]; page: PageCheck }>;
  sourcesTotal: number;
  claims: Array<{ topic: 'phone' | 'email' | 'website' | 'listing'; said: string; verdict: 'confirmed' | 'wrong' | 'unconfirmed'; site?: string; where: Where[] }>;
  actions: Array<{ group: Group; title: string; why: string; steps: string[]; evidence: Array<Partial<Where> & { quote?: string; url?: string; competitor?: string }> }>;
  files: Array<{ id: string; title: string; filename: string; note: string; content: string }>;
  siteTypes: string[];
  technical: { blockedBots: string[] | null; sitemapUrls: number | null; schemaTypes: string[] | null; llmsTxt: boolean | null };
  beat?: {
    rivals: Array<{
      name: string;
      named: number;
      site?: string;
      ownPages: Array<{ url: string; where: Where[] }>;
      withoutYou: Array<{ url: string; where: Where[]; page: Exclude<PageCheck, 'names-you'> }>;
    }>;
    board: Array<{ questionId: string; answers: number; you: string[]; rivals: Record<string, string[]>; winners: string[] }>;
  };
};

export const GROUPS: Record<Group, string> = {
  site: 'How AI reads your site',
  pages: 'Your pages',
  elsewhere: 'Your presence elsewhere',
  corrections: 'Corrections',
};

/** The report's data, or null when the folder has no report.json (reports made before the site drew them). */
export async function loadReport(bucket: R2Bucket | undefined, id: string): Promise<ReportData | null> {
  const obj = await bucket?.get(`${id}/report.json`);
  if (!obj) return null;
  try {
    const data = await obj.json<ReportData>();
    return data && Array.isArray(data.answers) && Array.isArray(data.questions) ? data : null;
  } catch {
    return null;
  }
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const isHttpUrl = (url: string) => /^https?:\/\//i.test(url);
/** "la-psiholog.ro/dr-psiholog": the page without its scheme, cut at 60 characters. */
export const shortUrl = (url: string) => {
  const u = url.replace(/^https?:\/\/(www\.)?/i, '');
  return u.length > 60 ? `${u.slice(0, 57)}...` : u;
};

const esc = (s: string) => s
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

/**
 * An AI answer (markdown from the engines) as HTML for set:html. Everything is escaped first; then only http(s) links,
 * bold and headings come back. Escaping first means a URL can hold no quote or angle bracket to break out of href.
 */
export function answerHtml(text: string): string {
  return esc(text)
    .replace(/\[\[(\d+)\]\]\((https?:\/\/[^\s)]+)\)/g, (_, n, url) => `<a href="${url}" target="_blank" rel="noopener nofollow">[${n}]</a>`)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => `<a href="${url}" target="_blank" rel="noopener nofollow">${label}</a>`)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/^#{1,6}\s*(.+)$/gm, '<strong>$1</strong>');
}
