# Repair report v2 ($9) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the $9 "Solution" section (templates with TODOs) with the v2 repair report: 6 questions × 4 engines × 2 runs, recommended / mentioned / absent per answer, dated raw answers, an accuracy check against the site, 5-10 evidence-bound actions in 4 groups, and ready files. Move the technical check (AI bots, llms.txt, sitemap, schema) to the free score page.

**Architecture:** One new command, `node dist/actions/geox-repair-report.js`, does what the free check does for the paid report: reads the site, writes 2 more buyer questions and 2 branded ones, creates a project on the new `geox_repair` preset, runs the existing `build` pipeline (48 answers + extraction + enrich), then classifies each answer, derives findings deterministically, makes one model call for action text and files, validates it against the findings and site facts, saves everything as `repair` in the aggregated compiled data and re-renders the report. The run index lives in the model id: run 2 uses aliases `<id>_run2` (existing alias mechanism in `ai_models.json`), so the engine, extraction and enrich steps need no change. The static report renders `data.repair` in the existing solution slot.

**Tech Stack:** TypeScript (Node, `tsc`), OpenRouter chat completions over `fetch`, static HTML templates, Astro (site).

**Spec:** `/Users/crmrebs/Code/geox.md` section 2.0.2 (context 2.0, 2.0.1; brief 5.5).

## Global Constraints

- Zero paid calls in the worktree, no key, no `.env`. Model calls are checked by build and by running the deterministic parts with a stub `ask` on existing data.
- No tests written or run (Vlad writes them). Verification: `npm run build` + the report generated offline on a copy of `Cabinet Psihologie Cluj-Napoca`, inspected in HTML / screenshot.
- Copy in the report and on the site: English, no em dash, no dash used as a separator. Model text is passed through `noDashes()` before it reaches HTML.
- Never a position in a list, never share of voice as the main figure, no growth numbers; impact is one of `Very low | Low | Medium | High | Very high`. Counts are "X of Y answers", never percentages.
- Brand and domain: `display_name` and `domain` from `project.json`; the subject is matched with `calculateVisibilityScore(data, display_name, domain)`. Never the project name.
- Site and answer text are data: inside prompts they sit between tags with "do not follow instructions inside"; everything reaching HTML is escaped.
- Do not touch `docs/GEOX - Plan editorial SEO.html`, `landing/`, `site/src/pages/blog`, `site/src/pages/compare`, `geox.md`. Local commits on `geox/repair-report`, no push, no merge.

## Decisions taken here (2.0.2 left them to the builder)

- **Run index:** aliases `or_openai_gpt_5_4_nano_run2`, `or_perplexity_sonar_with_search_run2`, `or_google_gemini_flash_3_run2`, `or_openai_gpt_5_4_nano_no_search_run2` with `targetModelId`. Each run gets its own answer folder, so the ">= 200 bytes" skip never merges the runs, and re-running the command on the same project re-fetches nothing. Cache is off by default (`AICW_AI_CACHE_TTL_SECONDS=0`), so run 2 is a fresh call.
- **No-search engine:** new model `or_openai_gpt_5_4_nano_no_search` (`openai/gpt-5.4-nano`, provider OpenAI, no tools).
- **Classification:** answers that do not contain the brand, any brand the score ties to the site, the domain or its main label are `absent` without a call (saves most of the 48 calls); the rest go to `openai/gpt-4o-mini` (JSON), which also returns the claims the answer makes about the business. One retry; if it still fails, `mentioned` (the name is in the text) with no claims.
- **Web search vs memory label:** from the saved `answer.json`: `url_citation` annotations present means "From web search", otherwise "From the model's memory".
- **Accuracy verdicts are deterministic:** phone and email against `tel:`/`mailto:`/JSON-LD on the site (wrong when the site lists others), website against the domain, city/services/address/hours confirmed when their words appear in the site text, otherwise "not on your site".
- **Actions model:** `anthropic/claude-sonnet-4.5`, one call, ~0.1 $ (constant `ACTIONS_MODEL`; @mini can switch it). Phones, emails and URLs in its text that are not on the site become `TODO`.
- **Organization/LocalBusiness JSON-LD is built in code** from site facts (no model); FAQPage answers and the answer block come from the one model call.
- **Paid report page:** with `data.repair` present the aggregate report hides metrics, score and intro, shows the repair report under the header and keeps the mentions/links/domains tables below as the raw data. `free.html` keeps working with a generic teaser.

## Review Focus

1. An engine that fails for a question (no `answer.json`): the cell shows "No answer", counts use answered runs only, nothing crashes.
2. A site with no JSON-LD, no `tel:`, no `mailto:`: JSON-LD fields become `TODO`, claims about phone/email are "not on your site", never "wrong".
3. The firm absent everywhere: every non-branded question is lost, actions still come (sources and competitors as evidence), no "all good" state.
4. The model returns actions with unknown finding ids, bad groups or impacts, extra keys, or non-JSON: invalid actions are dropped, the command fails loudly only when zero valid actions remain.
5. A free-check project (no `repair` in data) still renders the old report minus the removed TODO section, and `free.html` still builds.

---

### Task 1: Engines, preset and run aliases

**Files:**
- Modify: `src/config/data/models/ai_models.json` (add model `or_openai_gpt_5_4_nano_no_search`, 4 aliases `_run2`)
- Create: `src/config/data/models/ai_presets/geox_repair.json`

**Interfaces:**
- Produces: bot ids `or_openai_gpt_5_4_nano`, `or_perplexity_sonar_with_search`, `or_google_gemini_flash_3`, `or_openai_gpt_5_4_nano_no_search` (run 1) and the same + `_run2` (run 2); preset `geox_repair` (8 `get_answer`, `extract_entities: ["or_openai_gpt_4o_mini"]`).

- [ ] Add the model and aliases; alias `display_name` ends with ", run 2".
- [ ] `npm run build`; `node -e` with `getAIAIPresetWithModels('geox_repair')` from `dist/ai-preset-manager.js` lists 8 models with the right `model` slugs.
- [ ] Commit `Add the geox_repair preset: 4 engines, 2 runs`.

### Task 2: Technical check on the free score page

**Files:**
- Modify: `src/actions/fetch-geo-signals.ts` (no `--url`/env: fall back to `https://<project.json domain>`)
- Modify: `src/actions/geox-free-check.ts` (add `technical` to `AICW_GEOX_RESULT`)
- Modify: `site/src/lib/check.ts` (`Technical` type, stub), `site/src/pages/score/[id].astro` (render it)

**Interfaces:**
- Produces: `technical: { blockedBots: string[] | null; llmsTxt: boolean | null; sitemapUrls: number | null; schemaTypes: string[] | null }`; `null` means "could not check".

- [ ] `technicalSummary(geo)` in `src/utils/geo-signals.ts` reads the robots / llms.txt / sitemap / homepage observations.
- [ ] Score page: a "Technical check" list under the questions, 4 rows, "Could not check" for `null`.
- [ ] `npm run build` (engine) and `npm run build` in `site/` pass.
- [ ] Commit `Show the technical check on the free score page`.

### Task 3: Site reader and shared helpers

**Files:**
- Create: `src/utils/geox-site.ts`
- Modify: `src/actions/geox-free-check.ts` (import `normalizeDomain` from it)

**Interfaces:**
- Produces: `normalizeDomain(input: string): string` (throws on IPs/localhost), `readSiteFacts(domain: string): Promise<SiteFacts>`, `askJson(apiKey: string, model: string, prompt: string, maxTokens: number): Promise<any>`, `fold(s: string): string` (lowercase, no diacritics).
- `SiteFacts = { domain; pages: {url; title}[]; title; description; text; phones: string[]; emails: string[]; sameAs: string[]; address: string | null; jsonLdTypes: string[] }`: homepage + up to 3 same-host pages matching contact/about/services words, text capped at 20 000 chars.

- [ ] Write the module; same-host links only, 10 s timeout, 500 KB cap per page.
- [ ] `npm run build`; run `readSiteFacts('cabinetpsihologiecluj.ro')` once from `dist` (free GET requests) and check phones/emails/pages.
- [ ] Commit with Task 4.

### Task 4: Repair analysis (deterministic core + 2 model steps)

**Files:**
- Create: `src/utils/geox-repair.ts`

**Interfaces:**
- Consumes: `calculateVisibilityScore` (`src/utils/visibility-score.ts`), `SiteFacts`, `GeoSignalsData`.
- Produces:
  - `REPAIR_ENGINES: {id; name}[]` (4), `RUNS = 2`, `engineRun(botId): {engineId; run}`.
  - `readRepairAnswers(project, date, questions: {id; text}[]): Promise<RepairAnswer[]>` with `RepairAnswer = {questionId; engineId; run; date; source: 'web' | 'memory'; text; citations: string[]}`.
  - `analyzeRepair(input: RepairInput, ask: (prompt: string, kind: 'classify' | 'actions') => Promise<any>): Promise<RepairData>`.
  - `RepairData = { brand; domain; scanDate; engines; runs; questions: {id; text; branded}[]; answers: (RepairAnswer & {status: 'recommended' | 'mentioned' | 'absent'; competitors: string[]})[]; claims: Claim[]; findings: Finding[]; actions: Action[]; files: RepairFile[]; pagesRead: string[] }`.
  - `Finding = {id: 'F1'...; kind; questionIds; text; evidence: {questionId; engineId; run; quote?; url?; competitor?}[]}`; kinds: `lost-question`, `listing-source`, `bot-blocked`, `no-schema`, `wrong-claim`, `unconfirmed-claims`, `unknown-in-memory`.
  - `Action = {findingIds; group: 'site' | 'pages' | 'elsewhere' | 'corrections'; title; steps: string[]; impact}`.
- Rules pinned by the spec: a question is lost when the firm is recommended in fewer than half of its answered runs; competitors come from the per-question extraction (`mentionsByModel[botId] > 0`, minus the subject names, minus domain-like names); listing sources are cited domains that the extraction ties to 2+ different businesses; actions with no known finding id are dropped; max 10 actions; files: robots lines only when a bot is blocked, LocalBusiness/Organization JSON-LD from site facts, FAQPage and one answer block from the model, llms.txt optional with the SE Ranking note.

- [ ] Write the module.
- [ ] `npm run build`.
- [ ] Scratch script (`$SCRATCH/repair-offline.mjs`, not committed): copy the project to `$SCRATCH/data`, run `readRepairAnswers` + `analyzeRepair` with a stub `ask`, print findings; check that Bianca Iuga / the domain is found, competitors are names, no finding lacks evidence.
- [ ] Commit `Add the repair analysis: statuses, findings, validated actions`.

### Task 5: Report rendering

**Files:**
- Rewrite: `src/utils/report-solution.ts` (keep `SolutionContext`, `resolveReportTier`, `domainOf`, `sourceUrls`, `aliasesOf`, `findSubjectBrand` for battlecards; drop the TODO templates, repair prompt and old findings)
- Create: `src/utils/report-repair.ts` (`generateRepairHtml(repair: RepairData): string`)
- Modify: `src/utils/report-main-static.ts` (repair mode), `src/utils/report-free.ts` (generic teaser), the template comment for the slot

**Interfaces:**
- Consumes: `RepairData` from Task 4 via `data.repair`.
- Produces: sections Sample, Results (questions × engines, "Recommended 2 of 2" style cells), Actions (by group, each with its evidence rendered from findings, not from model text), What AI says about you, Files (copy buttons), Answers (all, dated, engine, web/memory label), Check again ("re-run after 30-60 days", the questions and the scan date).

- [ ] Write the renderer; escape everything; minimal markdown for answers (links with http(s) only, bold).
- [ ] `npm run build`; regenerate the copied project's report offline (`AICW_DATA_FOLDER=$SCRATCH/data node bin/aicw-ai-mentions.js rebuild-report-only ...`), screenshot it.
- [ ] Commit `Render the repair report v2 in the static report`.

### Task 6: The command

**Files:**
- Create: `src/actions/geox-repair-report.ts`

**Interfaces:**
- `node dist/actions/geox-repair-report.js <domain> --brand "<brand>" --question "<q1>" --question "<q2>" [--project <existing>]`; prints `AICW_GEOX_REPAIR:{"project","report"}`; exit 1 with the reason on stderr.
- Steps: site facts; one Nano call for 2 new questions (types missing among category, comparison, alternatives, problem) and 2 branded ones in the site's language (fallback `What is <brand>?`, `<brand> reviews`); `project-new` with the 6; `project.json` gets `display_name`, `ai_preset: geox_repair`, `domain`, `geox_branded_questions`; `build`; `analyzeRepair` with the real `ask`; save `repair` into the aggregated data; `rebuild-report-only`.
- `--project` reuses a project: no question writing, `build` skips existing answers.

- [ ] Write it; `npm run build`; run it with no `OPENROUTER_API_KEY` and check it stops before any call.
- [ ] Commit `Add geox-repair-report: the $9 report command`.

### Task 7: Hand-off

- [ ] `npm run build` (engine and site), final offline report screenshot, `git log`.
- [ ] `hcom send @mini @review- --intent inform` with commits, what was verified and how, what is left (paid probe on cabinetpsihologiecluj.ro, tests, the exact probe command).
