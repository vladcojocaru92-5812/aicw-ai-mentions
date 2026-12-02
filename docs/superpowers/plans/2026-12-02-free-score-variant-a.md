# Free score, variant A: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The free check asks GPT-5.4 Nano and Perplexity Sonar two buyer questions written from the site itself, counts only real mentions, and the score page shows those questions.

**Architecture:** One new engine action, `geox-free-check <domain>`, runs the whole free check (read site, write questions, create project, run the `build` pipeline) and prints the result as one JSON line; the Cloudflare container will call it later. The mention counter stops counting citation titles. The site shows the questions and names the new engines.

**Tech Stack:** Node 18+ TypeScript CLI (aicw-ai-mentions), OpenRouter, Astro 5 on Cloudflare Workers + D1 (`site/`).

**Spec:** `/Users/crmrebs/Code/geox.md`, section 2.0.1.

## Global Constraints

- Free check engines: preset `geox_free` (`or_openai_gpt_5_4_nano`, `or_perplexity_sonar_with_search`; extraction `or_openai_gpt_4o_mini`). Target under 0.03 USD per check.
- Questions: GPT-5.4 Nano without web search, 2 buyer questions, no business name, site language, city if local, asking for names and links, no long dashes.
- No em dash (—) in any copy, including the questions shown on the page.
- No new tests: Vlad writes tests at the end. Verify with build plus the runs below.
- No commit or push until Vlad asks. Paid test spend on the current key stays under 0.50 USD total (0.23 USD spent before this plan).

## Review Focus

- Site down, slow or without title and description: the check fails with a clear message, it does not invent questions. (Task 2, step 3)
- Domain typed with `https://`, `www.`, a path, or an IP/localhost: normalized, and IPs/localhost refused. (Task 2, step 3)
- Model returns text that is not the JSON asked for, or fewer than 2 questions: the check fails, no project is created. (Task 2, step 3)
- Brand with `&`, diacritics or dots (Maple & Main, Café Ana): the project is created under a sanitized name and the score still matches the exact brand. (Task 2, step 4)
- The model links the brand itself (`[Bianca Iuga](https://…)`) as a recommendation: still a mention; only `[N]` citation markers and the `# CITATIONS` list stop counting. (Task 1, step 3)

---

### Task 1: Count only real mentions

**Files:**
- Modify: `src/utils/citation-formatter.ts` (STEP 6, numbered refs)
- Modify: `src/actions/enrich-calculate-mentions.ts` (where `answer.md` is read)

**Interfaces:** Produces `answer.md` whose inline citations are `[[N]](url)`; the mention counter reads only the text before `CITATION_HEADER` (`src/config/constants.ts`).

- [ ] **Step 1:** In `citation-formatter.ts`, numbered refs always become `[[N]](url)`; the page title stays only in the citations list.
- [ ] **Step 2:** In `enrich-calculate-mentions.ts`, cut each answer at `CITATION_HEADER` before counting.
- [ ] **Step 3: Verify** `npm run build`, then `node bin/aicw-ai-mentions.js rebuild "Bianca Iuga A"` (no answer fetching; extraction costs ~0.0015 USD). Expected: Bianca Iuga mentions fall from 11 to the real recommendations (2–3, one per list item the answers wrote, including linked ones), the score is recomputed, no `[Title](url)` replaces a `[N]` in the regenerated `answer.md`.

### Task 2: `geox-free-check <domain>`

**Files:**
- Create: `src/actions/geox-free-check.ts`
- Already done during the probe: `src/config/data/models/ai_presets/geox_free.json`, `domain` in `project.json` and `calculateVisibilityScore(data, subjectName, domain?)`.

**Interfaces:**
- Run: `node dist/actions/geox-free-check.js <domain>` with `OPENROUTER_API_KEY` set.
- Produces on stdout one line `AICW_GEOX_RESULT:{json}` where json is `{ domain, brand, questions: string[], overall, perEngine: Record<displayName, number>, breakdown: {key,label,value,weight}[] }` (the site's `Score` plus `domain`, `brand`, `questions`). Display names: `GPT-5.4 Nano`, `Perplexity Sonar`. Exit code 1 with a one-line reason on stderr when the check cannot run.

- [ ] **Step 1:** Read the site: `https://<domain>/`, follow redirects, 10 s timeout; take `<title>` and `meta name=description` (fallback `og:description`), entities decoded.
- [ ] **Step 2:** One OpenRouter call to `openai/gpt-5.4-nano`, no tools, `reasoning.effort: low`, answering JSON `{"brand": "...", "questions": ["...", "..."]}`; brand is the business or person name as the site writes it. The prompt is the one from the 2 Dec probe plus the brand field and "no long dashes"; any `—`/`–` left is replaced in code.
- [ ] **Step 3:** Guards: domain must be a hostname (letters, digits, hyphens, dots, a TLD), not an IP or `localhost`; fail on no title and no description, on unparsable JSON, on fewer than 2 questions.
- [ ] **Step 4:** Create the project with `dist/actions/project-new.js <brand> --template-text <q1\nq2>` (read the name from `AICW_OUTPUT_STRING:`), then set `ai_preset: geox_free`, `domain`, `display_name: brand` in its `project.json`; run `bin/aicw-ai-mentions.js build <project>`; read `score` from the aggregated compiled data and print the result line.
- [ ] **Step 5: Verify** `npm run build`, then one paid run: `node dist/actions/geox-free-check.js https://www.cabinetpsihologiecluj.ro/` (~0.02 USD). Expected: questions in Romanian about psychotherapy in Cluj, brand `Bianca Iuga`, a result line with both engines; spend checked with `GET /api/v1/auth/key`. Also `node dist/actions/geox-free-check.js 127.0.0.1` and an unreachable domain exit 1 without any paid call.

### Task 3: Site shows the questions and the new engines

**Files:**
- Modify: `site/src/lib/check.ts` (`Score` gains `questions?: string[]`; `stubScore` uses `GPT-5.4 Nano` and `Perplexity Sonar` and two placeholder questions)
- Modify: `site/src/pages/score/[id].astro` (running and done copy name GPT-5.4 Nano and Perplexity Sonar; the done state lists "The questions we asked" before the parts table; the waiting engines list)
- Modify: `site/src/styles/geox.css` (the questions list, in the existing type scale)
- Modify copy that states the scoring engines: `site/src/layouts/Base.astro` footer, `site/src/pages/llms.txt.ts`, `site/src/pages/methodology.astro` (FAQ and "How scans run"), `site/src/pages/index.astro` (meta description and the example score card). The landing lead "See how often ChatGPT and Gemini mention your business" is marketing copy and is left for Vlad.

**Interfaces:** Consumes the result JSON from Task 2 as stored in `checks.result`.

- [ ] **Step 1:** Make the edits above; free score copy says GPT-5.4 Nano and Perplexity Sonar, paid copy says reports add Gemini 3 Flash.
- [ ] **Step 2: Verify** `cd site && npx astro check` has no new errors; on `localhost:4321` a new check shows the waiting engines, then the stub score with the two questions; screenshot at desktop and phone widths.
