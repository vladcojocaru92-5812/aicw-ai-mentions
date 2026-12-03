/**
 * The $9 repair report (geox.md 2.0.3): what goes into `repair` in the aggregated compiled data.
 * Code only: after the answers, the only model call is the entity extraction the scan already runs.
 *
 * - Each answer (6 questions x 3 engines) names the business or not (its name, the names its site goes by,
 *   its domain) and cites its site or not.
 * - Who is named instead, per question: the businesses the extraction found in the answers.
 * - Sources the answers cited: how often, how many other businesses the extraction took from them, and
 *   whether the cited page names the business (downloaded and searched, no model).
 * - Phone, email and website the answers give for the business, compared with the site.
 * - Actions are templates over these findings, each with its evidence; the files come from the site's facts.
 */
import { promises as fs } from 'fs';
import path from 'path';
import { AGGREGATED_DIR_NAME, CITATION_HEADER } from '../config/constants.js';
import { CAPTURE_DIR } from '../config/paths.js';
import { getLatestCompiledFile, getTargetDateFromProjectOrEnvironment, loadDataJs, readQuestions, validateAndLoadProject } from './project-utils.js';
import { calculateVisibilityScore } from './visibility-score.js';
import { GeoSignalsData, sitemapPaths, technicalSummary, TechnicalSummary } from './geo-signals.js';
import { BUSINESS_TYPE, businessNames, SiteFacts, fold, words } from './mentiontally-site.js';

// Keep in step with the mentiontally_repair preset.
export const REPAIR_ENGINES = [
  { id: 'or_openai_gpt_5_4_nano', name: 'GPT-5.4 Nano with search' },
  { id: 'or_perplexity_sonar_with_search', name: 'Perplexity Sonar' },
  { id: 'or_google_gemini_flash_3', name: 'Gemini 3 Flash with search' },
];
/** Cited pages read to see whether they name the business: the most cited first. */
export const MAX_SOURCES = 20;

export const GROUPS = {
  site: 'How AI reads your site',
  pages: 'Your pages',
  elsewhere: 'Your presence elsewhere',
  corrections: 'Corrections',
} as const;
export type Group = keyof typeof GROUPS;

/**
 * A question as the free check's question writer gave it: the service it is about and that service's page. Beat Them
 * adds 2 comparison questions, filled in by code with the most named competitor.
 */
export interface QuestionMeta { question: string; service?: string; page?: string; kind?: 'comparison'; competitor?: string }

export interface RepairQuestion {
  id: string;
  text: string;
  /** A Beat Them comparison question: it names the business, so it counts only in the face-off. */
  kind?: 'comparison';
  service?: string;
  /** The site's page about the question's service ("/servicii/burnout/"), when it has one. */
  page?: string;
}

export interface RepairAnswer {
  questionId: string;
  engineId: string;
  date: string;
  source: 'web' | 'memory';
  /** The answer before its citations list. */
  text: string;
  citations: string[];
  /** What OpenRouter charged for this answer (usage.cost in answer.json). */
  cost?: number;
  /** When the engine answered (answer.json created, unix seconds). */
  created?: number;
}

export interface ScoredAnswer extends RepairAnswer {
  /** The answer names the business, a name its site goes by, or its domain. */
  named: boolean;
  /** One of the sources it cites is on the business's site. */
  siteCited: boolean;
  /** Other businesses the extraction found in it. */
  competitors: string[];
}

export interface Where { questionId: string; engineId: string }

/** "listing": a website the answers gave next to the name that is a directory page of other businesses too. */
export type ContactTopic = 'phone' | 'email' | 'website' | 'listing';
export interface Claim {
  topic: ContactTopic;
  said: string;
  /** confirmed: on the site (a website: the site itself or a profile it links to); wrong: the site shows another one. */
  verdict: 'confirmed' | 'wrong' | 'unconfirmed';
  /** What the site shows instead, for a wrong one. */
  site?: string;
  where: Where[];
}

export type PageCheck = 'names-you' | 'does-not' | 'unreadable';
export interface Source {
  url: string;
  host: string;
  /** The answers that cite it. */
  where: Where[];
  /** Other businesses the extraction took from this page. */
  competitors: string[];
  page: PageCheck;
}

export interface Evidence extends Partial<Where> {
  quote?: string;
  url?: string;
  competitor?: string;
}

export interface Action {
  group: Group;
  title: string;
  /** What the data showed, in one or two sentences. */
  why: string;
  steps: string[];
  evidence: Evidence[];
}

export interface RepairFile {
  id: string;
  title: string;
  filename: string;
  note: string;
  content: string;
}

export interface BeatRival {
  name: string;
  /** Answers to the buyer questions that name it. */
  named: number;
  /** Its own site: the cited host named after it ("dianapitei.com" for "Diana Pitei"). */
  site?: string;
  /** Pages of its own site the answers cited. */
  ownPages: Array<{ url: string; where: Where[] }>;
  /** Pages of other sites the answers cited and the extraction took it from, that do not name you. */
  withoutYou: Array<{ url: string; where: Where[]; page: Exclude<PageCheck, 'names-you'> }>;
}

/** Beat Them ($19): the 3 most named competitors face to face with the business. */
export interface BeatData {
  rivals: BeatRival[];
  /** Per question, the comparison ones last: the engines that named you and each rival, and who most engines named. */
  board: Array<{ questionId: string; answers: number; you: string[]; rivals: Record<string, string[]>; winners: string[] }>;
}

export interface RepairData {
  brand: string;
  domain: string;
  scanDate: string;
  engines: Array<{ id: string; name: string }>;
  questions: RepairQuestion[];
  answers: ScoredAnswer[];
  /** Per question id: the other businesses its answers named, each with the engines that named it, most named first. */
  namedInstead: Record<string, Array<{ name: string; engineIds: string[] }>>;
  /** The most cited pages of other sites (at most MAX_SOURCES). */
  sources: Source[];
  /** How many distinct pages of other sites the answers cited. */
  sourcesTotal: number;
  claims: Claim[];
  actions: Action[];
  files: RepairFile[];
  /** Business types the homepage already declares in JSON-LD. */
  siteTypes: string[];
  technical: TechnicalSummary;
  /** Only with Beat Them comparison questions. */
  beat?: BeatData;
}

export interface RepairInput {
  brand: string;
  domain: string;
  date: string;
  questions: RepairQuestion[];
  answers: RepairAnswer[];
  aggregated: any;
  perQuestion: Record<string, any>;
  geo: GeoSignalsData | null;
  site: SiteFacts;
}

/** A cited page's text, or null when it cannot be read (mentiontally-site readPage; the offline check passes a stub). */
export type ReadPage = (url: string) => Promise<string | null>;

// ---------- text helpers ----------

/** Words only, one space each, padded: " cabinet psihologie cluj napoca ". */
const contains = (text: string, name: string) => name.trim().length >= 3 && words(text).includes(words(name));
const host = (url: string) => {
  try { return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; }
};
/** One key for a cited URL and for the extraction's source ("dianapitei.com/psiholog-cluj-napoca"). */
const keyOf = (url: string) => url.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[?#]/)[0].replace(/\/+$/, '');
/** The URL without tracking parameters ("?utm_source=openai"). */
const cleanUrl = (url: string) => url.replace(/([?&])utm_[^&#]*&?/g, '$1').replace(/[?&](#|$)/, '$1');
const BARE_DOMAIN = /^[\w.-]+\.[a-z]{2,}$/i;
/** A practice's team page in its path: its site, not a directory (no about/despre-noi: directories have those). */
const TEAM_PAGE = /(^|\/)(echipa|echipa-noastra|team|our-team|staff|equipe|equipo|squadra|unser-team|over-ons)(\/|$|-)/;
const PHONE = /(?:\+|\b0)\d[\d\s().-]{6,}\d/g;
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi;
const URL_RE = /https?:\/\/[^\s)\]>"'<]+/g;
const digits = (s: string) => s.replace(/\D/g, '').slice(-9);
const stemsOf = (s: string) => (fold(s).match(/\p{L}{4,}/gu) ?? []).map(w => w.slice(0, 5));
const pathOf = (p: string) => p.toLowerCase().replace(/^https?:\/\/[^/]+/, '').split(/[?#]/)[0].replace(/\/?$/, '/');
const BLOG = /^\/(blog|news|articles?|stiri|noutati)\//;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The answer's own words: citation markers ("[[1]](url)", OpenAI's "([host](url?utm_source=openai))") taken out. */
const ownWords = (s: string) => s.replace(/\[\[\d+\]\]\([^)]*\)/g, '').replace(/\(\[[^\]]*\]\([^)]*utm_source=[^)]*\)\)/g, '');
/** Hosts where a business has no listing to create or complete. */
const PLATFORMS = /(^|\.)(reddit\.com|facebook\.com|youtube\.com|quora\.com|wikipedia\.org|medium\.com|linkedin\.com|instagram\.com|tiktok\.com|twitter\.com|x\.com)$/;

const plainMarkdown = (s: string) => s
  .replace(/\[\[\d+\]\]\([^)]*\)/g, '')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/[*_#>`|]+/g, ' ')
  .replace(/[ \t]+/g, ' ')
  .trim();

/** The line of an answer that names `name`, as plain text, at most 280 characters around the name. */
// Lines, not sentences: "Dr. Alina Ciupei" would split at "Dr.".
export function quoteFor(text: string, name: string): string | undefined {
  const parts = plainMarkdown(text).split(/\n+/).map(p => p.trim()).filter(Boolean);
  const hit = parts.find(p => contains(p, name) || (name.includes('.') && fold(p).includes(fold(name))));
  if (!hit) return undefined;
  if (hit.length <= 280) return hit;
  const at = Math.max(0, fold(hit).indexOf(fold(name).split(' ')[0]) - 100);
  return `${at > 0 ? '...' : ''}${hit.slice(at, at + 270).trim()}...`;
}

/**
 * The parts of an answer about the business: each table row that names it, or each line that names it with the
 * lines under it up to the next item ("4) **Bianca Iuga** ..." and its "- Pagina specialistului: ..." line).
 */
export function blocksNaming(text: string, names: (s: string) => boolean): string[] {
  const lines = text.split('\n');
  const startsItem = (l: string) => /^\s*(\||#|\d+[.)]\s|[-*+]\s+\*\*)/.test(l);
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!names(lines[i])) continue;
    const block = [lines[i]];
    if (!/^\s*\|/.test(lines[i])) for (let j = i + 1; j < lines.length && lines[j].trim() && !startsItem(lines[j]); j++) block.push(lines[j]);
    out.push(block.join('\n'));
  }
  return out;
}

/** A phone, email or website an answer gives for the business, against what the site shows. */
export function checkContact(topic: ContactTopic, said: string, site: SiteFacts, domain: string): Pick<Claim, 'verdict' | 'site'> {
  if (topic === 'phone') {
    const d = digits(said);
    if (site.phones.map(digits).includes(d) || site.text.replace(/\D/g, '').includes(d)) return { verdict: 'confirmed' };
    return site.phones.length ? { verdict: 'wrong', site: site.phones[0] } : { verdict: 'unconfirmed' };
  }
  if (topic === 'email') {
    if (site.emails.includes(said.toLowerCase())) return { verdict: 'confirmed' };
    return site.emails.length ? { verdict: 'wrong', site: site.emails[0] } : { verdict: 'unconfirmed' };
  }
  // A website other than the business's own is often a listing of it: not wrong, only not linked from the site.
  const h = host(said);
  return h === domain || h.endsWith(`.${domain}`) || site.sameAs.some(s => host(s) === h) ? { verdict: 'confirmed' } : { verdict: 'unconfirmed' };
}

async function mapPool<T, R>(items: T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  }));
  return out;
}

// ---------- reading the scan ----------

/** Every saved answer of the repair preset for `date`; an engine that has no answer.json is left out. */
export async function readRepairAnswers(project: string, date: string, questions: Array<{ id: string }>): Promise<RepairAnswer[]> {
  const out: RepairAnswer[] = [];
  for (const q of questions) {
    for (const engine of REPAIR_ENGINES) {
      const dir = path.join(CAPTURE_DIR(project), q.id, 'answers', date, engine.id);
      let json: any;
      let md: string;
      try {
        json = JSON.parse(await fs.readFile(path.join(dir, 'answer.json'), 'utf8'));
        md = await fs.readFile(path.join(dir, 'answer.md'), 'utf8').catch(() => json?.choices?.[0]?.message?.content ?? '');
      } catch {
        continue;
      }
      const urls = (json?.choices?.[0]?.message?.annotations ?? [])
        .filter((a: any) => a?.type === 'url_citation' && a?.url_citation?.url)
        .map((a: any) => String(a.url_citation.url));
      const created = Number(json?.created);
      out.push({
        questionId: q.id,
        engineId: engine.id,
        date: Number.isFinite(created) && created > 0 ? new Date(created * 1000).toISOString().slice(0, 10) : date,
        // Answers that cite pages carry url_citation annotations; the report labels the others "No sources cited".
        source: urls.length ? 'web' : 'memory',
        text: md.split(CITATION_HEADER)[0].trim(),
        citations: [...new Set<string>(urls)],
        cost: Number(json?.usage?.cost) || 0,
        created: Number.isFinite(created) ? created : undefined,
      });
    }
  }
  return out;
}

export async function loadRepairInput(project: string, site: SiteFacts): Promise<RepairInput> {
  const config = await validateAndLoadProject(project, true);
  if (!config?.domain) throw new Error(`Project "${project}" has no domain in project.json`);
  const date = await getTargetDateFromProjectOrEnvironment(project);
  // The service and page the question writer gave each question (mentiontally-repair-report saves them in project.json).
  const meta: QuestionMeta[] = Array.isArray(config.mentiontally_questions) ? config.mentiontally_questions : [];
  const questions = (await readQuestions(project)).map(q => {
    const m = meta.find(x => words(String(x?.question ?? '')) === words(q.question));
    return { id: q.folder, text: q.question, kind: m?.kind === 'comparison' ? 'comparison' as const : undefined, service: m?.service || undefined, page: m?.page || undefined };
  });
  const load = async (folder: string) => {
    const file = await getLatestCompiledFile(project, folder, date);
    return file ? (await loadDataJs(file)).data : {};
  };
  const aggregated = await load(AGGREGATED_DIR_NAME);
  const perQuestion: Record<string, any> = {};
  for (const q of questions) perQuestion[q.id] = await load(q.id);
  return {
    brand: config.display_name || config.name,
    domain: config.domain,
    date,
    questions,
    answers: await readRepairAnswers(project, date, questions),
    aggregated,
    perQuestion,
    geo: aggregated?.geoSignals ?? null,
    site,
  };
}

/** A host's name: its longest label ("mental-training" for mental-training.ro). */
const label = (h: string) => h.split('.').sort((x, y) => y.length - x.length)[0];

/** A name's words in every order, for up to 3 words: "Pitei Diana" is "Diana Pitei". */
const orders = (w: string[]): string[][] => (w.length <= 1 || w.length > 3 ? [w] : w.flatMap((x, i) => orders([...w.slice(0, i), ...w.slice(i + 1)]).map(r => [x, ...r])));
const mentions = (text: string, name: string) => {
  const t = words(text);
  return orders(words(name).trim().split(' ')).some(o => t.includes(` ${o.join(' ')} `));
};

/**
 * One name per person (probe 4: "Gordan Ana Camelia" and "Camelia Gordan"): a person's name whose words, 2 or more,
 * are all in one wider name (or are the same words in another order) goes with it; a name inside two different ones
 * ("Ana Maria" in "Ana Maria Pop" and "Ana Maria Ionescu") stays apart. Each group shows the name the most answers
 * use (count), then the longer one. Returns the names to rename.
 */
export function samePeople(persons: string[], count: (name: string) => number = () => 0): Map<string, string> {
  const set = (n: string) => new Set(words(n).trim().split(' '));
  const sub = (a: Set<string>, b: Set<string>) => [...a].every(w => b.has(w));
  const wider = (a: Set<string>, b: Set<string>) => sub(a, b) && !sub(b, a);
  const key = (n: string) => [...set(n)].sort().join(' ');
  const groups = new Map<string, string[]>();
  for (const n of persons) {
    const w = set(n);
    const top = w.size < 2 ? [] : persons.filter(m => wider(w, set(m)) && !persons.some(k => wider(set(m), set(k))));
    if (new Set(top.map(key)).size > 1) continue;
    const k = top.length ? key(top[0]) : key(n);
    groups.set(k, [...(groups.get(k) ?? []), n]);
  }
  const map = new Map<string, string>();
  for (const members of groups.values()) {
    const shown = [...members].sort((a, b) => count(b) - count(a) || b.length - a.length || a.localeCompare(b))[0];
    for (const m of members) if (m !== shown) map.set(m, shown);
  }
  return map;
}

/** Competitors by the number of answers to the buyer questions that name them, most named first. */
export function rankRivals(repair: Pick<RepairData, 'answers' | 'questions'>): Array<{ name: string; named: number; questionIds: string[] }> {
  const buyer = new Set(repair.questions.filter(q => q.kind !== 'comparison').map(q => q.id));
  const by = new Map<string, string[]>();
  for (const a of repair.answers.filter(x => buyer.has(x.questionId))) for (const c of a.competitors) by.set(c, [...(by.get(c) ?? []), a.questionId]);
  return [...by].map(([name, qs]) => ({ name, named: qs.length, questionIds: qs })).sort((a, b) => b.named - a.named);
}

// ---------- files ----------


function buildFiles(input: RepairInput, technical: TechnicalSummary, siteTypes: string[], lost: RepairQuestion[]): RepairFile[] {
  const { site, brand, domain } = input;
  const files: RepairFile[] = [];
  if (technical.blockedBots?.length) {
    files.push({
      id: 'robots', title: 'robots.txt lines', filename: 'robots.txt',
      note: `Your robots.txt blocks ${technical.blockedBots.join(', ')}. Add these groups to https://${domain}/robots.txt and delete the "Disallow: /" lines under these names.`,
      content: technical.blockedBots.map(b => `User-agent: ${b}\nAllow: /`).join('\n\n') + '\n',
    });
  }
  if (!siteTypes.length) {
    const schema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': site.address || site.phones.length ? 'LocalBusiness' : 'Organization',
      name: brand,
      url: `https://${domain}/`,
      description: site.description || 'TODO: one sentence on what you do and for whom, as on your homepage',
      telephone: site.phones[0] ?? 'TODO',
      email: site.emails[0] ?? 'TODO',
      address: site.address ?? 'TODO: street, city and postal code, as on your contact page',
      ...(site.hours.length ? { openingHours: site.hours } : {}),
      ...(site.sameAs.length ? { sameAs: site.sameAs } : {}),
    };
    files.push({
      id: 'organization', title: `${schema['@type']} structured data`, filename: 'organization.jsonld',
      note: 'Paste into the <head> of your homepage inside <script type="application/ld+json">. Every value was read on your site; replace each TODO before you publish.',
      content: JSON.stringify(schema, null, 2) + '\n',
    });
  }
  if (lost.length) {
    files.push({
      id: 'faq', title: 'FAQPage structured data', filename: 'faq.jsonld',
      // A page has one FAQPage: when the homepage has one, the entries go into it, not into a second block.
      note: `The questions you lost, with the answers left for you to write: 2 to 4 sentences each, with facts from your site, the same text you show on the page. ${[...(technical.schemaTypes ?? []), ...site.jsonLdTypes].includes('FAQPage')
        ? 'Your homepage already has FAQPage structured data, and a page should have only one: on the homepage, add the Question entries below to the mainEntity list of your FAQPage block; on a page without one, add this whole block inside <script type="application/ld+json">.'
        : 'Add this block to the page that shows them, inside <script type="application/ld+json">.'}`,
      content: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: lost.map(q => ({ '@type': 'Question', name: q.text, acceptedAnswer: { '@type': 'Answer', text: 'TODO' } })),
      }, null, 2) + '\n',
    });
  }
  return files;
}

// ---------- the analysis ----------

export async function analyzeRepair(input: RepairInput, readPage: ReadPage): Promise<RepairData> {
  const { domain, site } = input;

  // The business under every name the score would find it by (visibility-score.ts), plus names the extraction
  // took from the site's own pages ("Bianca Iuga" for cabinetpsihologiecluj.ro).
  const score = calculateVisibilityScore(input.aggregated, input.brand, domain);
  const onSite = (input.aggregated?.brands ?? []).filter((b: any) => (b.sources ?? []).some((s: any) => host(s?.url ?? '') === domain)).map((b: any) => String(b.value));
  // Its names: JSON-LD, people, brand, the score's subject and the entities taken from its own site, minus a category
  // and a city ("Psiholog Cluj-Napoca"). Those entities are still it, not a competitor.
  const known = businessNames(site, input.brand, input.questions.filter(q => q.kind !== 'comparison').flatMap(q => [q.text, q.service ?? '']), [...(score?.matched ? [score.subject] : []), ...onSite]);
  const names = known.aliases;
  // The report names it by its short name, also for a project saved with a page title as its brand.
  const brand = known.display;
  // The domain as a whole name: "psiholog.ro" is not in "la-psiholog.ro" (review of 5b6d43e).
  const domainRe = new RegExp(`(^|[^\\p{L}\\p{N}-])${domain.replace(/\./g, '\\.')}(?![\\p{L}\\p{N}-])`, 'u');
  const hasDomain = (text: string) => domainRe.test(fold(text));
  const isSubject = (name: string) => onSite.includes(name) || names.some(n => contains(name, n) || contains(n, name)) || hasDomain(name);
  // Businesses and people: not the methods, tools and sites the extraction types "product" alone (Gottman Method, CBT).
  const isBusiness = (b: any) => !b?.type || /person|organization/i.test(String(b.type));
  const namesYou = (text: string) => names.some(n => contains(text, n)) || hasDomain(text);
  const ownHost = (url: string) => { const h = host(url); return h === domain || h.endsWith(`.${domain}`); };
  // A link with words to its site names it by those words: "[Cabinet Psihologie Cluj](https://cabinetpsihologiecluj.ro)",
  // as Gemini links its sources, without url_citation. Citation markers ("[[1]](url)", "([host](url))") do not.
  const linksYou = (text: string) => [...ownWords(text).matchAll(/\[([^\]]*\p{L}[^\]]*)\]\((https?:\/\/[^)\s]+)\)/gu)].some(m => ownHost(m[2]));
  const where = (a: RepairAnswer): Where => ({ questionId: a.questionId, engineId: a.engineId });
  const said = (w: Where) => `${w.questionId}|${w.engineId}`;

  // Each question's page: the one the question writer named, if the site has it, else a leaf page every word of whose
  // address is in the service ("/servicii/terapie-cuplu/" for "terapie de cuplu"; not "/servicii/terapie-online/").
  // Blog posts are not service pages.
  const paths = [...new Set([...sitemapPaths(input.geo), ...site.links].map(pathOf))];
  const pageFor = (q: RepairQuestion) => {
    if (q.page && paths.includes(pathOf(q.page))) return pathOf(q.page);
    const want = new Set(stemsOf(q.service || q.text));
    return paths
      .filter(p => p !== '/' && !BLOG.test(p))
      .map(p => ({ p, leaf: stemsOf((p.split('/').filter(Boolean).pop() ?? '').replace(/-/g, ' ')) }))
      .filter(x => x.leaf.length && x.leaf.every(s => want.has(s)))
      .sort((a, b) => b.leaf.length - a.leaf.length || a.p.length - b.p.length)[0]?.p;
  };
  const questions: RepairQuestion[] = input.questions.map(q => ({ ...q, page: q.kind === 'comparison' ? undefined : pageFor(q) }));
  const buyer = questions.filter(q => q.kind !== 'comparison');

  // One name per person across questions and engines.
  const people = [...new Set(Object.values(input.perQuestion).flatMap((d: any) => (d?.brands ?? [])
    .filter((b: any) => b?.value && /person/i.test(String(b.type ?? '')) && !isSubject(String(b.value))).map((b: any) => String(b.value))))];
  const answersNaming = (n: string) => Object.values(input.perQuestion).reduce((sum: number, d: any) =>
    sum + Object.values((d?.brands ?? []).find((b: any) => String(b?.value) === n)?.mentionsByModel ?? {}).filter(v => Number(v) > 0).length, 0);
  const merged = samePeople(people, answersNaming);
  const canon = (n: string) => merged.get(n) ?? n;
  /** The names a competitor goes by: its own and the ones merged into it. */
  const namesOf = (n: string) => [n, ...[...merged].filter(([, to]) => to === n).map(([from]) => from)];

  const answers: ScoredAnswer[] = input.answers.map(a => ({
    ...a,
    // Named in its own words: a citation of the site alone is "cites your site", not a name.
    named: namesYou(plainMarkdown(ownWords(a.text))) || linksYou(a.text),
    siteCited: a.citations.some(ownHost) || linksYou(a.text),
    competitors: (input.perQuestion[a.questionId]?.brands ?? [])
      .filter((b: any) => Number(b?.mentionsByModel?.[a.engineId]) > 0 && b?.value && isBusiness(b) && !isSubject(String(b.value)) && !BARE_DOMAIN.test(String(b.value)))
      .map((b: any) => canon(String(b.value)))
      .filter((c: string, i: number, all: string[]) => all.indexOf(c) === i),
  }));
  const of = (qid: string) => answers.filter(a => a.questionId === qid);

  const namedInstead: RepairData['namedInstead'] = {};
  for (const q of questions) {
    const by = new Map<string, string[]>();
    for (const a of of(q.id)) for (const c of a.competitors) by.set(c, [...(by.get(c) ?? []), a.engineId]);
    namedInstead[q.id] = [...by].map(([name, engineIds]) => ({ name, engineIds })).sort((x, y) => y.engineIds.length - x.engineIds.length).slice(0, 10);
  }

  // ---- sources: cited pages of other sites ----
  // The other businesses the extraction took from each page (its sources are "host/path", like keyOf).
  const extracted = new Map<string, Set<string>>();
  for (const data of Object.values(input.perQuestion)) {
    for (const b of data?.brands ?? []) {
      const v = String(b?.value ?? '');
      if (!v || !isBusiness(b) || isSubject(v) || BARE_DOMAIN.test(v)) continue;
      for (const s of b?.sources ?? []) {
        const k = keyOf(String(s?.url ?? ''));
        if (k) extracted.set(k, (extracted.get(k) ?? new Set()).add(canon(v)));
      }
    }
  }
  const cited = new Map<string, { url: string; host: string; where: Where[]; competitors: string[] }>();
  for (const a of answers) {
    for (const u of a.citations) {
      const k = keyOf(u);
      if (!k || ownHost(u)) continue;
      const s = cited.get(k) ?? { url: cleanUrl(u), host: host(u), where: [], competitors: [...(extracted.get(k) ?? [])] };
      if (!s.where.some(w => said(w) === said(where(a)))) s.where.push(where(a));
      cited.set(k, s);
    }
  }
  const ranked = [...cited.values()].sort((a, b) => b.where.length - a.where.length || b.competitors.length - a.competitors.length);
  // Each cited page is read once, for the sources table and for Beat Them.
  const texts = new Map<string, Promise<string | null>>();
  const textOf = (url: string) => {
    if (!texts.has(url)) texts.set(url, readPage(url));
    return texts.get(url)!;
  };
  const check = async (url: string): Promise<PageCheck> => {
    const text = await textOf(url);
    return text === null ? 'unreadable' : namesYou(text) ? 'names-you' : 'does-not';
  };
  const sources: Source[] = await mapPool(ranked.slice(0, MAX_SOURCES), 6, async s => ({ ...s, page: await check(s.url) }));

  // ---- contact details the answers give for the business ----
  // Only from the rows and items that name it and no other business: a phone next to a rival's name is the rival's.
  const raw: Array<{ topic: ContactTopic; said: string; key: string; where: Where }> = [];
  for (const a of answers.filter(x => x.named)) {
    for (const block of blocksNaming(ownWords(a.text), l => namesYou(plainMarkdown(l))).filter(b => !a.competitors.some(c => namesOf(c).some(n => contains(b, n))))) {
      const rest = block.replace(URL_RE, ' ');
      for (const p of rest.match(PHONE) ?? []) if (p.replace(/\D/g, '').length >= 9) raw.push({ topic: 'phone', said: p.trim(), key: digits(p), where: where(a) });
      for (const e of rest.match(EMAIL) ?? []) raw.push({ topic: 'email', said: e.toLowerCase(), key: e.toLowerCase(), where: where(a) });
      for (const h of new Set((block.match(URL_RE) ?? []).map(host).filter(Boolean))) raw.push({ topic: 'website', said: h, key: h, where: where(a) });
    }
  }
  // A website that is a directory page of other businesses too is a listing, not a site (probe 4: psihologi-cluj.ro).
  // The businesses the extraction took from any page of the host, cited or not: its owner may be on its homepage only.
  const byHost = new Map<string, Set<string>>();
  for (const [k, cs] of extracted) for (const c of cs) byHost.set(k.split('/')[0], (byHost.get(k.split('/')[0]) ?? new Set()).add(c));
  // A cited team page ("clinica-hope.ro/echipa-clinicii-hope/...") makes the host a practice's site, not a directory.
  const teamSite = new Set([...cited.values()].filter(s => TEAM_PAGE.test(keyOf(s.url).replace(/^[^/]+/, ''))).map(s => s.host));
  const compactName = (x: string) => fold(x).replace(/[^a-z0-9]/g, '');
  // Its owner: a business whose name and the host's name hold one another ("Eunoia Clinic" for eunoia.ro, "Mental
  // Training Cluj" for mental-training.ro).
  const owns = (c: string, h: string) => {
    const l = compactName(label(h));
    const n = compactName(c);
    return Math.min(l.length, n.length) >= 5 && (n.includes(l) || l.includes(n));
  };
  // Not a rival's site, not another site of yours (psihologbiancaiuga.ro for Bianca Iuga).
  const isListing = (h: string) => {
    const others = [...(byHost.get(h) ?? [])];
    return !PLATFORMS.test(h) && !teamSite.has(h) && others.length >= 2 && !others.some(c => owns(c, h))
      && !names.some(n => compactName(n).length >= 5 && compactName(label(h)).includes(compactName(n)));
  };
  for (const c of raw) if (c.topic === 'website' && !ownHost(`https://${c.key}`) && isListing(c.key)) c.topic = 'listing';
  const claims: Claim[] = [];
  const claimKeys = new Map<Claim, string>();
  for (const c of raw) {
    const same = claims.find(x => x.topic === c.topic && claimKeys.get(x) === c.key);
    if (same) { if (!same.where.some(w => said(w) === said(c.where))) same.where.push(c.where); continue; }
    const claim: Claim = { topic: c.topic, said: c.said, ...checkContact(c.topic, c.said, site, domain), where: [c.where] };
    claims.push(claim);
    claimKeys.set(claim, c.key);
  }

  // ---- lost questions: named in fewer than half of their answers ----
  const lost = buyer
    .filter(q => of(q.id).length > 0 && of(q.id).filter(a => a.named).length * 2 < of(q.id).length)
    .sort((a, b) => of(a.id).filter(x => x.named).length - of(b.id).filter(x => x.named).length || namedInstead[b.id].length - namedInstead[a.id].length);

  // ---- actions: one template per kind of finding ----
  const actions: Action[] = [];
  const technical = technicalSummary(input.geo);
  const siteTypes = [...new Set([...(technical.schemaTypes ?? []), ...site.jsonLdTypes])].filter(t => BUSINESS_TYPE.test(t));

  if (technical.blockedBots?.length) {
    actions.push({
      group: 'site',
      title: 'Let the AI crawlers your robots.txt blocks read your site',
      why: `Your robots.txt blocks ${technical.blockedBots.join(', ')}: the assistants that use ${technical.blockedBots.length === 1 ? 'it' : 'them'} cannot read your pages.`,
      steps: [
        `Open https://${domain}/robots.txt.`,
        `Under ${technical.blockedBots.map(b => `"User-agent: ${b}"`).join(', ')}, delete the "Disallow: /" line, or put the lines of the robots.txt file below in place of those groups.`,
        'After publishing, open the file again and check that the change is there.',
      ],
      evidence: [{ url: `https://${domain}/robots.txt` }],
    });
  }
  if (!siteTypes.length && technical.schemaTypes !== null) {
    const type = site.address || site.phones.length ? 'LocalBusiness' : 'Organization';
    actions.push({
      group: 'site',
      title: 'Say in structured data what your business is',
      why: `Your homepage has no structured data (JSON-LD) that says what kind of business it is, where it is and how to reach it${technical.schemaTypes.length ? `; it declares only ${technical.schemaTypes.join(', ')}` : ''}.`,
      steps: [
        `Copy the ${type} block from Ready files below.`,
        'Replace each TODO with the fact as your site states it.',
        `Paste it into the <head> of https://${domain}/ inside <script type="application/ld+json">.`,
      ],
      evidence: [{ url: `https://${domain}/` }],
    });
  }

  for (const q of lost) {
    const qa = of(q.id);
    const absent = qa.filter(a => !a.named);
    // The businesses named where you were not, with a line of the answer that names each.
    const rivals = namedInstead[q.id].filter(r => absent.some(a => a.competitors.includes(r.name)));
    const evidence: Evidence[] = rivals.slice(0, 3).map(r => {
      const list = absent.filter(a => a.competitors.includes(r.name));
      const a = list.find(x => quoteFor(x.text, r.name)) ?? list[0];
      return { ...where(a), competitor: r.name, quote: quoteFor(a.text, r.name) };
    });
    if (!evidence.length) evidence.push({ ...where(absent[0]), quote: plainMarkdown(absent[0].text).slice(0, 280) });
    const topic = q.service ? ` for ${q.service}` : '';
    const page = q.page ? `https://${domain}${q.page}` : '';
    actions.push({
      group: 'pages',
      title: `${q.page ? 'Answer' : 'Add a page for'} question ${questions.indexOf(q) + 1}${q.service ? ` (${q.service})` : ''}${q.page ? ` on ${q.page}` : ''}`,
      why: `Named in ${qa.filter(a => a.named).length} of ${plural(qa.length, 'answer')} to this question.${rivals.length ? ` Named instead: ${rivals.slice(0, 5).map(r => `${r.name} (${r.engineIds.length} of ${qa.length})`).join(', ')}.` : ''} ${q.page
        ? `Your page ${q.page} is the one about ${q.service ?? 'this question'}.`
        : `No page in your sitemap or in the pages we read is about ${q.service ?? 'this question'}.`}`,
      steps: [
        q.page
          ? `On ${page}, add the question as a heading: "${q.text}".`
          : `Create a page about ${q.service ?? 'the topic of this question'} on ${domain}, linked from your homepage, with the question as a heading: "${q.text}".`,
        `Under it, answer the question in 2 to 4 sentences with what your site already says: what you offer${topic}, for whom, where and how to book.`,
        `Name ${brand} in that answer, as your homepage does.`,
        'Add the question and your answer to the FAQ structured data below (faq.jsonld).',
      ],
      evidence,
    });
  }

  // Listing sites: hosts cited in answers that did not name you, that the extraction took 2 or more other
  // businesses from, and that are not one of those businesses' own site ("themind.ro" for "The Mind").
  const absentAt = new Set(answers.filter(a => !a.named).map(a => said(a)));
  const checked = new Map(sources.map(s => [keyOf(s.url), s.page]));
  const hosts = new Map<string, { hits: Array<{ url: string; w: Where }>; competitors: Set<string>; pages: PageCheck[] }>();
  for (const s of ranked) {
    const hits = s.where.filter(w => absentAt.has(said(w)));
    if (!hits.length) continue;
    const h = hosts.get(s.host) ?? { hits: [], competitors: new Set<string>(), pages: [] };
    h.hits.push(...hits.map(w => ({ url: s.url, w })));
    for (const c of s.competitors) h.competitors.add(c);
    const page = checked.get(keyOf(s.url));
    if (page) h.pages.push(page);
    hosts.set(s.host, h);
  }
  const listings = [...hosts]
    // The same rule as the contact details, on every cited page of the host: its owner may be named in answers that name you.
    .filter(([h]) => isListing(h))
    .sort((a, b) => new Set(b[1].hits.map(x => said(x.w))).size - new Set(a[1].hits.map(x => said(x.w))).size || b[1].competitors.size - a[1].competitors.size)
    .slice(0, 3);
  for (const [h, x] of listings) {
    const inAnswers = new Set(x.hits.map(y => said(y.w))).size;
    const page: PageCheck = x.pages.includes('names-you') ? 'names-you' : x.pages.includes('does-not') ? 'does-not' : 'unreadable';
    const others = [...x.competitors];
    actions.push({
      group: 'elsewhere',
      title: page === 'names-you' ? `Complete your listing on ${h}` : page === 'does-not' ? `Get listed on ${h}` : `Check your listing on ${h}`,
      why: `${h} was cited in ${plural(inAnswers, 'answer')} that did not name you, and the answers named ${others.length} other business${others.length === 1 ? '' : 'es'} from it, such as ${others.slice(0, 3).join(', ')}. ${page === 'names-you'
        ? 'The cited page names you.'
        : page === 'does-not' ? 'The cited page does not name you.' : 'We could not read the cited page.'}`,
      steps: page === 'names-you'
        ? [
          `Open your listing on ${h} and fill in every field: services, city, phone, email and a link to https://${domain}/.`,
          'Use the same name and contact details as on your site.',
          'Check that the listing shows the services these questions ask about.',
        ]
        : [
          ...(page === 'unreadable' ? [`Search ${h} for ${brand}. If you are listed, complete the listing; if not, create one.`] : [`Create a listing for ${brand} on ${h}, in the category of the businesses it lists for these questions.`]),
          'Use the same name, phone, email and address as on your site.',
          `Add the services these questions ask about and a link to https://${domain}/.`,
        ],
      evidence: x.hits.filter((y, i, all) => all.findIndex(z => said(z.w) === said(y.w)) === i).slice(0, 3).map(y => ({ ...y.w, url: y.url })),
    });
  }

  for (const c of claims.filter(x => x.verdict === 'wrong').slice(0, 3)) {
    const quoted = (w: Where) => quoteFor(answers.find(a => said(a) === said(w))?.text ?? '', c.said) ?? c.said;
    actions.push({
      group: 'corrections',
      title: `Correct your ${c.topic} where the assistants read it`,
      why: `The answers give your ${c.topic} as ${c.said}; your site shows ${c.site}.`,
      steps: [
        `Look for ${c.said} on the pages these answers cite and on your listings, and change it to ${c.site}.`,
        `Show ${c.site} as text on your contact page${c.topic === 'phone' ? ' and in your structured data (telephone)' : ' and in your structured data (email)'}.`,
      ],
      evidence: c.where.slice(0, 3).map(w => ({ ...w, quote: quoted(w) })),
    });
  }

  // ---- Beat Them: the 3 most named competitors, face to face (only once the comparison questions exist) ----
  let beat: BeatData | undefined;
  if (questions.some(q => q.kind === 'comparison')) {
    const compact = (x: string) => fold(x).replace(/[^a-z0-9]/g, '');
    const top = rankRivals({ answers, questions }).slice(0, 3);
    const rivals: BeatRival[] = await Promise.all(top.map(async r => {
      // Its own site: a cited host whose name holds its whole name run together ("mental-training.ro" for "Mental
      // Training", "psihologdianapitei.ro" for "Diana Pitei"); not "psihologie.ro" for "Cabinet de Psihologie X".
      const site = ranked.map(x => x.host).find(h => namesOf(r.name).some(n => compact(n).length >= 5 && compact(label(h)).includes(compact(n))));
      const ownPages = ranked.filter(x => x.host === site).map(x => ({ url: x.url, where: x.where }));
      // A page counts for them only if its text names them (the extraction ties every page of an answer to every
      // business in it: probe 4 gave Diana Pitei's profile to another psychologist); one we cannot read, only if its
      // address names them. And it must not name you.
      const elsewhere = ranked.filter(x => x.host !== site && x.competitors.includes(r.name)).slice(0, 10);
      const withoutYou = (await mapPool(elsewhere, 6, async x => {
        const text = await textOf(x.url);
        const theirs = namesOf(r.name).some(n => mentions(text ?? x.url, n));
        return theirs && !(text !== null && namesYou(text)) ? { url: x.url, where: x.where, page: (text === null ? 'unreadable' : 'does-not') as Exclude<PageCheck, 'names-you'> } : null;
      })).filter((x): x is BeatRival['withoutYou'][number] => x !== null);
      return { name: r.name, named: r.named, ...(site ? { site } : {}), ownPages, withoutYou };
    }));
    const board = [...buyer, ...questions.filter(q => q.kind === 'comparison')].map(q => {
      const qa = of(q.id);
      const you = qa.filter(a => a.named).map(a => a.engineId);
      const byRival = Object.fromEntries(rivals.map(r => [r.name, qa.filter(a => a.competitors.includes(r.name)).map(a => a.engineId)]));
      const counts: Array<[string, number]> = [[brand, you.length], ...rivals.map(r => [r.name, byRival[r.name].length] as [string, number])];
      const most = Math.max(...counts.map(c => c[1]));
      return { questionId: q.id, answers: qa.length, you, rivals: byRival, winners: most > 0 ? counts.filter(c => c[1] === most).map(c => c[0]) : [] };
    });
    beat = { rivals, board };
  }

  return {
    brand,
    domain,
    scanDate: input.date,
    engines: REPAIR_ENGINES,
    questions,
    answers,
    namedInstead,
    sources,
    sourcesTotal: cited.size,
    claims,
    actions,
    files: buildFiles(input, technical, siteTypes, lost),
    siteTypes,
    technical,
    ...(beat ? { beat } : {}),
  };
}
