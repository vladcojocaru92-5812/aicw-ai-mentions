---
version: 1
slug: "site-src-pages-index-astro"
primary_target: "site/src/pages/index.astro"
related_targets: ["site/src/pages/thanks.astro"]
---

# MentionTally landing (site/src/pages/index.astro)

Mode: Persuade. Visitor: a small business owner on a laptop or phone, checking whether AI recommends them. Action: leave website + email for the free score. Proof: a labeled illustrative example (Maple & Main Bakery, 41/100 Weak; missing from an example answer). The owner asked not to show Praxio or any real client. Copy: landing/landing-copy.txt, with the email form and "within a few hours" line. Payments not live: $9/$19 buttons lead to the same request form. Spec: docs/superpowers/specs/2026-12-02-mentiontally-redesign-design.md.

## Direction contract

THESIS: A score you can count. Your AI visibility is 100 pixels and you see exactly how many you earned. Refuses Ranketta's own grammar (blue hero block with a drifting chevron field, hatched dividers, dashboard screenshots) and the generic SaaS card grid.

OWN-WORLD: White page inside a 1200px column framed by 1px hairlines (#e4e7e4) with small "+" marks where section rules meet them. One committed green (#0b8043) owns a few large blocks: the score panel, the $9 price, the closing call. Pixels are square, on a strict grid: lit #86efac, unlit white at 14% on green, #e9eee9 on white. Funnel Display 500, tight tracking, headlines in two tones (second line #0b6b3a). Cards: 1px hairline border, 12px corners. Buttons 10px corners. Behind it all, a field of tiny hex tiles (~6px) laid outwards from the first screen's bottom-right corner and rising from the footer, thinning as they go; a few lit #86efac. Funnel Display / Funnel Sans.

STORY: The visitor sees a score made of pixels fill to 41 and understands AI scores businesses like theirs; sees an example answer where the brand is missing; reads what the $9 report fixes; fills the form.

FIRST VIEWPORT: Left: two-tone headline, lead, white form card (website, email, green button). Right: the green score panel, 10x10 grid filling to 41 once on load while the numeral counts up, then 41/100 Weak, per-engine scores, the Example stamp. Phones: headline, then a compact score strip (small grid + 41/100 Weak), then the form in the first screen.

FORM: Score made of pixels, chosen by the owner in conversation, seed: none (pinned) "ceva pe alb si cu ceva animatii de gen pixeli si culoare principala verde", "vreau modern, din cauza asta, mi-a placut ranketta.com", "da, haide" (to the pixel-score direction).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
