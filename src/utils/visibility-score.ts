/**
 * Visibility score (0-100) for the subject brand, computed deterministically
 * from the compiled scan data. No LLM calls: every component is explainable
 * and reproducible from the saved answers.
 *
 * Components (weights sum to 1):
 * - mentions:  brand mention volume vs the top brand in the scan
 * - position:  average appearance rank (1st = 100, -20 per rank, 0 at 6th+)
 * - coverage:  share of engines that mention the brand
 * - citations: how often the models cited the brand's own domain, vs the most
 *              cited domain; without a domain, the brand's cited-source count
 *              vs the top brand
 *
 * Sentiment is intentionally absent (would need a paid LLM judge); the
 * breakdown labels document what is and isn't measured.
 */

import { mergeRuns } from './merge-runs.js';

export interface ScoreComponent {
  key: string;
  label: string;
  value: number;
  weight: number;
}

export interface VisibilityScore {
  subject: string;
  matched: boolean;
  overall: number;
  perEngine: Record<string, number>;
  breakdown: ScoreComponent[];
}

const WEIGHTS = { mentions: 0.35, position: 0.25, coverage: 0.2, citations: 0.2 };
const POSITION_DECAY = 20;

function clamp100(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function positionScore(order: number | undefined): number {
  if (!order || order <= 0) return 0;
  return clamp100(100 - (order - 1) * POSITION_DECAY);
}

function sourceBots(source: any): string[] {
  return String(source?.bots || '').split(',').map(s => s.trim()).filter(Boolean);
}

// Bare host: no protocol, www or path.
function host(url: string): string {
  return url.toLowerCase().trim().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
}

// Letters and digits only, so "Acme Co", "acme-co" and "AcmeCo" compare equal.
function squash(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function weighted(parts: { mentions: number; position: number; coverage: number; citations: number }): number {
  return clamp100(
    WEIGHTS.mentions * parts.mentions +
    WEIGHTS.position * parts.position +
    WEIGHTS.coverage * parts.coverage +
    WEIGHTS.citations * parts.citations
  );
}

/**
 * Calculate the visibility score for the subject brand.
 * Returns null when there is nothing to score (no brands or no bots).
 * An absent subject scores 0 with matched:false (free tier shows "Invisible").
 * With the brand's domain, the brand is also found by its domain name, and a
 * site the models cite without naming the brand still earns its citations.
 */
export function calculateVisibilityScore(data: any, subjectName: string, domain?: string): VisibilityScore | null {
  // A repair scan asks each engine twice (*_run2 bots): score 4 engines over both runs, not 8.
  data = mergeRuns(data);
  const brands: any[] = Array.isArray(data?.brands) ? data.brands : [];
  const bots: any[] = Array.isArray(data?.bots) ? data.bots : [];
  const linkDomains: any[] = Array.isArray(data?.linkDomains) ? data.linkDomains : [];
  if (!brands.length || !bots.length) return null;

  // Find the subject: exact name, then by domain, then a loose name match (the loosest, so it goes last:
  // "Cabinet Psihologie Cluj-Napoca" would otherwise match a brand called "Cluj").
  const needle = (subjectName || '').toLowerCase().trim();
  const site = domain ? host(domain) : '';
  let subject = brands.find(b => (b.value || '').toLowerCase() === needle);
  if (!subject && site) {
    // The models may write the brand as its domain ("acme.com") or its longest label ("Acme").
    const label = site.split('.').sort((a, b) => b.length - a.length)[0];
    const keys = [squash(site), squash(label)];
    subject = brands.find(b => keys.includes(squash(b.value || '')));
  }
  if (!subject && site) {
    // Or under another name the answers tie to the site's pages: the person behind a practice
    // ("Bianca Iuga" for cabinetpsihologiecluj.ro). The brand with the most of its sources there wins.
    const onSite = (b: any) => (b.sources || []).filter((s: any) => host(s.url || '') === site).length;
    subject = brands.filter(onSite).sort((a, b) => onSite(b) - onSite(a))[0];
  }
  if (!subject && needle) {
    subject = brands.find(b => {
      const v = (b.value || '').toLowerCase();
      return v && (v.includes(needle) || needle.includes(v));
    });
  }
  const cited = site ? linkDomains.find(l => host(l.value || '') === site) : undefined;

  const maxMentions = Math.max(0, ...brands.map(b => b.mentions || 0));

  // Overall when id is absent, else for one engine.
  const citations = (id?: string): number => {
    if (site) {
      const count = (l: any) => (id ? l?.mentionsByModel?.[id] : l?.mentions) || 0;
      const max = Math.max(0, ...linkDomains.map(count));
      return max > 0 ? (count(cited) / max) * 100 : 0;
    }
    const count = (b: any) => (b?.sources || []).filter((s: any) => !id || sourceBots(s).includes(id)).length;
    const max = Math.max(0, ...brands.map(count));
    return max > 0 ? (count(subject) / max) * 100 : 0;
  };

  const perEngine: Record<string, number> = {};
  for (const bot of bots) {
    const id = bot.id;
    const mentionCount = subject?.mentionsByModel?.[id] || 0;
    const maxEngineMentions = Math.max(0, ...brands.map(b => b.mentionsByModel?.[id] || 0));
    perEngine[id] = weighted({
      mentions: maxEngineMentions > 0 ? (mentionCount / maxEngineMentions) * 100 : 0,
      position: positionScore(subject?.appearanceOrderByModel?.[id]),
      coverage: mentionCount > 0 ? 100 : 0,
      citations: citations(id)
    });
  }

  const presentOrders = bots
    .map(bot => subject?.appearanceOrderByModel?.[bot.id])
    .filter((o: any) => o > 0);
  const mentionedBots = bots.filter(bot => (subject?.mentionsByModel?.[bot.id] || 0) > 0).length;

  const parts = {
    mentions: maxMentions > 0 ? ((subject?.mentions || 0) / maxMentions) * 100 : 0,
    // Absent engines contribute 0, so coverage and position both penalize gaps.
    position: presentOrders.length
      ? presentOrders.reduce((sum: number, o: number) => sum + positionScore(o), 0) / bots.length
      : 0,
    coverage: (mentionedBots / bots.length) * 100,
    citations: citations()
  };

  // An absent subject leaves every part at 0, except citations of its own domain.
  return {
    subject: subject?.value || subjectName,
    matched: Boolean(subject || cited),
    overall: weighted(parts),
    perEngine,
    breakdown: [
      { key: 'mentions', label: 'Mentions vs top brand', value: clamp100(parts.mentions), weight: WEIGHTS.mentions },
      { key: 'position', label: 'Appearance position', value: clamp100(parts.position), weight: WEIGHTS.position },
      { key: 'coverage', label: 'Engine coverage', value: clamp100(parts.coverage), weight: WEIGHTS.coverage },
      { key: 'citations', label: 'Cited sources vs top brand', value: clamp100(parts.citations), weight: WEIGHTS.citations }
    ]
  };
}
