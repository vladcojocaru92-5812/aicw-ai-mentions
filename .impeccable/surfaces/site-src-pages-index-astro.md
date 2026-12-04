---
version: 1
slug: "site-src-pages-index-astro"
primary_target: "site/src/pages/index.astro"
related_targets: ["site/src/pages/thanks.astro","site/src/pages/score/[id].astro","site/src/layouts/Base.astro"]
---

# MentionTally landing (site/src/pages/index.astro)

Mode: Persuade. Visitor: a small business owner on a laptop or phone, checking whether AI recommends them. Action: enter a website for the free score (no email). Proof: a labeled illustrative example (Maple & Main Bakery, 41/100 Weak, the methodology's worked example: parts 30/34/100/10); an example AI answer that leaves the bakery out. No customers, logos, ratings or testimonials exist; none are shown. The owner asked not to show Praxio or any real client. Payments not live: $9/$19 buttons lead to the same check form. Redesign of 2026-12-03 covers the whole site page by page (owner: "Tot site-ul, pagină cu pagină"); the pixel/hex score grid and the hex floor are retired (owner chose to drop them).

## Direction contract

THESIS: Show the answer, not a mood. The product's own screens (an AI answer that leaves the owner out, the score model by model, the repair actions) carry the page at Peec AI's craft level. Refuses the pixel-score world it replaces and the split hero of copy beside a decorative figure.

OWN-WORLD: warm light-gray ground (#f6f6f5) inside a 1200px column framed by two hairlines, full-width hairlines between sections. The hero alone opens on a pixel sky (owner, 2026-12-04): a 16px-cornered window inset 16px from the page edges, a Bayer-dithered raster in Sky Blue #49708c, Sky Light #547a94 (white holds 4.5:1 on both blues), Cloud Cream #ece4d0 and Cloud Shade #bec0ba (site/scripts/sky.py), pixelated at 4x at every width (from 960px down its own phone raster, sky-phone.png, bottom-anchored with a cloud bank behind the flat window), drifting at most 260px over 80s; white text only over its clear upper sky. White product cards (1px #e6e6e3, 14px corners, soft offset shadow) holding real UI fragments. Near-black ink; every headline's second part on the pale green Highlighter band (#d9e9da). Action Green #397e49 only on actions: buttons, action links, focus. Data tags in muted pastels, never green. Funnel Sans everywhere, headlines 500 with tight tracking. A near-black closing band holds the last call and the footer.

STORY: the visitor sees an AI answer stream in and their kind of business left out, checks their own site for free, sees the score model by model, reads what the $9 report fixes, compares prices, acts.

FIRST VIEWPORT: under the masthead, the pixel sky. On it, left-aligned and white, a two-line headline (up to 76px; "in AI recommendations?" on the Highlighter band as the second line), the white check bar (field + green button) 40px under it and the note under that; the lead in white at the top right. The answer window (question rail | streamed answer with the missing chip | who got named, the last from 1280px up) rises out of the sky's lower edge, tilted rotateX(9deg) rotateZ(-4deg) in perspective and cropped by that edge; on a laptop its question, reply line and missing chip show above the fold. Under the sky, the "Illustrative example" note right-aligned under the window; on the ground a centered label over one white card of the eight assistants (eight cells; 4x2 from 960px down, 2x4 on phones with each mark beside its name). From 960px down one column (headline, lead, check bar, note) and the window sits flat; phones stack field and button and show the window's answer column.

FORM: product-screen landing in the reference's grammar; seed: none (pinned) "peec.AI", "doar ca noi folosim verde pe actiuni", "Răspunsul AI fără brand", "Renunțăm la el", "Tot site-ul, pagină cu pagină".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
