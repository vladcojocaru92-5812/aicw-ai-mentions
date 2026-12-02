# GEOX: redesign vizual „alb + verde + scor din pixeli”

Data: 2 decembrie 2026. Site: `site/` (Astro 7 pe Cloudflare Workers). Stare: direcția aleasă de Vlad în conversație; documentul așteaptă aprobarea lui.

## De ce

Vlad vrea un site **modern**. Reperul lui e ranketta.com: fundal alb, linii fine, o singură culoare puternică pusă în blocuri mari, câmpuri de pixeli animate și fontul Geist. Direcția de acum („vitrina după închidere”: sticlă navy închisă, foi de hârtie lipite cu bandă aurie) nu i se mai pare modernă.

Ranketta e concurent direct: tot vizibilitate în AI, cu un „Get a free report” la fel ca al nostru. De aceea păstrăm senzația lui, nu și forma. Pixelii GEOX au un rol în produs: **scorul e o grilă de 10×10 pixeli, iar fiecare pixel e un punct din 100.**

## Scopuri

- Tot site-ul trece pe noua lume vizuală: alb, verde ca primară, linii fine, Geist și scorul din pixeli.
- Primul ecran arată mecanismul. Scorul de exemplu (Maple & Main, 41/100, Weak) se construiește din pixeli, iar formularul rămâne acțiunea principală.
- Cine a văzut și Ranketta nu trebuie să creadă că GEOX e o copie a lui.

## Ce nu facem

- Nu schimbăm copy-ul. Textele rămân cele din `index.astro` și din articole, cuvânt cu cuvânt. Nu adăugăm secțiuni, afirmații, logo-uri, testimoniale sau cifre.
- Nu schimbăm formularul, API-ul (`/api/request`), D1 sau logica `data-plan`.
- Nu atingem raportul generat de motor (șabloanele din `src/`), care are aspectul lui. E un pas separat, dacă Vlad îl vrea.
- Fără dark mode, fără biblioteci noi (fără GSAP sau WebGL), fără framework CSS. Canvas nativ doar pentru gresia hexagonală (mai jos).

## Ce ar însemna un eșec, chiar dacă merge tehnic

- Arată ca Ranketta în verde: hero cu screenshot de dashboard, benzi hașurate între secțiuni, câmp de chevroane pe fundal.
- Arată ca un template SaaS generic: grilă de carduri cu iconițe și gradient.
- Verdele aprins folosit pentru text și ilizibil pe alb.
- Scorul slab (41, Weak) arată în verde, ca și cum ar fi bun.

## Abordări cântărite

1. **Gramatica Ranketta, doar recolorată.** Hero într-un bloc colorat, câmp de puncte animat pe fundal, benzi hașurate, carduri cu screenshot-uri. Se face cel mai repede, dar e o copie a concurentului direct. În plus, GEOX nu are dashboard de arătat, iar brief-ul de acum refuză hero-ul cu screenshot.
2. **Aceeași senzație, pixeli proprii (ALEASĂ de Vlad).** Alb, linii fine, Geist, titluri în două culori, verde în câteva blocuri mari. Pixelii sunt unitatea de măsură a scorului și apar doar unde au sens: scorul și separatoarele dintre secțiuni. Apelul de la final rămâne bloc verde simplu, pentru că acolo urcă gresia hexagonală (aprobat în planul fazei 2).
3. **Păstrăm structura de acum și schimbăm doar culorile.** Cade: Vlad a cerut modern, iar hârtia cu bandă e tocmai ce vrea să lase în urmă.

## Lumea vizuală (deciziile, cu sursa lor)

### Culori

Propunerea mea. Contrastul e verificat, iar valorile exacte se mai pot ajusta la build doar cu contrastul păstrat.

| Rol | Valoare | Folosire |
|---|---|---|
| Fundal | `#ffffff` | Toată pagina. Nicio secțiune pe fundal închis. |
| Cerneală | `#0b0f0c` (aproape negru, cu o nuanță verde) | Titluri și text. |
| Text secundar | `#5b625d` (6,3:1 pe alb) | Lead-uri, descrieri, note. |
| Linie fină | `#e4e7e4` | Cadrul, separatoarele, marginile cardurilor. |
| **Verde bloc** | `#0b8043` (text alb pe el: 5,0:1) | Blocurile mari: panoul scorului din hero, prețul de 9 $, apelul de la final. Și butonul primar. |
| Verde text | `#0b6b3a` (6,6:1 pe alb) | Al doilea rând din titluri, etichetele mici, linkurile. |
| Pixel aprins | `#86efac` pe verde bloc (3,6:1; grafic, minimum 3:1) | Pixelii câștigați din grilă. |
| Pixel stins | alb la ~14% pe verde bloc; `#e9eee9` pe alb | Restul pixelilor până la 100. |
| Eroare | `#b42318` | Rămâne doar pentru câmpurile invalide. |

Regula pentru scor: verdele înseamnă „puncte câștigate”, nu „bine”. Cuvântul verdict („Weak”) și cifra rămân albe pe panou, fără culoare de stare. Strategia de culoare e **Committed**: verdele ocupă câteva regiuni mari și nu se împrăștie în accente mici.

### Tipografie

Decizia mea: **Geist**, același font ca la Ranketta și Vercel, ambele plăcute de Vlad. E licență OFL, self-hosted ca woff2 variabil în `public/fonts/`. Archivo se scoate.

- Titlurile: Geist 500, tracking strâns (aprox. −0,04em la display), pe două rânduri, cu al doilea rând în verde text. Ruperea pe rânduri se face cu un `<span>` în markup, pe textul existent, fără să schimbăm cuvintele.
- Etichetele mici (12px, majuscule, tracking 0,08em, verde text) se pun doar pe textele-etichetă care există deja: „Repair report”, „Price list”, „Buyer question / Example answer”, „AI visibility”. Secțiunile care au doar h2 rămân fără etichetă. Nu inventăm etichete și nu folosim cuvintele din meniu.
- Cifrele de scor și prețurile: Geist 500 cu cifre tabulare (`font-variant-numeric: tabular-nums`).
- Codul din articole: `ui-monospace`, ca acum.

### Gramatica de layout

- Coloana de conținut are maximum 1200px și e încadrată de două **linii verticale fine** pe toată înălțimea, cu mici **„+”** acolo unde se întâlnesc cu separatoarele orizontale. Moștenire Vercel, aleasă de Vlad pe 18 nov.
- Între secțiunile mari nu folosim hașuri (ale lui Ranketta), ci o **bandă de pixeli**: un rând de pătrățele mici, majoritatea stinse și câteva aprinse.
- Cardurile au margine de 1px în culoarea liniei fine, colțuri de 12px și cel mult o umbră foarte discretă. Nu mai există bandă, înclinare sau umbră de hârtie.
- Butoanele: primar verde bloc cu text alb, secundar cu contur. Colțuri de 10px, nu pill complet. Asta e decizia mea, ca să se potrivească cu grila de pătrate.

### Pixelii (semnătura)

- **Grila scorului:** 10×10 pătrate, construite din 100 de `<span>` într-un CSS grid. Ordinea de aprindere merge pe rânduri, de sus în jos și de la stânga la dreapta. 41 sunt aprinse.
- **Animația la încărcare**, o singură dată: pixelii se aprind pe rând, cu decalaj (aprox. 1,6 s în total), iar cifra numără de la 0 la 41 în același ritm. Se face cu un `--i` pe fiecare pixel și `animation-delay` din CSS. Pentru cifră ajung câteva linii de JS. Fără JS, ea apare direct la 41.
- **Separatoarele:** linia dintre secțiuni e un rând de pătrate de 6px stinse (`#e4e7e4`), câteva aprinse (`#86efac`). Apelul de la final nu are câmp propriu de pixeli: gresia din footer urcă exact acolo.
- **Gresia hexagonală** (cerută de Vlad pe 2 dec., după hero): hexagoane mici (~6px) pe fundal, așezate pornind dintr-o margine și tot mai rare, ca o gresie pusă pe jumătate. Sunt două câmpuri desenate în canvas (`Base.astro`): primul ecran, din colțul din dreapta jos, la încărcare, și o zonă de 560px care urcă din footer când ajunge pe ecran. Câteva hexagoane sunt în verdele pixelilor aprinși. Cardurile și panoul verde stau deasupra ei.
- **`prefers-reduced-motion`:** totul apare direct în starea finală, iar valul nu mai rulează.

## Pagină cu pagină

- **Masthead (Base.astro):** alb, sticky, cu linie fină dedesubt. În stânga wordmark-ul „GEOX” în Geist 600, cu un semn mic de 2×2 pixeli verzi. În dreapta linkurile Blog și Pricing, plus butonul verde „Free check”. `theme-color` devine `#ffffff`. Favicon-ul se reface pe același semn de 2×2 pixeli.
- **Hero (index):** în stânga titlul (al doilea rând verde), lead-ul și formularul. Formularul e un card simplu cu titlul lui („Free check request”) păstrat și cu schimbarea în funcție de plan. În dreapta e panoul verde al scorului: sus „AI visibility · Maple & Main”, apoi grila 10×10 și „41/100 · Weak”, scorul pe motoare (GPT-5.4 Nano 34, Gemini 3 Flash 48) și ștampila „Example · illustrative bakery and numbers”. Nota de sub panou rămâne.
- **„See where you stand”:** text în stânga, cardul cu răspunsul AI în dreapta. Întrebarea apare citată, cu cele 4 brutării pe rânduri numerotate. Ultimul rând, „Maple & Main Bakery · not mentioned”, e evidențiat cu un contur sau fundal verde foarte deschis, nu roșu. Nota „Illustrative example” rămâne.
- **„Know which page to edit”:** cele 3 puncte din raport stau într-o grilă de 3 coloane cu linii fine între ele (pe mobil, una sub alta). Lângă ele sau dedesubt e un bloc verde cu „$9 once”.
- **Pricing:** 3 coloane cu linii fine. Coloana de 9 $ e marcată cu bordură verde și buton primar, celelalte au butoane secundare. Prețurile sunt mari și tabulare. Nota de la final rămâne.
- **FAQ:** rânduri separate de linii fine, cu `+` care se rotește la deschidere, ca acum.
- **Modelele întrebate** (cerut de Vlad pe 2 dec.): grilă de 12 celule cu marca și numele fiecărui model (mărci Lobe Icons, MIT). Vlad extinde scanarea în altă sesiune, deci grila arată modelele întrebate după extindere.
- **Plată o dată** (cerut de Vlad pe 2 dec.): „No subscription. Nothing to cancel.”, cu un an desenat din 12 pătrate. Un abonament lunar le umple pe toate, raportul GEOX doar unul. Stă înainte de prețuri.
- **Close:** bloc verde pe toată lățimea coloanei, cu buton alb „Check my visibility for free”; gresia din footer urcă pe lângă el.
- **Footer:** linkurile și faptele de acum, text mic gri, cu linie fină deasupra.
- **Article (blog și compare):** fără foaie de hârtie. Text pe alb, max ~68ch, titlu pe două rânduri unde se poate. Tabelele au linii fine, iar butoanele „Copy” rămân.
- **Blog, compare index, thanks, sample/beat-them:** aceleași componente, fără elemente noi.

## Ce se șterge

Banda, sticla, umbrele de hârtie, înclinările, strălucirea de la încărcare, navy și auriul, fonturile Archivo și clasele moarte după rescriere (`vinyl-*`, `tape`, `paper`, `placard`, `ticket`).

## Constrângeri

- Contrast AA pentru tot textul. Focus vizibil (inel verde text de 2–3px). Formularul trebuie să meargă fără JS.
- Mobil (390px): formularul trebuie să înceapă în primul ecran, pentru că e acțiunea pentru care există pagina. Panoul scorului devine o bandă compactă între titlu și formular: grila 10×10 mică (~96–110px) în stânga, „41/100 · Weak” în dreapta și ștampila „Example” dedesubt. Scorurile pe motoare se ascund pe mobil, ca acum, iar lead-ul trece sub formular. Nu apare scroll orizontal.
- Fără em dash în textele noi din UI (regula lui Vlad). Nu introducem text nou, așa că nu apare problema.
- `DESIGN.md` și `.impeccable/design.json` se rescriu **la final**, din ce s-a construit, prin documenter-ul Impeccable. Contractul de direcție din `.impeccable/surfaces/site-src-pages-index-astro.md` se rescrie **înainte** de cod.

## Ordinea de lucru

1. Contractul de direcție din brief-ul landing-ului se rescrie de mână, din documentul ăsta. Direcția e aleasă de Vlad, deci nu mai trece prin ruleta Impeccable (`seed: none (pinned)`).
2. Se construiește **întâi doar hero-ul și masthead-ul**, cu fontul și culorile noi, iar Vlad vede capturile (desktop + mobil). Doar el poate spune dacă trece testele „nu e Ranketta în verde” și „nu e SaaS generic”.
3. După ce aprobă, se convertește restul paginii și celelalte pagini, apoi review Impeccable și `DESIGN.md`.

Între pașii 2 și 3, celelalte pagini pot arăta amestecat (același `geox.css`). E acceptabil, pentru că nu se face deploy până la final.

## Lăsat pe seama builder-ului

- Valorile exacte de spațiere și dimensiunile fonturilor pe breakpoint-uri, cu un singur ritm de spațiere.
- Ordinea exactă și durata decalajelor din animație, între limitele de mai sus.
- Cum se desenează semnul de 2×2 pixeli și favicon-ul.
- De unde se ia Geist: release-ul oficial `vercel/geist-font` sau `@fontsource-variable/geist`, copiat în `public/fonts/`, fără dependență runtime.

## Schimbări după faza 2 (2 dec., cerute de Vlad)

- **Hero:** panoul verde cu scorul a dispărut. Scorul e acum un fagure de 100 de hexagoane desenat direct pe pagină. Cele 41 aprinse sunt în verdele de bloc, iar cele stinse în culoarea liniilor fine. Cifra, verdictul și motoarele stau lângă fagure, iar gresia din colț se rărește în jurul lui.
- **Finalul:** butonul verde stă printre hexagoanele care urcă din footer, fără bloc verde.
