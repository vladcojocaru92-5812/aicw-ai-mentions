/**
 * The $9 repair report, v2 (geox.md 2.0.2), rendered from `repair` in the aggregated compiled data
 * (src/utils/geox-repair.ts). Everything that comes from a site, an answer or a model is escaped.
 * Counts are "X of Y", never percentages or list positions: 2 runs per engine do not make a rate.
 */
import { esc } from './report-score.js';
import { GROUPS, Group, RepairData, ScoredAnswer, Status } from './geox-repair.js';

const STATUS_LABEL: Record<Status, string> = { recommended: 'Recommended', mentioned: 'Mentioned', absent: 'Absent' };
const STATUS_CLASS: Record<Status, string> = {
  recommended: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200',
  mentioned: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200',
  absent: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
};
const GROUP_TEXT: Record<Group, string> = {
  site: 'What lets the assistants read and understand your website.',
  pages: 'Pages and text on your website that answer the questions you lost.',
  elsewhere: 'Directories, review sites and lists the assistants cited instead of you.',
  corrections: 'Facts about you the answers got wrong or could not find on your site.',
};
const IMPACT_CLASS: Record<string, string> = {
  'Very high': 'bg-indigo-600 text-white', High: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200',
  Medium: 'bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200', Low: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  'Very low': 'bg-gray-50 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const pill = (text: string, cls: string) => `<span class="inline-block whitespace-nowrap px-2 py-0.5 text-xs font-semibold rounded-full ${cls}">${esc(text)}</span>`;
const section = (id: string, icon: string, title: string, body: string) => `
        <section id="${id}" class="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
            <div class="section-header"><i class="fas ${icon} text-xl"></i><h2>${esc(title)}</h2></div>${body}
        </section>`;
const muted = (text: string) => `<p class="text-sm text-gray-600 dark:text-gray-400">${text}</p>`;
const link = (url: string, text = url) => (/^https?:\/\//i.test(url)
  ? `<a href="${esc(url)}" target="_blank" rel="noopener nofollow" class="text-indigo-600 dark:text-indigo-400 underline break-all">${esc(text)}</a>`
  : esc(text));

// A page of the business's own site by its path: "/servicii/burnout/".
const pageLink = (url: string) => link(url, (() => { try { return new URL(url).pathname; } catch { return url; } })());

// The report template gives every table a search box and unbroken lines; these tables opt out
// (data-search-installed is the template's own "already done" flag) and wrap their cells.
// Answers are markdown from the engines: escaped first, then only http(s) links and bold come back.
function answerHtml(text: string): string {
  return esc(text)
    .replace(/\[\[(\d+)\]\]\((https?:\/\/[^\s)]+)\)/g, (_, n, url) => `<a href="${url}" target="_blank" rel="noopener nofollow" class="text-indigo-600 dark:text-indigo-400">[${n}]</a>`)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, label, url) => `<a href="${url}" target="_blank" rel="noopener nofollow" class="text-indigo-600 dark:text-indigo-400 underline">${label}</a>`)
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/^#{1,6}\s*(.+)$/gm, '<strong>$1</strong>');
}

export function generateRepairHtml(repair: RepairData): string {
  const engines = repair.engines;
  const engineName = (id?: string) => engines.find(e => e.id === id)?.name ?? String(id ?? '');
  const qIndex = (id?: string) => repair.questions.findIndex(q => q.id === id);
  const anchor = (qid?: string, engineId?: string, run?: number) => `answer-${qIndex(qid) + 1}-${engines.findIndex(e => e.id === engineId) + 1}-${run}`;
  const find = (qid: string, engineId: string, run: number) => repair.answers.find(a => a.questionId === qid && a.engineId === engineId && a.run === run);
  const plain = repair.questions.filter(q => !q.branded);
  const branded = repair.questions.filter(q => q.branded);
  const expected = repair.questions.length * engines.length * repair.runs;
  const onPlain = repair.answers.filter(a => plain.some(q => q.id === a.questionId));
  const count = (list: ScoredAnswer[], s: Status) => list.filter(a => a.status === s).length;
  const lost = repair.findings.filter(f => f.kind === 'lost-question');

  // ---- the sample and the headline ----
  const summary = section('repair-summary', 'fa-clipboard-check', 'Your AI visibility repair report', `
            <p class="text-gray-800 dark:text-gray-200">We asked ${plural(engines.length, 'AI assistant')} ${plural(repair.questions.length, 'question')}, each one ${repair.runs} times: ${expected} answers, collected on ${esc(repair.scanDate)} for <strong>${esc(repair.brand)}</strong> (${esc(repair.domain)}).${repair.answers.length < expected ? ` ${repair.answers.length} of ${expected} answers came back; the others are marked "No answer".` : ''}</p>
            <p class="mt-3 text-gray-800 dark:text-gray-200">On the ${plural(plain.length, 'question')} that do not name you, you were <strong>recommended in ${count(onPlain, 'recommended')} of ${onPlain.length} answers</strong>, mentioned without a recommendation in ${count(onPlain, 'mentioned')} and absent from ${count(onPlain, 'absent')}. ${lost.length ? `You lost ${lost.length} of ${plain.length}: the actions below start there.` : 'You did not lose any of them.'}</p>
            ${muted(`Engines: ${engines.map(e => esc(e.name)).join(', ')}. Every answer is in full at the end of this report, dated and labelled "From web search" or "From the model's memory".`)}`);

  // ---- results: question x engine, counted over runs ----
  const cell = (qid: string, engineId: string) => {
    const runs = Array.from({ length: repair.runs }, (_, i) => find(qid, engineId, i + 1)).filter((a): a is ScoredAnswer => Boolean(a));
    if (!runs.length) return `<span class="text-xs text-gray-500">No answer</span>`;
    const parts = (['recommended', 'mentioned', 'absent'] as Status[])
      .filter(s => count(runs, s) > 0)
      .map(s => `<div>${pill(`${STATUS_LABEL[s]} ${count(runs, s)} of ${runs.length}`, STATUS_CLASS[s])}</div>`);
    const missing = repair.runs - runs.length;
    return parts.join('') + (missing ? `<div class="text-xs text-gray-500 mt-1">${plural(missing, 'run')} without an answer</div>` : '');
  };
  const rows = (list: typeof repair.questions) => list.map(q => `
                    <tr class="border-t border-gray-200 dark:border-gray-700 align-top">
                        <th scope="row" class="py-3 pr-4 text-left font-normal text-gray-800 dark:text-gray-200"><span class="text-gray-500 mr-1">${qIndex(q.id) + 1}.</span>${esc(q.text)}</th>
                        ${engines.map(e => `<td class="py-3 px-2 space-y-1">${cell(q.id, e.id)}</td>`).join('')}
                    </tr>`).join('');
  const results = section('repair-results', 'fa-table-cells', 'Where you were recommended', `
            ${muted(`Recommended: the answer suggests you as an option. Mentioned: it names you or links to your site without suggesting you. Absent: it does not name you. Each assistant answered each question ${repair.runs} times, and the same question can get a different answer on another run, so read the counts as "in how many runs", not as a rate.`)}
            <div class="mt-4 overflow-x-auto">
                <table class="w-full text-sm [&_th]:whitespace-normal [&_td]:whitespace-normal" data-search-installed="true">
                    <thead><tr class="text-left text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">
                        <th class="pb-2 pr-4">Question</th>${engines.map(e => `<th class="pb-2 px-2">${esc(e.name)}</th>`).join('')}
                    </tr></thead>
                    <tbody>${rows(plain)}${branded.length ? `
                    <tr><td colspan="${engines.length + 1}" class="pt-5 pb-1 text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">Questions with your name: they do not test recommendations, they show what the assistants say about you</td></tr>${rows(branded)}` : ''}
                    </tbody>
                </table>
            </div>`);

  // ---- actions, each with the evidence it answers to ----
  const evidenceHtml = (f: RepairData['findings'][number], evidence: RepairData['findings'][number]['evidence']) => {
    const items = evidence.map(e => {
      const where = e.engineId ? `<a href="#${anchor(e.questionId, e.engineId, e.run)}" class="text-indigo-600 dark:text-indigo-400">${esc(engineName(e.engineId))}, run ${e.run}, question ${qIndex(e.questionId) + 1}</a>` : '';
      return `<li class="mt-1">${[
        where,
        e.competitor ? `named instead: <strong>${esc(e.competitor)}</strong>` : '',
        e.quote ? `<q class="italic">${esc(e.quote)}</q>` : '',
        e.url ? link(e.url) : '',
      ].filter(Boolean).join(' · ')}</li>`;
    }).join('');
    return `<div class="mt-2 rounded-md bg-gray-50 dark:bg-gray-900 p-3 text-sm">
                        <div class="text-gray-800 dark:text-gray-200">${esc(f.text)}</div>
                        <ul class="mt-1 text-gray-600 dark:text-gray-400">${items}</ul>
                    </div>`;
  };
  // At most 3 pieces of evidence per action, taken in turn from each of its findings, so an action tied to
  // every lost question does not repeat every rival under it.
  // Each action starts from another of its findings, so two actions on the same questions do not show the same blocks.
  const whyHtml = (ids: string[], index: number) => {
    const tied = ids.map(id => repair.findings.find(x => x.id === id)).filter((f): f is RepairData['findings'][number] => Boolean(f));
    const findings = [...tied.slice(index % (tied.length || 1)), ...tied.slice(0, index % (tied.length || 1))];
    const picked = new Map<RepairData['findings'][number], RepairData['findings'][number]['evidence']>();
    for (let i = 0, n = 0; n < 3 && findings.some(f => f.evidence[i]); i++) {
      for (const f of findings) if (n < 3 && f.evidence[i]) { picked.set(f, [...(picked.get(f) ?? []), f.evidence[i]]); n++; }
    }
    return [...picked].map(([f, evidence]) => evidenceHtml(f, evidence)).join('');
  };
  const groups = (Object.keys(GROUPS) as Group[]).map(g => {
    const list = repair.actions.filter(a => a.group === g);
    if (!list.length) return '';
    return `
            <h3 class="mt-6 font-semibold text-gray-900 dark:text-white">${esc(GROUPS[g])}</h3>
            ${muted(esc(GROUP_TEXT[g]))}
            ${list.map(a => `
            <article class="mt-4 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <div class="flex flex-wrap items-center gap-2">
                    <h4 class="font-semibold text-gray-900 dark:text-white">${esc(a.title)}</h4>
                    ${pill(`Impact: ${a.impact}`, IMPACT_CLASS[a.impact] ?? IMPACT_CLASS.Medium)}
                </div>
                <ol class="mt-2 list-decimal pl-5 text-sm text-gray-800 dark:text-gray-200 space-y-1">${a.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
                <div class="mt-3 text-xs uppercase tracking-wide text-gray-500">Why: what the answers showed</div>
                ${whyHtml(a.findingIds, repair.actions.indexOf(a))}
            </article>`).join('')}`;
  }).join('');
  const actions = section('repair-actions', 'fa-list-check', 'What to do', repair.actions.length
    ? `${muted('Ordered by impact, from the most useful. Impact compares these actions with each other; it is not a forecast. Every action is tied to what the answers showed, listed under it with a link to the full answer.')}${groups}`
    : muted('No question was lost: on each question that does not name you, you were recommended in at least half of the answers, and no other check found anything to fix. Re-check in 30 to 60 days.'));

  // ---- what the answers say about the business, against the site ----
  const verdict = (c: RepairData['claims'][number]) => c.verdict === 'confirmed'
    ? `${pill('On your site', STATUS_CLASS.recommended)}${c.page ? ` <span class="text-xs whitespace-normal">${pageLink(c.page)}</span>` : ''}`
    : c.verdict === 'wrong'
      ? `${pill('Wrong', 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200')} <span class="text-xs text-gray-600 dark:text-gray-400">your site says ${esc(c.site ?? '')}</span>`
      : pill('Not on your site', STATUS_CLASS.mentioned);
  const order = { wrong: 0, unconfirmed: 1, confirmed: 2 } as const;
  const claims = [...repair.claims].sort((a, b) => order[a.verdict] - order[b.verdict]);
  const accuracy = section('repair-accuracy', 'fa-magnifying-glass', 'What the assistants say about you', claims.length ? `
            ${muted(`Facts the answers gave about you (services, city, address, contact, hours), checked against ${repair.pagesRead.length} page${repair.pagesRead.length === 1 ? '' : 's'} of ${esc(repair.domain)}: ${repair.pagesRead.map(pageLink).join(', ')}. Wrong ones and ones your site does not show come first.`)}
            <div class="mt-4 overflow-x-auto">
                <table class="w-full text-sm [&_th]:whitespace-normal [&_td]:whitespace-normal" data-search-installed="true">
                    <thead><tr class="text-left text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400"><th class="pb-2 pr-3">About</th><th class="pb-2 pr-3">What the answers say</th><th class="pb-2 pr-3">Where</th><th class="pb-2">Against your site</th></tr></thead>
                    <tbody>${claims.map(c => `
                        <tr class="border-t border-gray-200 dark:border-gray-700 align-top">
                            <td class="py-2 pr-3 text-gray-600 dark:text-gray-400">${esc(c.topic)}</td>
                            <td class="py-2 pr-3 text-gray-900 dark:text-white">${esc(c.said)}</td>
                            <td class="py-2 pr-3 text-xs">${c.where.map(w => `<a href="#${anchor(w.questionId, w.engineId, w.run)}" class="text-indigo-600 dark:text-indigo-400">${esc(engineName(w.engineId))}, run ${w.run}, question ${qIndex(w.questionId) + 1}</a>`).join('<br>')}</td>
                            <td class="py-2">${verdict(c)}</td>
                        </tr>`).join('')}
                    </tbody>
                </table>
            </div>` : muted('The answers that named you gave no facts about you that we could check (services, city, address, contact, hours).'));

  // ---- ready files ----
  const fileBlocks = repair.files.map(f => `
            <details class="geox-block mt-4 rounded-lg border border-gray-200 dark:border-gray-700" open>
                <summary class="cursor-pointer px-4 py-3 font-semibold text-gray-900 dark:text-white">${esc(f.title)} <span class="font-normal text-gray-500">(${esc(f.filename)})</span></summary>
                <div class="px-4 pb-4">
                    ${muted(esc(f.note))}
                    <button type="button" onclick="geoxCopyBlock(this)" class="my-2 px-3 py-1.5 text-xs font-semibold rounded-md border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 bg-white dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-950">Copy</button>
                    <pre class="overflow-x-auto text-xs leading-relaxed p-3 rounded-md bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 whitespace-pre-wrap">${esc(f.content)}</pre>
                </div>
            </details>`).join('');
  const hasOrg = repair.files.some(f => f.id === 'organization');
  const files = section('repair-files', 'fa-file-code', 'Ready files', `
            ${muted('Made from what your site already says. Anything we could not read on your site is marked TODO: fill it in or delete it, never guess.')}
            ${!hasOrg && repair.siteTypes.length ? muted(`Your homepage already describes you in structured data (${esc(repair.siteTypes.join(', '))}), so no business JSON-LD is included.`) : ''}
            ${fileBlocks || muted('No file was needed.')}`);

  // ---- every answer, in full ----
  const answersHtml = repair.questions.map((q, i) => `
            <details class="mt-3 rounded-lg border border-gray-200 dark:border-gray-700">
                <summary class="cursor-pointer px-4 py-3 font-medium text-gray-900 dark:text-white">${i + 1}. ${esc(q.text)}</summary>
                <div class="px-4 pb-4">${engines.map(e => Array.from({ length: repair.runs }, (_, r) => {
                  const a = find(q.id, e.id, r + 1);
                  const head = `<span class="font-semibold">${esc(e.name)}</span>, run ${r + 1}`;
                  if (!a) return `<div id="${anchor(q.id, e.id, r + 1)}" class="mt-4 text-sm text-gray-500">${head}: No answer (the engine did not answer this run).</div>`;
                  return `
                    <div id="${anchor(q.id, e.id, r + 1)}" class="mt-4 border-t border-gray-100 dark:border-gray-700 pt-3">
                        <div class="flex flex-wrap items-center gap-2 text-sm text-gray-800 dark:text-gray-200"><span>${head} · ${esc(a.date)} · ${a.source === 'web' ? 'From web search' : "From the model's memory"}</span> ${pill(STATUS_LABEL[a.status], STATUS_CLASS[a.status])}</div>
                        <div class="mt-2 text-sm leading-relaxed text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">${answerHtml(a.text)}</div>${a.citations.length ? `
                        <div class="mt-2 text-xs text-gray-600 dark:text-gray-400">Sources cited: ${a.citations.map(u => link(u)).join(' ')}</div>` : ''}
                    </div>`;
                }).join('')).join('')}
                </div>
            </details>`).join('');
  const answers = section('repair-answers', 'fa-comments', 'Every answer, in full', `
            ${muted('The raw answers behind every count above, with the date, the engine, the run and where the answer came from. Answers were collected through the providers\' APIs, which can differ from what a signed-in user sees in the app.')}
            ${answersHtml}`);

  // ---- check again ----
  const recheck = section('repair-recheck', 'fa-rotate', 'Check again in 30 to 60 days', `
            <p class="text-gray-800 dark:text-gray-200">After your changes, ask the same ${plural(repair.questions.length, 'question')} on the same ${plural(engines.length, 'assistant')} and compare with this report (scan of ${esc(repair.scanDate)}). Answers that come from web search can change within days; what a model knows without search changes only when it is retrained.</p>
            <ol class="mt-3 list-decimal pl-5 text-sm text-gray-800 dark:text-gray-200 space-y-1">${repair.questions.map(q => `<li>${esc(q.text)}</li>`).join('')}</ol>`);

  return `${summary}${results}${actions}${accuracy}${files}${recheck}${answers}
        <script>
        window.geoxCopyBlock = window.geoxCopyBlock || function (btn) {
            var block = btn.closest('.geox-block');
            var pre = block && block.querySelector('pre');
            if (!pre) return;
            var text = pre.innerText;
            var label = btn.textContent;
            var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = label; }, 1500); };
            var fallback = function () {
                var ta = document.createElement('textarea');
                ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
                document.body.appendChild(ta); ta.select();
                try { document.execCommand('copy'); done(); } catch (e) { /* clipboard unavailable */ }
                document.body.removeChild(ta);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, fallback); } else { fallback(); }
        };
        // A link to an answer opens the question it sits in.
        addEventListener('click', function (e) {
            var a = e.target.closest && e.target.closest('a[href^="#answer-"]');
            var target = a && document.getElementById(a.getAttribute('href').slice(1));
            var details = target && target.closest('details');
            if (details) details.open = true;
        });
        </script>`;
}
