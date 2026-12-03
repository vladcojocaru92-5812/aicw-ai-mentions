/**
 * Shared by the paid report sections: the report context, the tier, and the brand helpers the
 * Beat Them battlecards use. The $9 repair report itself lives in mentiontally-repair.ts (data) and
 * report-repair.ts (HTML); the v1 section that sold llms.txt/robots/FAQ templates with TODOs is gone.
 */

export type ReportTier = 'solution' | 'beat';

export interface SolutionContext {
  subject: string;
  brands: Array<Record<string, any>>;
  linkDomains: Array<Record<string, any>>;
  bots: Array<{ id: string; name: string }>;
  questions: Array<{ id: string; text: string }>;
  targetDate: string;
  data?: Record<string, any>;
}

export function resolveReportTier(data?: Record<string, any>): ReportTier {
  const raw = String(data?.tier ?? data?.report_tier ?? process.env.AICW_REPORT_TIER ?? 'solution').toLowerCase().trim();
  return ['beat', 'beat-them', '19', 'competitors'].includes(raw) ? 'beat' : 'solution';
}

export function domainOf(url: unknown): string | null {
  const raw = String(url ?? '').trim();
  if (!raw) return null;
  try {
    return new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

export function sourceUrls(item: any): string[] {
  const raw = item?.sources;
  if (!Array.isArray(raw)) return [];
  return raw.map((s: any) => (typeof s === 'string' ? s : String(s?.url ?? ''))).filter(Boolean);
}

function normalizeName(value: unknown): string {
  return String(value ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function aliasesOf(ctx: SolutionContext): string[] {
  const raw = ctx.data?.aliases ?? ctx.data?.subject_aliases;
  return Array.isArray(raw) ? raw.map(String) : [];
}

export function findSubjectBrand(brands: Array<Record<string, any>>, subject: string, aliases: string[] = []): { brand: any; match: 'exact' | 'partial' | 'none' } {
  const names = [subject, ...aliases].map(normalizeName).filter(Boolean);
  const list = Array.isArray(brands) ? brands : [];
  for (const brand of list) {
    const value = normalizeName(brand?.value ?? brand?.code);
    if (value && names.includes(value)) return { brand, match: 'exact' };
  }
  for (const brand of list) {
    const value = normalizeName(brand?.value ?? brand?.code);
    if (value.length < 4) continue;
    if (names.some(name => name.length >= 4 && (value.includes(name) || name.includes(value)))) return { brand, match: 'partial' };
  }
  return { brand: null, match: 'none' };
}
