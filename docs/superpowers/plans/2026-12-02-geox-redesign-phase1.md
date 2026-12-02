# GEOX redesign, faza 1 (masthead + hero) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Masthead-ul și hero-ul din `site/` trec pe lumea nouă (alb, verde, Geist, scor din 10×10 pixeli), ca Vlad să aprobe direcția din capturi înainte de restul site-ului.

**Architecture:** Un singur stylesheet (`site/src/styles/geox.css`) primește tokenii noi și Geist. Numele vechi de variabile primesc temporar valori noi, ca secțiunile neconvertite să rămână lizibile pe alb până la faza 2. Grila scorului e făcută din 100 de `<span>` generate în Astro, aprinse cu CSS (`--i` + `animation-delay`). Cifra numără cu câteva linii de JS inline.

**Tech Stack:** Astro 7, CSS simplu, Geist (Google Fonts, woff2 self-hosted).

**Spec:** `docs/superpowers/specs/2026-12-02-geox-redesign-design.md`

## Global Constraints

- Copy neschimbat, cuvânt cu cuvânt. Doar `<span>` pentru al doilea rând din titlu.
- Fără dependențe noi în `package.json`. Fără canvas sau biblioteci de animație.
- Culori: fundal `#ffffff`, cerneală `#0b0f0c`, text secundar `#5b625d`, linie fină `#e4e7e4`, verde bloc `#0b8043`, verde text `#0b6b3a`, pixel aprins `#86efac`, pixel stins `rgba(255,255,255,.14)` pe verde, eroare `#b42318`.
- Fără etichete (eyebrow) deasupra titlurilor de secțiune.
- Formularul merge fără JS. `prefers-reduced-motion`: starea finală direct.
- La 390px formularul începe în primul ecran, iar scorul devine o bandă compactă.

## Review Focus

- Fără JS: cifra arată 41 (nu 0), iar grila arată 41 de pixeli aprinși.
- Reduced motion: nicio animație, starea finală direct.
- `?plan=repair#check`: titlul formularului se schimbă încă, pentru că JS-ul existent rămâne neatins.
- Text de 200% sau ecran de 320px: titlul și formularul nu ies din cadru și nu apare scroll orizontal.
- Focus din tastatură vizibil pe butonul verde și pe câmpuri.

---

### Task 1: Contractul de direcție

**Files:** Modify: `.impeccable/surfaces/site-src-pages-index-astro.md` (prin `impeccable surface-brief write`)

- [ ] Rescrie `## Direction contract` (THESIS, OWN-WORLD, STORY, FIRST VIEWPORT, FORM cu `seed: none (pinned)` și cuvintele lui Vlad citate, FINISH verbatim).
- [ ] `impeccable surface-brief read site/src/pages/index.astro` arată toate cele 6 blocuri.

### Task 2: Font + tokeni + masthead

**Files:** Create: `site/public/fonts/geist-*.woff2`. Modify: `site/src/styles/geox.css:1-101`, `site/src/layouts/Base.astro`, `site/public/favicon.svg`.

- [ ] `impeccable font-fetch "Geist" --weights 400,500,600 --out site/public/fonts`, apoi `@font-face` în locul celor Archivo (fișierele Archivo se șterg în faza 2).
- [ ] `:root` nou cu culorile de mai sus. Aliasuri temporare: `--vinyl`→cerneală, `--vinyl-2`→gri, `--vinyl-rule`→linie fină, `--navy`→cerneală, `--tape`→transparent, `.window` fără sticlă.
- [ ] Masthead: alb, sticky, linie fină jos, `GEOX` + semn de 2×2 pixeli verzi (SVG inline), Blog, Pricing, buton verde „Free check”. `theme-color` `#ffffff`, preload pe fontul Geist. Favicon-ul devine semnul de 2×2.
- [ ] `npm run build` în `site/` trece.

### Task 3: Hero cu scorul din pixeli

**Files:** Modify: `site/src/pages/index.astro:21-59` + scriptul de la final, `site/src/styles/geox.css` (blocul Hero + media queries).

**Interfaces:** Produce clasele `.score` (panou), `.px-grid` (grila), `.px` / `.px.on` (pixel) și `.h-2` (al doilea rând din titlu), refolosite în faza 2.

- [ ] Titlu: „When buyers ask AI for a recommendation,” + `<span class="h-2">does your brand come up?</span>`.
- [ ] Formularul devine card alb cu margine fină, fără bandă. Titlul formularului și câmpurile rămân.
- [ ] Panoul verde: antet „AI visibility” / „Maple & Main”, grila de 100 de `.px` (primele 41 `.on`, fiecare cu `style="--i:N"`), `41` + `/100`, `Weak`, motoarele, ștampila. Elementul cu cifra primește `data-count="41"`, iar textul din HTML e „41”.
- [ ] Animație: `.px.on` pornește stins și se aprinde la `calc(var(--i) * 35ms)`. Cifra numără de la 0 la 41 în același timp total (~1,5 s), din JS. În `prefers-reduced-motion` totul e oprit.
- [ ] Mobil ≤560px: titlu, apoi banda scorului (grilă ~104px + 41/100 Weak + ștampilă), apoi formularul și lead-ul sub el. Motoarele sunt ascunse.
- [ ] Verificare: `npm run build`. În `dist/` grila are exact 100 de `.px` și 41 de `.on` (numărate cu `grep -o`).

### Task 4: Capturi pentru Vlad

- [ ] `impeccable first-viewport` pe pagina servită (`astro dev --background`), desktop + mobil, în `.impeccable/review/`. Le deschid și verific: fold, acțiune, eticheta de exemplu.
- [ ] `impeccable detect --json` pe fișierele schimbate. Repar ce e mecanic.
- [ ] Le arăt lui Vlad și aștept aprobarea pentru faza 2 (restul paginilor, ștergerea stilurilor vechi, review final, `DESIGN.md`).

Commit-urile se fac doar când cere Vlad.

---

## Faza 2 (aprobată de Vlad pe 2 dec., după gresia hexagonală)

### Task 5: Restul landing-ului
**Files:** `site/src/pages/index.astro`, `site/src/styles/geox.css`
- [ ] Secțiunile cu linie fină sus și „+” la cadru. Răspunsul AI devine card alb drept, iar rândul „not mentioned” are fundal verde foarte deschis și contur. Raportul de 9 $ are 3 coloane cu linii fine și bloc verde „$9 once”. Prețurile stau pe 3 coloane, cu cea de 9 $ încadrată verde, fără puncte de legătură. FAQ-ul pe alb. Închiderea e un bloc verde simplu cu buton alb, fără câmp propriu de pixeli, pentru că gresia urcă acolo.
- [ ] Se șterg toate `span.tape`.

### Task 6: Footer + paginile de citit
**Files:** `site/src/layouts/{Base,Article}.astro`, `site/src/pages/{thanks,blog/index,compare/index,sample/beat-them}.astro`, `site/src/components/EntryList.astro`
- [ ] Footer pe bandă albă cu linie și „+”. Gresia urcă de la marginea lui. Text 13px gri, fără majuscule late.
- [ ] Articolele și indexurile fără foaie de hârtie: text pe alb, max ~68ch, iar listele cu linii fine. Pe paginile `.reading` câmpul din colț nu se desenează, ca să nu stea sub text. Rămâne doar cel din footer.
- [ ] Clase: `vinyl-h2` devine `headline`, iar `btn on-glass` devine `btn on-green`.

### Task 7: Curățenie + verificare
- [ ] `geox.css` rescris complet: fără aliasuri, fără `.tape` și fără Archivo. Fișierele `archivo-*.woff2` se șterg.
- [ ] `npm run build`, `npm test`, `impeccable detect`, capturi la 1440 și 390 pe `/`, `/blog/`, un articol, `/compare/`, `/thanks/` și `/sample/beat-them/`.

### Task 8: Review final + DESIGN.md
- [ ] Review final Impeccable (subagent nou). Apoi `DESIGN.md` nou prin documenter, după ce Vlad alege refresh, overwrite sau merge.
