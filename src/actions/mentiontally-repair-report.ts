/**
 * MentionTally repair report, $9 (geox.md 2.0.3): the command the engine runs for a paid order.
 *
 *   node dist/actions/mentiontally-repair-report.js <domain> --brand "<brand>" --questions '<report_questions JSON>'
 *   node dist/actions/mentiontally-repair-report.js <domain> --project "<project>"
 *   add --beat to either for Beat Them ($19)
 *
 * The brand and the questions are the free check's: brand and report_questions of its AICW_MENTIONTALLY_RESULT line,
 * up to 6, each {"question", "service", "page"} (a plain string works too). The command creates a project on
 * the mentiontally_repair preset (3 engines, 1 run), runs the scan, analyzes the answers in code (mentiontally-repair.ts: no
 * model call after the answers and the scan's entity extraction) and renders the report. It prints one line:
 *
 *   AICW_MENTIONTALLY_REPAIR:{"project","report","cost_total","cost_run","missing"} (and "beat": true|false with --beat)
 *
 * --beat (Beat Them, geox.md 2.0.3): after the 6 questions, code fills in 2 comparison questions with the
 * competitor the answers named most ("<brand> or <competitor> for <service>?", "Alternatives to <competitor> in
 * <city>", in the site's language), asks them on the same project and adds the face-off to the report. On a
 * project that has them already, it only completes their answers.
 *
 * cost_run is what this call paid for answers; cost_total adds the answers an earlier call paid for. Entity
 * extraction runs inside the scan and is in neither.
 *
 * missing counts the answers the scan could not get (of questions x 3 engines); the report shows them as
 * "No answer". Rerun with --project before delivery to fetch them: the scan fetches only the answers it does not
 * have yet, into the project's date (any day), then the analysis and the report run again. A second call without
 * --project creates a new project ("<brand> repair_1") and pays for the whole scan again. When the command cannot
 * finish, it exits 1 with the reason on stderr; scan logs go to stderr too.
 */
import { spawnSync } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { AGGREGATED_DIR_NAME } from '../config/constants.js';
import { DATE_FOLDER_NAME_PATTERN_REGEX, GET_ANSWERS_DIR_FOR_QUESTION, OUTPUT_DIR, QUESTIONS_DIR } from '../config/paths.js';
import { getUserProjectConfigFile, getUserProjectQuestionsFile } from '../config/user-paths.js';
import { getLatestCompiledFile, loadDataJs, saveDataJs } from '../utils/project-utils.js';
import { businessNames, normalizeDomain, readPage, readSiteFacts } from '../utils/mentiontally-site.js';
import { analyzeRepair, loadRepairInput, QuestionMeta, rankRivals, REPAIR_ENGINES } from '../utils/mentiontally-repair.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.join(HERE, '..', '..', 'bin', 'aicw-ai-mentions.js');
const PRESET = 'mentiontally_repair';
const MAX_QUESTIONS = 6;

function fail(reason: string): never {
  console.error(reason);
  return process.exit(1) as never;
}

function parseArgs(argv: string[]): { domain: string; brand: string; questions: string; project: string; beat: boolean } {
  const out = { domain: '', brand: '', questions: '', project: '', beat: false };
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === '--beat') out.beat = true;
    else if (flag === '--brand') out.brand = argv[++i] ?? '';
    else if (flag === '--questions') out.questions = argv[++i] ?? '';
    else if (flag === '--project') out.project = argv[++i] ?? '';
    else if (!out.domain) out.domain = flag;
  }
  return out;
}

// One line each (project-new splits on newlines) and no long dashes: the report shows them.
const oneLine = (q: unknown) => String(q ?? '').replace(/\s*[—–]\s*/g, ', ').replace(/\s+/g, ' ').trim().slice(0, 300);

function parseQuestions(json: string): QuestionMeta[] {
  let list: unknown;
  try { list = JSON.parse(json); } catch { return fail('--questions is not JSON: give report_questions from the free check'); }
  const seen = new Set<string>();
  return (Array.isArray(list) ? list : []).flatMap((q: any) => {
    const question = oneLine(typeof q === 'string' ? q : q?.question);
    if (!question || seen.has(question.toLowerCase())) return [];
    seen.add(question.toLowerCase());
    return [{ question, service: oneLine(q?.service) || undefined, page: oneLine(q?.page) || undefined }];
  }).slice(0, MAX_QUESTIONS);
}

// Beat Them's 2 comparison questions in the site's language (its <html lang>), English for the others. The names are
// written as the report gives them; a model would inflect them.
type Compare = (brand: string, rival: string, service?: string, city?: string) => [string, string];
const COMPARE: Record<string, Compare> = {
  en: (b, r, s, c) => [`${b} or ${r}${s ? ` for ${s}` : ''}?`, `Alternatives to ${r}${c ? ` in ${c}` : ''}`],
  ro: (b, r, s, c) => [`${b} sau ${r}${s ? ` pentru ${s}` : ''}?`, `Alternative la ${r}${c ? ` în ${c}` : ''}`],
  de: (b, r, s, c) => [`${b} oder ${r}${s ? ` für ${s}` : ''}?`, `Alternativen zu ${r}${c ? ` in ${c}` : ''}`],
  fr: (b, r, s, c) => [`${b} ou ${r}${s ? ` pour ${s}` : ''} ?`, `Alternatives à ${r}${c ? ` à ${c}` : ''}`],
  es: (b, r, s, c) => [`¿${b} o ${r}${s ? ` para ${s}` : ''}?`, `Alternativas a ${r}${c ? ` en ${c}` : ''}`],
  it: (b, r, s, c) => [`${b} o ${r}${s ? ` per ${s}` : ''}?`, `Alternative a ${r}${c ? ` a ${c}` : ''}`],
  pt: (b, r, s, c) => [`${b} ou ${r}${s ? ` para ${s}` : ''}?`, `Alternativas a ${r}${c ? ` em ${c}` : ''}`],
  nl: (b, r, s, c) => [`${b} of ${r}${s ? ` voor ${s}` : ''}?`, `Alternatieven voor ${r}${c ? ` in ${c}` : ''}`],
};

/** The date a project's scan wrote its answers to: a later build completes it instead of starting a new day. */
async function answersDateOf(project: string): Promise<string> {
  const first = (await fs.readdir(QUESTIONS_DIR(project))).filter(d => d !== AGGREGATED_DIR_NAME).sort()[0];
  const dates = first ? (await fs.readdir(GET_ANSWERS_DIR_FOR_QUESTION(project, first)).catch(() => [])).filter(d => DATE_FOLDER_NAME_PATTERN_REGEX.test(d)) : [];
  return dates.sort().at(-1) ?? '';
}

function run(args: string[], what: string, env: NodeJS.ProcessEnv = process.env): void {
  const done = spawnSync(process.execPath, [CLI, ...args], { stdio: ['ignore', 2, 2], env });
  if (done.status !== 0) fail(what);
}

async function main(): Promise<void> {
  if (!process.env.OPENROUTER_API_KEY) fail('OPENROUTER_API_KEY is not set');
  const startedAt = Date.now();
  const args = parseArgs(process.argv.slice(2));
  const domain = normalizeDomain(args.domain);
  // Before the scan: a site that cannot be read stops the order before anything is paid.
  const site = await readSiteFacts(domain);

  let project = args.project;
  let answersDate = '';
  if (project) {
    const config = JSON.parse(await fs.readFile(getUserProjectConfigFile(project), 'utf8').catch(() => fail(`No project "${project}"`)));
    if (config.domain !== domain || config.ai_preset !== PRESET) fail(`Project "${project}" is not a ${PRESET} project for ${domain}`);
    answersDate = await answersDateOf(project);
  } else {
    const questions = parseQuestions(args.questions);
    if (!args.brand.trim() || !questions.length) fail('Give --brand and --questions (the free check\'s brand and report_questions), or --project');
    const brand = businessNames(site, oneLine(args.brand), questions.flatMap(q => [q.question, q.service ?? ''])).display;

    const created = spawnSync(process.execPath, [path.join(HERE, 'project-new.js'), `${brand} repair`, '--template-text', questions.map(q => q.question).join('\n')], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 2],
    });
    project = created.stdout?.match(/AICW_OUTPUT_STRING:(.+)/)?.[1]?.trim() || fail(`Could not create a project for ${domain}`);
    // The report and the score name the business by display_name and find it by domain, never by the folder name;
    // each question's service and page stay with the project for the analysis and for reruns.
    const configFile = getUserProjectConfigFile(project);
    const config = JSON.parse(await fs.readFile(configFile, 'utf8'));
    await fs.writeFile(configFile, JSON.stringify({ ...config, display_name: brand, ai_preset: PRESET, domain, mentiontally_questions: questions }, null, 2));
  }

  // The answers, entity extraction, enrich steps, score and on-site signals.
  const scan = (date: string) => run(['build', project], `The scan failed for ${domain}. Rerun with --project "${project}"${args.beat ? ' --beat' : ''} to fetch only the missing answers.`,
    date ? { ...process.env, AICW_ANSWERS_DATE: date } : process.env);
  const configFile = getUserProjectConfigFile(project);
  const config = JSON.parse(await fs.readFile(configFile, 'utf8'));
  const meta: QuestionMeta[] = Array.isArray(config.mentiontally_questions) ? config.mentiontally_questions : [];
  const addBeat = args.beat && !meta.some(q => q.kind === 'comparison');
  // Each scan extracts entities from every answer again: Beat Them on a scanned project scans once, after its 2 questions.
  if (!(addBeat && args.project)) scan(answersDate);

  // Beat Them: the 2 comparison questions, with the competitor the 6 questions' answers named most.
  if (addBeat) {
    const before = await analyzeRepair(await loadRepairInput(project, site), readPage);
    const rival = rankRivals(before)[0] ?? fail(`The answers for ${domain} named no competitor: Beat Them has no one to compare with`);
    // The service of the question that named it most often.
    const often = (id: string) => rival.questionIds.filter(x => x === id).length;
    const service = before.questions.filter(q => q.service && often(q.id) > 0).sort((a, b) => often(b.id) - often(a.id))[0]?.service;
    const brand = before.brand;
    const added = (COMPARE[site.lang] ?? COMPARE.en)(brand, rival.name, service, site.city ?? undefined).map(oneLine);
    const file = getUserProjectQuestionsFile(project);
    await fs.writeFile(file, `${(await fs.readFile(file, 'utf8')).trimEnd()}\n${added.join('\n')}\n`);
    await fs.writeFile(configFile, JSON.stringify({ ...config, mentiontally_questions: [...meta, ...added.map(question => ({ question, kind: 'comparison', competitor: rival.name, ...(service ? { service } : {}) }))] }, null, 2));
    scan(await answersDateOf(project));
  }

  const input = await loadRepairInput(project, site);
  const repair = await analyzeRepair(input, readPage);

  const file = await getLatestCompiledFile(project, AGGREGATED_DIR_NAME, input.date) || fail(`No compiled data for ${project}`);
  const { data, dataKey } = await loadDataJs(file);
  data.repair = repair;
  await saveDataJs(file, dataKey, data);
  run(['rebuild-report-only', project], `The report could not be rendered for ${project}`);
  // The site draws /r/<id>/ from this file (site/src/pages/r/[id]/index.astro); index.html stays for older links.
  // What OpenRouter charged per answer is ours, not the buyer's: it stays out.
  const forSite = { ...repair, answers: repair.answers.map(({ cost: _cost, created: _created, ...a }) => a) };
  await fs.writeFile(path.join(OUTPUT_DIR(project), 'report.json'), JSON.stringify(forSite));

  // Answers cost what their answer.json says; the ones this call fetched were created after it started.
  const answersCost = (list: typeof input.answers) => list.reduce((sum, a) => sum + (a.cost ?? 0), 0);
  const usd = (n: number) => Number(n.toFixed(4));
  console.log(`AICW_MENTIONTALLY_REPAIR:${JSON.stringify({
    project,
    report: path.join(OUTPUT_DIR(project), 'index.html'),
    cost_total: usd(answersCost(input.answers)),
    cost_run: usd(answersCost(input.answers.filter(a => (a.created ?? 0) * 1000 >= startedAt - 60_000))),
    missing: input.questions.length * REPAIR_ENGINES.length - input.answers.length,
    ...(args.beat ? { beat: Boolean(repair.beat) } : {}),
  })}`);
}

main().catch(error => fail(error?.message ?? String(error)));
