import { lookup } from 'dns/promises';

/**
 * Shared by the GEOX commands (geox-free-check, geox-repair-report): the domain guard, the site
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
  hours: string[];
  jsonLdTypes: string[];
  /** The homepage's language from <html lang>, "ro" for "ro-RO"; "" when it does not say. */
  lang: string;
  /** Same-site page paths the pages read link to ("/servicii/anxietate/"), first 150. */
  links: string[];
}

const UA = 'Mozilla/5.0 (compatible; GEOX visibility check)';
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

function jsonLdNodes(html: string): any[] {
  const nodes: any[] = [];
  const walk = (n: any, depth = 0) => {
    if (!n || typeof n !== 'object' || depth > 6) return;
    if (Array.isArray(n)) return n.forEach(x => walk(x, depth + 1));
    nodes.push(n);
    Object.values(n).forEach(v => walk(v, depth + 1));
  };
  for (const m of html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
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
const pathKey = (url: URL) => url.pathname.toLowerCase().replace(/\/?$/, '/');

/**
 * The same facts with more of the site's pages read: up to `max` of `urls` (same site, not read yet), in
 * the order given. The repair report checks claims against them.
 */
export async function readMorePages(site: SiteFacts, urls: string[], max = 12): Promise<SiteFacts> {
  const seen = new Set(site.pages.map(p => pathKey(new URL(p.url))));
  const pages = [...site.pages];
  let tries = 0;
  for (const raw of urls) {
    if (pages.length - site.pages.length >= max || tries >= max * 2) break;
    let u: URL;
    try { u = new URL(raw, `https://${site.domain}/`); } catch { continue; }
    if (!sameSite(u, site.domain) || seen.has(pathKey(u))) continue;
    seen.add(pathKey(u));
    tries++;
    const html = await getPage(u.origin + u.pathname, site.domain);
    if (html !== null) pages.push({ url: u.origin + u.pathname, title: titleOf(html), text: visibleText(html).slice(0, MAX_PAGE_TEXT) });
  }
  return { ...site, pages, text: pages.map(p => p.text).join('\n') };
}

/** The pages' text for a prompt, each under its URL, capped in total. */
export const pagesText = (site: SiteFacts, max: number): string =>
  site.pages.map(p => `[${p.url}]\n${p.text}`).join('\n\n').slice(0, max);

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
  let address: string | null = null;
  for (const { html } of pages) {
    for (const m of html.matchAll(/href\s*=\s*["']tel:([^"']+)["']/gi)) phones.add(decodeURIComponent(m[1]).replace(/\s+/g, ' ').trim());
    for (const m of html.matchAll(/href\s*=\s*["']mailto:([^"'?]+)/gi)) emails.add(decodeURIComponent(m[1]).trim().toLowerCase());
    for (const m of html.matchAll(/href\s*=\s*["'](https?:\/\/[^"']+)["']/gi)) if (SOCIAL.test(m[1])) sameAs.add(m[1]);
    for (const n of jsonLdNodes(html)) {
      for (const t of strings(n['@type'])) types.add(t);
      for (const t of strings(n.telephone)) phones.add(t);
      for (const e of strings(n.email)) emails.add(e.replace(/^mailto:/i, '').toLowerCase());
      for (const s of strings(n.sameAs)) if (/^https?:\/\//.test(s)) sameAs.add(s);
      address ??= addressOf(n.address);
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
    hours,
    jsonLdTypes: [...types],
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
