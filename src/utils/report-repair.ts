/**
 * The $9 repair report (geox.md 2.0.3), rendered from `repair` in the aggregated compiled data
 * (src/utils/mentiontally-repair.ts). Everything that comes from a site or an answer is escaped. Counts are
 * "X of Y": no percentages, no list positions, no share of voice.
 */
import { esc } from './report-score.js';
import { GROUPS, Group, RepairData } from './mentiontally-repair.js';

const GREEN = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200';
const AMBER = 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200';
const GRAY = 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200';
const RED = 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
const GROUP_TEXT: Record<Group, string> = {
  site: 'What lets the assistants read and understand your website.',
  pages: 'Pages and text on your website for the questions you lost.',
  elsewhere: 'Directories, review sites and lists the assistants cited instead of you.',
  corrections: 'Contact details the answers got wrong.',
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
// "la-psiholog.ro/dr-psiholog-alina-ciupei": a cited page without the scheme, cut at 60 characters.
const shortUrl = (url: string) => { const u = url.replace(/^https?:\/\/(www\.)?/i, ''); return u.length > 60 ? `${u.slice(0, 57)}...` : u; };
// The report template gives every table a search box and unbroken lines; these tables opt out
// (data-search-installed is the template's own "already done" flag) and wrap their cells.
const table = (head: string[], rows: string) => `
            <div class="mt-4 overflow-x-auto">
                <table class="w-full text-sm [&_th]:whitespace-normal [&_td]:whitespace-normal" data-search-installed="true">
                    <thead><tr class="text-left text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">${head.map(h => `<th class="pb-2 pr-3">${esc(h)}</th>`).join('')}</tr></thead>
                    <tbody>${rows}
                    </tbody>
                </table>
            </div>`;
const tr = (cells: string[]) => `
                        <tr class="border-t border-gray-200 dark:border-gray-700 align-top">${cells.map(c => `<td class="py-2 pr-3">${c}</td>`).join('')}</tr>`;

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
  const anchor = (qid?: string, engineId?: string) => `answer-${qIndex(qid) + 1}-${engines.findIndex(e => e.id === engineId) + 1}`;
  const answerLink = (qid?: string, engineId?: string) => `<a href="#${anchor(qid, engineId)}" class="text-indigo-600 dark:text-indigo-400">${esc(engineName(engineId))}, question ${qIndex(qid) + 1}</a>`;
  const find = (qid: string, engineId: string) => repair.answers.find(a => a.questionId === qid && a.engineId === engineId);
  // The buyer questions; Beat Them's comparison questions name you, so they count only in the face-off.
  const buyer = repair.questions.filter(q => q.kind !== 'comparison');
  const onBuyer = repair.answers.filter(a => buyer.some(q => q.id === a.questionId));
  const expected = buyer.length * engines.length;
  const named = onBuyer.filter(a => a.named).length;
  const cited = onBuyer.filter(a => a.siteCited).length;
  const lost = repair.actions.filter(a => a.group === 'pages').length;

  // ---- the sample and the headline ----
  const summary = section('repair-summary', 'fa-clipboard-check', 'Your AI visibility repair report', `
            <p class="text-gray-800 dark:text-gray-200">We asked ${plural(engines.length, 'AI assistant')} ${plural(buyer.length, 'question')} a buyer would ask before knowing you: ${expected} answers, collected on ${esc(repair.scanDate)} for <strong>${esc(repair.brand)}</strong> (${esc(repair.domain)}).${onBuyer.length < expected ? ` ${onBuyer.length} of ${expected} answers came back; the others are marked "No answer".` : ''}</p>
            <p class="mt-3 text-gray-800 dark:text-gray-200">You were <strong>named in ${named} of ${onBuyer.length} answers</strong>; ${cited} of the ${onBuyer.length} cited your site. ${lost ? `You were named in fewer than half of the answers to ${lost} of the ${plural(buyer.length, 'question')}: the actions below start there.` : 'You were named in at least half of the answers to every question.'}</p>
            ${muted(`Engines: ${engines.map(e => esc(e.name)).join(', ')}. Every answer is in full at the end of this report, dated, with the pages it cited.`)}`);

  // ---- results: question x engine ----
  const cell = (qid: string, engineId: string) => {
    const a = find(qid, engineId);
    if (!a) return '<span class="text-xs text-gray-500">No answer</span>';
    return `<a href="#${anchor(qid, engineId)}">${a.named ? pill('Named', GREEN) : pill('Absent', GRAY)}</a>${a.siteCited ? '<div class="mt-1 text-xs text-emerald-700 dark:text-emerald-300">Cites your site</div>' : ''}`;
  };
  const results = section('repair-results', 'fa-table-cells', 'Where you were named', `
            ${muted('Named: the answer names you, a name your site goes by, or your domain. Absent: it does not. One answer per assistant and question, so read each cell as what that assistant said that day, not as a rate.')}
            ${table(['Question', ...engines.map(e => e.name)], buyer.map(q => tr([
              `<span class="text-gray-500 mr-1">${qIndex(q.id) + 1}.</span><span class="text-gray-800 dark:text-gray-200">${esc(q.text)}</span>`,
              ...engines.map(e => cell(q.id, e.id)),
            ])).join(''))}`);

  // ---- who the answers name ----
  const rivalRows = buyer.map(q => {
    const answers = repair.answers.filter(a => a.questionId === q.id);
    const list = repair.namedInstead[q.id] ?? [];
    return tr([
      `<span class="text-gray-500 mr-1">${qIndex(q.id) + 1}.</span><span class="text-gray-800 dark:text-gray-200">${esc(q.text)}</span>`,
      `<span class="whitespace-nowrap">${answers.filter(a => a.named).length} of ${answers.length}</span>`,
      list.length
        ? list.map(r => `<span class="text-gray-900 dark:text-white">${esc(r.name)}</span> <span class="text-xs text-gray-500">(${r.engineIds.length} of ${answers.length})</span>`).join(', ')
        : '<span class="text-gray-500">No other business named</span>',
    ]);
  }).join('');
  const rivals = section('repair-rivals', 'fa-users', 'Who the assistants name', `
            ${muted('The other businesses each question\'s answers named, from the businesses the scan found in the answers, with the number of assistants that named each one.')}
            ${table(['Question', 'You', 'Named by the assistants'], rivalRows)}`);

  // ---- actions, each with what the answers showed ----
  const evidenceHtml = (list: RepairData['actions'][number]['evidence']) => list.map(e => `<li class="mt-1">${[
    e.engineId ? answerLink(e.questionId, e.engineId) : '',
    e.competitor ? `named instead: <strong>${esc(e.competitor)}</strong>` : '',
    e.quote ? `<q class="italic">${esc(e.quote)}</q>` : '',
    e.url ? link(e.url) : '',
  ].filter(Boolean).join(' · ')}</li>`).join('');
  const groups = (Object.keys(GROUPS) as Group[]).map(g => {
    const list = repair.actions.filter(a => a.group === g);
    if (!list.length) return '';
    return `
            <h3 class="mt-6 font-semibold text-gray-900 dark:text-white">${esc(GROUPS[g])}</h3>
            ${muted(esc(GROUP_TEXT[g]))}
            ${list.map(a => `
            <article class="mt-4 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <h4 class="font-semibold text-gray-900 dark:text-white">${esc(a.title)}</h4>
                <ol class="mt-2 list-decimal pl-5 text-sm text-gray-800 dark:text-gray-200 space-y-1">${a.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
                <div class="mt-3 text-xs uppercase tracking-wide text-gray-500">Why: what the answers showed</div>
                <div class="mt-2 rounded-md bg-gray-50 dark:bg-gray-900 p-3 text-sm">
                    <div class="text-gray-800 dark:text-gray-200">${esc(a.why)}</div>
                    <ul class="mt-1 text-gray-600 dark:text-gray-400">${evidenceHtml(a.evidence)}</ul>
                </div>
            </article>`).join('')}`;
  }).join('');
  const actions = section('repair-actions', 'fa-list-check', 'What to do', repair.actions.length
    ? `${muted('Grouped by where the change happens. Every action comes from what the answers and your site showed, listed under it with a link to the full answer.')}${groups}`
    : muted('You were named in at least half of the answers to every question, your robots.txt lets the AI crawlers in, your homepage says what your business is, and no answer gave a wrong phone or email for you. Check again in 30 to 60 days.'));

  // ---- sources the answers cited ----
  const PAGE_LABEL = {
    'names-you': pill('Names you', GREEN),
    'does-not': pill('Does not name you', AMBER),
    unreadable: '<span class="text-xs text-gray-500">Could not read the page</span>',
  };
  const sourceRows = repair.sources.map(s => tr([
    `<span class="text-xs">${link(s.url, shortUrl(s.url))}</span>`,
    `<span class="whitespace-nowrap">${plural(s.where.length, 'answer')}</span><div class="text-xs mt-1">${s.where.map(w => answerLink(w.questionId, w.engineId)).join('<br>')}</div>`,
    s.competitors.length ? `${s.competitors.length}: ${esc(s.competitors.slice(0, 4).join(', '))}${s.competitors.length > 4 ? ', ...' : ''}` : '<span class="text-gray-500">0</span>',
    PAGE_LABEL[s.page],
  ])).join('');
  const sources = section('repair-sources', 'fa-link', 'The sources the assistants cited', repair.sources.length ? `
            ${muted(`Pages of other sites the answers cited, the most cited first${repair.sourcesTotal > repair.sources.length ? ` (${repair.sources.length} of ${repair.sourcesTotal})` : ''}. "Other businesses" are the ones the answers named from that page. We downloaded each page and searched it for your name and your domain.`)}
            ${table(['Page', 'Cited in', 'Other businesses named from it', 'The page'], sourceRows)}` : muted('The answers cited no page of another site.'));

  // ---- contact details the answers give, against the site ----
  const verdict = (c: RepairData['claims'][number]) => c.verdict === 'confirmed'
    ? pill(c.topic === 'website' ? 'Yours' : c.topic === 'listing' ? 'Linked from your site' : 'On your site', GREEN)
    : c.verdict === 'wrong'
      ? `${pill('Wrong', RED)} <span class="text-xs text-gray-600 dark:text-gray-400">your site shows ${esc(c.site ?? '')}</span>`
      : pill(c.topic === 'website' || c.topic === 'listing' ? 'Not linked from your site' : 'Not on your site', AMBER);
  const order = { wrong: 0, unconfirmed: 1, confirmed: 2 } as const;
  const claims = [...repair.claims].sort((a, b) => order[a.verdict] - order[b.verdict]);
  const contact = section('repair-contact', 'fa-address-card', 'Your contact details in the answers', claims.length ? `
            ${muted('Phones, emails, websites and listings the answers gave next to your name, compared with your site. A listing is a directory page that names other businesses too. Wrong ones come first.')}
            ${table(['About', 'What the answers say', 'Where', 'Against your site'], claims.map(c => tr([
              `<span class="text-gray-600 dark:text-gray-400">${esc(c.topic)}</span>`,
              `<span class="text-gray-900 dark:text-white break-all">${esc(c.said)}</span>`,
              `<span class="text-xs">${c.where.map(w => answerLink(w.questionId, w.engineId)).join('<br>')}</span>`,
              verdict(c),
            ])).join(''))}` : muted('No answer gave a phone, email or website next to your name.'));

  // ---- technical check and ready files ----
  const t = repair.technical;
  const check = (label: string, value: string) => `<li><span class="text-gray-600 dark:text-gray-400">${esc(label)}:</span> ${value}</li>`;
  const technical = `
            <ul class="mt-3 text-sm text-gray-800 dark:text-gray-200 space-y-1">
                ${check('AI crawlers in robots.txt', t.blockedBots === null ? 'could not check' : t.blockedBots.length ? `${pill('Blocked', RED)} ${esc(t.blockedBots.join(', '))}` : pill('All allowed', GREEN))}
                ${check('Sitemap', t.sitemapUrls === null ? 'could not check' : t.sitemapUrls ? esc(plural(t.sitemapUrls, 'page')) : pill('None found', AMBER))}
                ${check('Structured data on the homepage', t.schemaTypes === null ? 'could not check' : t.schemaTypes.length ? esc(t.schemaTypes.join(', ')) : pill('None', AMBER))}
                ${check('llms.txt', t.llmsTxt === null ? 'could not check' : t.llmsTxt ? 'present' : 'none (optional: no study has tied it to AI citations)')}
            </ul>`;
  const fileBlocks = repair.files.map(f => `
            <details class="mentiontally-block mt-4 rounded-lg border border-gray-200 dark:border-gray-700" open>
                <summary class="cursor-pointer px-4 py-3 font-semibold text-gray-900 dark:text-white">${esc(f.title)} <span class="font-normal text-gray-500">(${esc(f.filename)})</span></summary>
                <div class="px-4 pb-4">
                    ${muted(esc(f.note))}
                    <button type="button" onclick="mentiontallyCopyBlock(this)" class="my-2 px-3 py-1.5 text-xs font-semibold rounded-md border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 bg-white dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-950">Copy</button>
                    <pre class="overflow-x-auto text-xs leading-relaxed p-3 rounded-md bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 whitespace-pre-wrap">${esc(f.content)}</pre>
                </div>
            </details>`).join('');
  const hasOrg = repair.files.some(f => f.id === 'organization');
  const files = section('repair-files', 'fa-file-code', 'Technical check and ready files', `
            ${muted(`What a crawler found on ${esc(repair.domain)} on the day of the scan.`)}
            ${technical}
            <div class="mt-4">${muted('The files are made from what your site already says. Anything we could not read on your site is marked TODO: fill it in or delete it, never guess.')}</div>
            ${!hasOrg && repair.siteTypes.length ? muted(`Your homepage already describes you in structured data (${esc(repair.siteTypes.join(', '))}), so no business JSON-LD is included.`) : ''}
            ${fileBlocks || muted('No file was needed.')}`);

  // ---- every answer, in full ----
  const answersHtml = repair.questions.map((q, i) => `
            <details class="mt-3 rounded-lg border border-gray-200 dark:border-gray-700">
                <summary class="cursor-pointer px-4 py-3 font-medium text-gray-900 dark:text-white">${i + 1}. ${esc(q.text)}</summary>
                <div class="px-4 pb-4">${engines.map(e => {
                  const a = find(q.id, e.id);
                  const head = `<span class="font-semibold">${esc(e.name)}</span>`;
                  if (!a) return `<div id="${anchor(q.id, e.id)}" class="mt-4 text-sm text-gray-500">${head}: No answer (the engine did not answer).</div>`;
                  return `
                    <div id="${anchor(q.id, e.id)}" class="mt-4 border-t border-gray-100 dark:border-gray-700 pt-3">
                        <div class="flex flex-wrap items-center gap-2 text-sm text-gray-800 dark:text-gray-200"><span>${head} · ${esc(a.date)} · ${a.source === 'web' ? 'From web search' : 'No sources cited'}</span> ${a.named ? pill('Named', GREEN) : pill('Absent', GRAY)}${a.siteCited ? ` ${pill('Cites your site', GREEN)}` : ''}</div>
                        <div class="mt-2 text-sm leading-relaxed text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">${answerHtml(a.text)}</div>${a.citations.length ? `
                        <div class="mt-2 text-xs text-gray-600 dark:text-gray-400">Sources cited: ${a.citations.map(u => link(u)).join(' ')}</div>` : ''}
                    </div>`;
                }).join('')}
                </div>
            </details>`).join('');
  const answers = section('repair-answers', 'fa-comments', 'Every answer, in full', `
            ${muted('The raw answers behind every count above, with the date, the engine and where the answer came from. Answers were collected through the providers\' APIs, which can differ from what a signed-in user sees in the app.')}
            ${answersHtml}`);

  // ---- Beat Them: the 3 most named competitors, face to face ----
  let beat = '';
  if (repair.beat) {
    const b = repair.beat;
    const comparison = repair.questions.filter(q => q.kind === 'comparison');
    const side = (engineIds: string[], answers: number, wins: boolean) => answers
      ? (wins ? pill(`${engineIds.length} of ${answers}`, GREEN) : `<span class="whitespace-nowrap">${engineIds.length} of ${answers}</span>`)
      : '<span class="text-xs text-gray-500">No answer</span>';
    const board = b.board.map(row => {
      const q = repair.questions.find(x => x.id === row.questionId);
      return tr([
        `<span class="text-gray-500 mr-1">${qIndex(row.questionId) + 1}.</span><span class="text-gray-800 dark:text-gray-200">${esc(q?.text ?? '')}</span>${q?.kind === 'comparison' ? ' <span class="text-xs text-gray-500">(comparison)</span>' : ''}`,
        side(row.you, row.answers, row.winners.includes(repair.brand)),
        ...b.rivals.map(r => side(row.rivals[r.name] ?? [], row.answers, row.winners.includes(r.name))),
      ]);
    }).join('');
    const wins = (name: string) => b.board.filter(row => row.winners.length === 1 && row.winners[0] === name).length;
    const pageList = (list: Array<{ url: string; where: Array<{ questionId: string; engineId: string }>; page?: string }>) => `<ul class="mt-1 space-y-1">${list.map(x => `<li><span class="text-xs">${link(x.url, shortUrl(x.url))}</span>${x.page === 'unreadable' ? ' <span class="text-xs text-gray-500">(could not read)</span>' : ''} <span class="text-xs text-gray-500">cited in ${x.where.map(w => answerLink(w.questionId, w.engineId)).join(', ')}</span></li>`).join('')}</ul>`;
    const cards = b.rivals.map(r => `
            <article class="mt-4 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                <h4 class="font-semibold text-gray-900 dark:text-white">${esc(r.name)}</h4>
                <p class="mt-1 text-sm text-gray-800 dark:text-gray-200">Named in ${r.named} of ${onBuyer.length} answers to the buyer questions (you: ${named}). Named by the most assistants on ${plural(wins(r.name), 'question')} of ${b.board.length}, you on ${wins(repair.brand)}.</p>
                <div class="mt-3 text-xs uppercase tracking-wide text-gray-500">Their pages the answers cited</div>
                ${r.ownPages.length ? pageList(r.ownPages) : muted(r.site ? `No page of ${esc(r.site)} was cited.` : 'No page of their own site was cited: the answers took them from other sites.')}
                <div class="mt-3 text-xs uppercase tracking-wide text-gray-500">Sources where they appear and you do not</div>
                ${r.withoutYou.length ? pageList(r.withoutYou) + muted('Pages of other sites the answers cited and named them from, that do not name you.') : muted('Every page the answers named them from names you too.')}
            </article>`).join('');
    beat = section('repair-beat', 'fa-chess-knight', 'Beat them: your 3 most named competitors', `
            ${muted(`The businesses the answers to the buyer questions named most often, face to face with you. ${comparison.length ? `We also asked ${plural(comparison.length, 'comparison question')} with the first of them (questions ${comparison.map(q => qIndex(q.id) + 1).join(' and ')}). ` : ''}Each cell: how many assistants named that business; green marks who most assistants named on that question.`)}
            ${table(['Question', 'You', ...b.rivals.map(r => r.name)], board)}
            ${cards}`);
  }

  // ---- check again ----
  const recheck = section('repair-recheck', 'fa-rotate', 'Check again in 30 to 60 days', `
            <p class="text-gray-800 dark:text-gray-200">After your changes, ask the same ${plural(repair.questions.length, 'question')} on the same ${plural(engines.length, 'assistant')} and compare with this report (scan of ${esc(repair.scanDate)}). Answers from web search can change within days, as the pages they read change.</p>
            <ol class="mt-3 list-decimal pl-5 text-sm text-gray-800 dark:text-gray-200 space-y-1">${repair.questions.map(q => `<li>${esc(q.text)}</li>`).join('')}</ol>`);

  return `${summary}${results}${actions}${rivals}${beat}${sources}${contact}${files}${recheck}${answers}
        <script>
        window.mentiontallyCopyBlock = window.mentiontallyCopyBlock || function (btn) {
            var block = btn.closest('.mentiontally-block');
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
