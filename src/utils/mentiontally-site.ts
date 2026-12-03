import { robotsAllows } from './geo-signals.js';
import { lookup } from 'dns/promises';

/**
 * Shared by the MentionTally commands (mentiontally-free-check, mentiontally-repair-report): the domain guard, the site
 * reader the repair report compares AI answers with, and one JSON call to OpenRouter.
 */

// "https://www.Acme.com/about" -> "acme.com". IPs and localhost are refused; readSiteFacts also refuses names
// that resolve to a private address.
export function normalizeDomain(input: string): string {
  const host = input.toLowerCase().trim().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#:]/)[0];
  if (!/^([a-z0-9-]+\.)+([a-z]{2,}|xn--[a-z0-9-]+)$/.test(host) || host.endsWith('.localhost')) throw new Error(`Not a website domain: ${input}`);
  return host;
}

/** Lowercase without diacritics: "Ștefania" and "stefania" compare equal. */
export const fold = (s: string): string => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
export const decodeHtml = (s: string): string => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&([a-z]+);/gi, (m, e) => ENTITIES[e.toLowerCase()] ?? m)
  .replace(/\s+/g, ' ')
  .trim();

export interface SitePage { url: string; title: string; text: string }

export interface SiteFacts {
  domain: string;
  /** The pages read, each with its visible text (capped per page). */
  pages: SitePage[];
  title: string;
  description: string;
  /** Visible text of all the pages read, one after the other. */
  text: string;
  phones: string[];
  emails: string[];
  sameAs: string[];
  address: string | null;
  /** The town of the address in JSON-LD (addressLocality); null when it does not say. */
  city: string | null;
  hours: string[];
  jsonLdTypes: string[];
  /** The business's names in JSON-LD (Organization, LocalBusiness, MedicalBusiness...), in page order. */
  businessNames: string[];
  /** People the JSON-LD names at the top or as the business's founder, employee or member; not review authors. */
  people: string[];
  /** The homepage's language from <html lang>, "ro" for "ro-RO"; "" when it does not say. */
  lang: string;
  /** Same-site page paths the pages read link to ("/servicii/anxietate/"), first 150. */
  links: string[];
}

const UA = 'Mozilla/5.0 (compatible; MentionTally visibility check)';
const MAX_PAGE_CHARS = 500_000;
// Per page, not in total: a long homepage must not push the services page out of what the checks see.
const MAX_PAGE_TEXT = 15_000;
// The pages that hold what an AI answer says about a business: contact, about, services and prices.
const PAGE_KINDS = [
  /contact|kontakt|contatt|contacto/,
  /about|despre|uber-uns|ueber-uns|chi-siamo|quienes|a-propos|qui-sommes|over-ons/,
  /servic|leistungen|servizi|tarif|preturi|prices|pricing/,
];
const SOCIAL = /^https?:\/\/(www\.)?(facebook|instagram|linkedin|youtube|tiktok|x|twitter)\.com\//i;

export const sameSite = (url: URL, domain: string) => url.hostname.toLowerCase().replace(/^www\./, '') === domain;

// Loopback, private, shared, link-local, unique-local and IPv4-mapped addresses: the site check reads public sites only.
const PRIVATE_IP = /^(0\.|10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|::1?$|f[cd]|fe[89ab]|::ffff:)/i;
// ponytail: checks the name, then fetch resolves it again; a DNS rebinding in between gets through. Pin the
// checked address with an undici Agent lookup if the engine runs next to internal services.
async function isPublicHost(host: string): Promise<boolean> {
  try {
    const addresses = await lookup(host, { all: true });
    return addresses.length > 0 && addresses.every(a => !PRIVATE_IP.test(a.address));
  } catch {
    return false;
  }
}

/**
 * fetch for a site a visitor typed in: redirects are followed here, hop by hop, and every hop must stay on
 * the site (www or not) and resolve to public addresses. Throws on a refused hop.
 */
export async function fetchPublic(url: string, domain: string, init: RequestInit = {}): Promise<Response> {
  for (let hop = 0; hop < 5; hop++) {
    const u = new URL(url);
    if (!/^https?:$/.test(u.protocol) || !sameSite(u, domain) || !(await isPublicHost(u.hostname))) throw new Error(`Refused ${u.origin}: not ${domain} on a public address`);
    const res = await fetch(u, { ...init, redirect: 'manual' });
    const location = res.status >= 300 && res.status < 400 ? res.headers.get('location') : null;
    if (!location) return res;
    await res.body?.cancel();
    url = new URL(location, u).href;
  }
  throw new Error(`Too many redirects from ${domain}`);
}

async function getPage(url: string, domain: string): Promise<string | null> {
  try {
    const res = await fetchPublic(url, domain, { signal: AbortSignal.timeout(10_000), headers: { 'User-Agent': UA } });
    if (!res.ok || !/html/i.test(res.headers.get('content-type') ?? 'text/html')) return null;
    return (await res.text()).slice(0, MAX_PAGE_CHARS);
  } catch {
    return null;
  }
}

const LD_JSON = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
/** A JSON-LD type that is the business itself; "Service" alone is something it offers, not what it is. */
export const BUSINESS_TYPE = /(Organization|Business|Store|Restaurant|Clinic|Physician|Dentist|Attorney|ProfessionalService|FinancialService|Office|Agency|Hotel|School|Practice)$/;
/** Text as its folded words between spaces, for whole-word matching (" cluj napoca "). */
export const words = (s: string) => ` ${fold(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim()} `;

// The business's and its people's names: top-level nodes and @graph items only, so a review's author is not one.
function jsonLdNames(html: string): { business: string[]; people: string[] } {
  const business: string[] = [];
  const people: string[] = [];
  const typed = (n: any, re: RegExp) => strings(n?.['@type']).some(t => re.test(t));
  const names = (n: any) => strings(n?.name).map(decodeHtml);
  for (const m of html.matchAll(LD_JSON)) {
    let root: any;
    try { root = JSON.parse(m[1]); } catch { continue; }
    for (const n of [root].flat().flatMap((x: any) => [x, ...[x?.['@graph'] ?? []].flat()])) {
      if (typed(n, BUSINESS_TYPE)) {
        business.push(...names(n));
        for (const p of ['founder', 'employee', 'member'].flatMap(k => [n[k] ?? []].flat())) if (typed(p, /^Person$/)) people.push(...names(p));
      } else if (typed(n, /^Person$/)) people.push(...names(n));
    }
  }
  return { business, people };
}

/**
 * A name split at title separators: "Psiholog Cluj-Napoca · Bianca Iuga, psihoterapeut"; a hyphen only between spaces.
 * A later part of one word is a page's name, not the business's: "Bianca Iuga | Acasa" is not "Acasa".
 */
const partsOf = (name: string) => name.split(/\s*[·|–—]\s*|\s+-\s+|:\s+|,\s+/).map(s => s.trim()).filter((p, i) => p && (i === 0 || p.split(/\s+/).length >= 2));

/**
 * The business's names (geox.md 2.0.3, probe 3): the names it is found by in answers, and the one the report shows.
 * Found by its JSON-LD business name and people, each name also by its first part that is a name; only when the JSON-LD
 * names none, by the question writer's brand and the extra names. Also by its domain's label. A name whose words
 * are all words of the questions is a category and a city ("Psiholog Cluj-Napoca"), not a name: left out, as a part
 * without a capital ("psihoterapeut").
 * People the JSON-LD names always count. display: the short business name, then a person, then the brand.
 */
export function businessNames(site: Pick<SiteFacts, 'domain' | 'businessNames' | 'people'>, brand: string, questions: string[], extra: string[] = [], inQuestions = 1): { display: string; aliases: string[] } {
  // A question's word, or one that continues it by at most 3 letters (psiholog, psihologi, psihologul; cabinet,
  // cabinete; cluj, clujul); not one that only begins like it: Dentavis is not "dentar", Psihomed not "psiholog".
  // inQuestions: in how many of the questions it must be (the question writer's check asks 2 of the others).
  const asked = questions.map(q => words(q).trim().split(' ').filter(Boolean));
  const like = (g: string, w: string) => g === w || (Math.min(g.length, w.length) >= 4 && (w.startsWith(g) || g.startsWith(w)) && Math.abs(w.length - g.length) <= 3);
  const generic = (w: string) => asked.filter(q => q.some(g => like(g, w))).length >= inQuestions;
  // A name has a capitalized word that is not a category word: "Bianca Iuga", "Dentavis"; not "psihoterapeut".
  const proper = (n: string) => n.split(/[^\p{L}\p{N}]+/u).some(w => w.length >= 3 && /^[\p{Lu}\p{N}]/u.test(w) && !generic(words(w).trim()));
  // Of a name's parts only the first that is a name: "Cabinet Individual de Psihologie", the legal form of every
  // psychologist's practice, is not this one's ("Psihoterapeut Bianca Iuga - Cabinet Individual de Psihologie").
  const withParts = (list: string[]) => list.flatMap(n => [partsOf(n).find(proper), n]).filter((n): n is string => Boolean(n) && proper(n!));
  const people = site.people.filter(n => n.trim().length >= 3);
  const own = [...withParts(site.businessNames), ...people];
  const label = site.domain.split('.').sort((a, b) => b.length - a.length)[0] ?? '';
  const display = [...site.businessNames.flatMap(partsOf).filter(proper), ...people, ...partsOf(brand).filter(proper)][0] ?? (brand.trim() || site.domain);
  // The domain's label counts unless it is category words ("psiholog" for psiholog.ro).
  const labelCounts = label.length >= 3 && !words(label).trim().split(' ').every(generic);
  return { display, aliases: [...new Set([...(own.length ? own : withParts([brand, ...extra])), ...(labelCounts ? [label] : [])])] };
}

function jsonLdNodes(html: string): any[] {
  const nodes: any[] = [];
  const walk = (n: any, depth = 0) => {
    if (!n || typeof n !== 'object' || depth > 6) return;
    if (Array.isArray(n)) return n.forEach(x => walk(x, depth + 1));
    nodes.push(n);
    Object.values(n).forEach(v => walk(v, depth + 1));
  };
  for (const m of html.matchAll(LD_JSON)) {
    try { walk(JSON.parse(m[1])); } catch { /* a broken block adds nothing */ }
  }
  return nodes;
}

const visibleText = (html: string) => decodeHtml(html
  .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' '));

const strings = (v: unknown): string[] => (Array.isArray(v) ? v : [v]).filter((x): x is string => typeof x === 'string' && x.trim() !== '').map(x => x.trim());

function addressOf(a: any): string | null {
  if (typeof a === 'string') return a.trim() || null;
  if (!a || typeof a !== 'object') return null;
  const parts = [a.streetAddress, a.addressLocality, a.postalCode, a.addressRegion, a.addressCountry?.name ?? a.addressCountry]
    .filter((x: unknown) => typeof x === 'string' && x.trim());
  return parts.length ? parts.join(', ') : null;
}

function hoursOf(n: any): string[] {
  const out = strings(n.openingHours);
  for (const s of Array.isArray(n.openingHoursSpecification) ? n.openingHoursSpecification : n.openingHoursSpecification ? [n.openingHoursSpecification] : []) {
    const days = strings(s?.dayOfWeek).map(d => d.replace(/^https?:\/\/schema\.org\//, '')).join(', ');
    if (s?.opens && s?.closes) out.push(`${days || 'Days not given'}: ${s.opens}-${s.closes}`);
  }
  return out;
}

const titleOf = (html: string) => decodeHtml(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? '');
// One robots.txt per host and run: null when the host's robots.txt could not be read (a server error, a timeout).
const robotsCache = new Map<string, Promise<string | null>>();
const robotsOf = (origin: string, host: string) => {
  if (!robotsCache.has(origin)) {
    robotsCache.set(origin, fetchPublic(`${origin}/robots.txt`, host, { signal: AbortSignal.timeout(10_000), headers: { 'User-Agent': UA } })
      // RFC 9309: no robots.txt (4xx) allows everything; a server error disallows everything until it can be read.
      .then(async res => (res.status >= 500 ? null : res.ok && !/html/i.test(res.headers.get('content-type') ?? '') ? (await res.text()).slice(0, MAX_PAGE_CHARS) : ''))
      .catch(() => null));
  }
  return robotsCache.get(origin)!;
};

/**
 * The visible text of a page on any public site (a source an answer cited), with the addresses it links to, or
 * null when it cannot be read or its robots.txt does not let us. Same limits as the site's own pages: public
 * address, same-site redirects, 10 s, 500 KB.
 */
export async function readPage(url: string): Promise<string | null> {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  const robots = await robotsOf(u.origin, host);
  if (robots === null || !robotsAllows(robots, UA, u.pathname + u.search)) return null;
  const html = await getPage(url, host);
  if (html === null) return null;
  // A listing can name the business only by a link to its site.
  const hrefs = [...html.matchAll(/href\s*=\s*["']([^"']+)["']/gi)].map(m => m[1]).join(' ');
  return `${titleOf(html)} ${visibleText(html)} ${hrefs}`;
}

/**
 * Reads the homepage and up to 3 pages it links to on the same site (contact, about, services),
 * then keeps what a site states about itself: visible text, phones and emails from tel:/mailto:
 * links and JSON-LD, social profiles, address and hours from JSON-LD. Throws when the homepage
 * cannot be read.
 */
export async function readSiteFacts(domain: string): Promise<SiteFacts> {
  const home = `https://${domain}/`;
  const homeHtml = await getPage(home, domain);
  if (homeHtml === null) throw new Error(`Could not read https://${domain}/`);

  const links = [...homeHtml.matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#]+)["']/gi)].flatMap(m => {
    try {
      const u = new URL(decodeHtml(m[1]), home);
      return /^https?:$/.test(u.protocol) ? [u] : [];
    } catch {
      return [];
    }
  });
  const picked = PAGE_KINDS.flatMap(kind => {
    const hit = links.find(u => sameSite(u, domain) && u.pathname !== '/' && kind.test(fold(decodeURIComponent(u.pathname))));
    return hit ? [hit.origin + hit.pathname] : [];
  });
  const extra = [...new Set(picked)].slice(0, 3);
  const pages: Array<{ url: string; html: string }> = [{ url: home, html: homeHtml }];
  for (const url of extra) {
    const html = await getPage(url, domain);
    if (html !== null) pages.push({ url, html });
  }

  const phones = new Set<string>();
  const emails = new Set<string>();
  const sameAs = new Set<string>();
  const hours: string[] = [];
  const types = new Set<string>();
  const businessNames = new Set<string>();
  const people = new Set<string>();
  let address: string | null = null;
  let city: string | null = null;
  for (const { html } of pages) {
    for (const m of html.matchAll(/href\s*=\s*["']tel:([^"']+)["']/gi)) phones.add(decodeURIComponent(m[1]).replace(/\s+/g, ' ').trim());
    for (const m of html.matchAll(/href\s*=\s*["']mailto:([^"'?]+)/gi)) emails.add(decodeURIComponent(m[1]).trim().toLowerCase());
    for (const m of html.matchAll(/href\s*=\s*["'](https?:\/\/[^"']+)["']/gi)) if (SOCIAL.test(m[1])) sameAs.add(m[1]);
    const named = jsonLdNames(html);
    named.business.forEach(n => businessNames.add(n));
    named.people.forEach(n => people.add(n));
    for (const n of jsonLdNodes(html)) {
      for (const t of strings(n['@type'])) types.add(t);
      for (const t of strings(n.telephone)) phones.add(t);
      for (const e of strings(n.email)) emails.add(e.replace(/^mailto:/i, '').toLowerCase());
      for (const s of strings(n.sameAs)) if (/^https?:\/\//.test(s)) sameAs.add(s);
      address ??= addressOf(n.address);
      city ??= [n.address].flat().map((a: any) => (typeof a?.addressLocality === 'string' ? a.addressLocality.trim() : '')).find(Boolean) ?? null;
      if (!hours.length) hours.push(...hoursOf(n));
    }
  }
  const read = pages.map(p => ({ url: p.url, title: titleOf(p.html), text: visibleText(p.html).slice(0, MAX_PAGE_TEXT) }));
  const text = read.map(p => p.text).join('\n');
  const paths = new Set<string>();
  for (const { url, html } of pages) {
    for (const m of html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#]+)["']/gi)) {
      try {
        const u = new URL(decodeHtml(m[1]), url);
        if (sameSite(u, domain) && !/\.(png|jpe?g|webp|gif|svg|pdf|css|js|xml|ico|zip)$/i.test(u.pathname)) paths.add(u.pathname.toLowerCase());
      } catch { /* not a link */ }
    }
  }
  for (const m of text.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi)) {
    if (!/\.(png|jpe?g|webp|gif|svg)$/i.test(m[0])) emails.add(m[0].toLowerCase());
  }

  const description = homeHtml.match(/<meta\b[^>]*(?:name|property)\s*=\s*["'](?:og:)?description["'][^>]*>/i)?.[0].match(/content\s*=\s*(["'])(.*?)\1/is)?.[2] ?? '';
  return {
    domain,
    pages: read,
    title: titleOf(homeHtml),
    description: decodeHtml(description),
    text,
    phones: [...phones],
    emails: [...emails],
    sameAs: [...sameAs],
    address,
    city,
    hours,
    jsonLdTypes: [...types],
    businessNames: [...businessNames],
    people: [...people],
    lang: homeHtml.match(/<html\b[^>]*\blang\s*=\s*["']?([a-z]{2})/i)?.[1].toLowerCase() ?? '',
    links: [...paths].slice(0, 150),
  };
}

/**
 * One chat completion that must answer with a JSON object. Returns the parsed object and the cost
 * OpenRouter reports. Throws on HTTP errors and on answers that are not JSON.
 */
export async function askJson(apiKey: string, model: string, prompt: string, maxTokens: number): Promise<{ data: any; cost: number }> {
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: maxTokens,
      // JSON mode where the provider has it; other models get the instruction in the prompt.
      ...(model.startsWith('openai/') ? { response_format: { type: 'json_object' } } : {}),
      ...(model.startsWith('openai/gpt-5') ? { reasoning: { effort: 'low' } } : {}),
    }),
    signal: AbortSignal.timeout(120_000),
  });
  if (!res.ok) throw new Error(`${model} answered ${res.status}`);
  const body = await res.json();
  const text: string = body?.choices?.[0]?.message?.content ?? '';
  const json = text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1);
  try {
    return { data: JSON.parse(json), cost: Number(body?.usage?.cost) || 0 };
  } catch {
    throw new Error(`${model} did not answer with JSON`);
  }
}
