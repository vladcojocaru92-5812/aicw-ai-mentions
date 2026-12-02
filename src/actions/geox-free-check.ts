/**
 * GEOX free check (geox.md 2.0.1): the one command the engine container runs per check.
 *
 *   node dist/actions/geox-free-check.js <domain>
 *
 * Reads the site's title and description, has GPT-5.4 Nano (no web search) name the brand and
 * write two buyer questions, scans them with the geox_free preset and prints one line on stdout:
 *
 *   AICW_GEOX_RESULT:{"domain","brand","questions","overall","perEngine","breakdown","technical"}
 *
 * perEngine is keyed by the names the score page shows. Scan logs go to stderr. When the check
 * cannot run, it exits 1 with the reason on stderr.
 */
import { spawnSync } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { AGGREGATED_DIR_NAME } from '../config/constants.js';
import { getUserProjectConfigFile } from '../config/user-paths.js';
import { getLatestCompiledFile, getTargetDateFromProjectOrEnvironment, loadDataJs } from '../utils/project-utils.js';
import { technicalSummary } from '../utils/geo-signals.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PRESET = 'geox_free';
// Keep in step with the geox_free preset.
const ENGINE_NAMES: Record<string, string> = {
  or_openai_gpt_5_4_nano: 'GPT-5.4 Nano',
  or_perplexity_sonar_with_search: 'Perplexity Sonar',
};

function fail(reason: string): never {
  console.error(reason);
  return process.exit(1) as never;
}

// "https://www.Acme.com/about" -> "acme.com". IPs and localhost are refused, so a check only reads public sites.
// ponytail: a public name that resolves to a private address still passes; resolve and check the IP if the container can reach internal hosts.
function normalizeDomain(input: string): string {
  const host = input.toLowerCase().trim().replace(/^https?:\/\//, '').replace(/^www\./, '').split(/[/?#:]/)[0];
  if (!/^([a-z0-9-]+\.)+([a-z]{2,}|xn--[a-z0-9-]+)$/.test(host) || host.endsWith('.localhost')) fail(`Not a website domain: ${input}`);
  return host;
}

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
const decode = (s: string) => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&([a-z]+);/gi, (m, e) => ENTITIES[e.toLowerCase()] ?? m)
  .replace(/\s+/g, ' ')
  .trim();

async function readSite(domain: string): Promise<{ title: string; description: string }> {
  let html: string;
  try {
    const res = await fetch(`https://${domain}/`, {
      redirect: 'follow',
      signal: AbortSignal.timeout(10_000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; GEOX visibility check)' },
    });
    if (!res.ok) fail(`${domain} answered ${res.status}`);
    html = (await res.text()).slice(0, 500_000);
  } catch (error) {
    fail(`Could not read ${domain}: ${(error as Error).message}`);
  }
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  const meta = (name: string) => {
    const tag = metas.find(m => new RegExp(`(name|property)=(["'])${name}\\2`, 'i').test(m));
    return decode(tag?.match(/content=(["'])(.*?)\1/is)?.[2] ?? '');
  };
  return {
    title: decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? ''),
    description: meta('description') || meta('og:description'),
  };
}

async function writeQuestions(apiKey: string, domain: string, site: { title: string; description: string }) {
  const prompt = `A website (${domain}) has this title and description.
Title: ${site.title}
Description: ${site.description}

Answer with JSON only: {"brand": "...", "questions": ["...", "..."]}
- brand: the business, or the person behind it, as the website names itself.
- questions: 2 questions a potential customer would type into an AI assistant (ChatGPT, Perplexity) when looking for this kind of business or service, before they know this business exists. Do not name the business or its people; write in the website's language; include the city or region if the business is local; ask for concrete recommendations with names and links; no long dashes.`;

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'openai/gpt-5.4-nano',
      messages: [{ role: 'user', content: prompt }],
      reasoning: { effort: 'low' },
      max_tokens: 600,
      response_format: { type: 'json_object' },
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) fail(`Question writer answered ${res.status}`);
  const text: string = (await res.json())?.choices?.[0]?.message?.content ?? '';

  let parsed: any;
  try {
    parsed = JSON.parse(text.replace(/^\s*```(json)?|```\s*$/g, ''));
  } catch {
    fail('Question writer did not answer with JSON');
  }
  const brand = typeof parsed?.brand === 'string' ? parsed.brand.trim() : '';
  // One line each (the template splits on newlines), and no long dashes: the score page shows them.
  const questions = (Array.isArray(parsed?.questions) ? parsed.questions : [])
    .filter((q: unknown): q is string => typeof q === 'string')
    .map((q: string) => q.replace(/\s*[—–]\s*/g, ', ').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, 2);
  if (!brand || questions.length < 2) fail('Question writer did not return a brand and 2 questions');
  return { brand, questions };
}

async function main(): Promise<void> {
  const apiKey = process.env.OPENROUTER_API_KEY || fail('OPENROUTER_API_KEY is not set');
  const domain = normalizeDomain(process.argv[2] ?? '');
  const site = await readSite(domain);
  if (!site.title && !site.description) fail(`${domain} has no title or description to read`);
  const { brand, questions } = await writeQuestions(apiKey, domain, site);

  const created = spawnSync(process.execPath, [path.join(HERE, 'project-new.js'), brand, '--template-text', questions.join('\n')], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 2],
  });
  const project = created.stdout?.match(/AICW_OUTPUT_STRING:(.+)/)?.[1]?.trim() || fail(`Could not create a project for ${domain}`);

  // The score finds the brand by its exact name and by its domain (src/utils/visibility-score.ts).
  const configFile = getUserProjectConfigFile(project);
  const config = JSON.parse(await fs.readFile(configFile, 'utf8'));
  await fs.writeFile(configFile, JSON.stringify({ ...config, display_name: brand, ai_preset: PRESET, domain }, null, 2));

  const built = spawnSync(process.execPath, [path.join(HERE, '..', '..', 'bin', 'aicw-ai-mentions.js'), 'build', project], { stdio: ['ignore', 2, 2] });
  if (built.status !== 0) fail(`The scan failed for ${domain}`);

  const file = await getLatestCompiledFile(project, AGGREGATED_DIR_NAME, await getTargetDateFromProjectOrEnvironment(project));
  const data = file ? (await loadDataJs(file)).data : null;
  const score = data?.score;
  if (!score) fail(`The scan gave no score for ${domain}`);

  const perEngine = Object.fromEntries(Object.entries(score.perEngine).map(([id, value]) => [ENGINE_NAMES[id] ?? id, value]));
  // AI bots, llms.txt, sitemap and homepage schema from fetch-geo-signals (no model call): the free page shows them.
  const technical = technicalSummary(data?.geoSignals);
  console.log(`AICW_GEOX_RESULT:${JSON.stringify({ domain, brand, questions, overall: score.overall, perEngine, breakdown: score.breakdown, technical })}`);
}

main().catch(error => fail(error?.message ?? String(error)));
