---
name: MentionTally
description: "Free AI visibility check for small businesses: a white page in a hairline frame, one committed green, and the score drawn as 100 hex pixels that a diagonal scan lights."
colors:
  bg: "#ffffff"
  ink: "#0b0f0c"
  ink-2: "#5b625d"
  line: "#e4e7e4"
  line-strong: "#c9cfc9"
  field: "#8c948e"
  green: "#0b8043"
  green-hover: "#096e3a"
  green-text: "#0b6b3a"
  green-tint: "#f1f7f2"
  on-green-2: "#e8f8ee"
  px-on: "#86efac"
  idle-pixel: "#d3dfd7"
  error: "#b42318"
typography:
  display:
    fontFamily: "'Funnel Display', 'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(40px, 4vw, 58px)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "'Funnel Display', 'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(32px, 3.4vw, 46px)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  numeral:
    fontFamily: "'Funnel Display', 'Funnel Sans', system-ui, sans-serif"
    fontSize: "72px"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.05em"
    fontFeature: "'tnum' 1"
  verdict:
    fontFamily: "'Funnel Display', 'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(26px, 2.4vw, 36px)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "'Funnel Display', 'Funnel Sans', system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(17px, 1.35vw, 19px)"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  prose:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.65
  fine:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.08em"
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  month: "3px"
  field: "8px"
  button: "10px"
  card: "12px"
spacing:
  sm: "12px"
  md: "16px"
  card: "24px"
  cell: "28px"
  hero-gap: "48px"
  block: "56px"
  column: "72px"
  section: "112px"
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.bg}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.green-hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "52px"
  button-ghost-hover:
    backgroundColor: "{colors.green-tint}"
  button-masthead:
    backgroundColor: "{colors.green}"
    textColor: "{colors.bg}"
    rounded: "{rounded.button}"
    padding: "0 16px"
    height: "40px"
  input-text:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 14px"
    height: "48px"
  card-paper:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  card-label:
    textColor: "{colors.green-text}"
    typography: "{typography.label}"
  pixel-lit:
    backgroundColor: "{colors.green-text}"
  pixel-idle:
    backgroundColor: "{colors.idle-pixel}"
  score-verdict:
    textColor: "{colors.ink}"
    typography: "{typography.verdict}"
  price-stub:
    backgroundColor: "{colors.green}"
    textColor: "{colors.bg}"
    padding: "28px"
    width: "220px"
  answer-missing:
    backgroundColor: "{colors.green-tint}"
    textColor: "{colors.ink}"
    padding: "14px 24px"
  model-mark:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    size: "52px"
  month-paid:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.month}"
  month-unpaid:
    backgroundColor: "{colors.line}"
    rounded: "{rounded.month}"
---

# Design System: MentionTally

## Overview

**Creative North Star: "A Score You Can Count"**

MentionTally draws a business's AI visibility as 100 hex pixels in a ten-by-ten grid, one per point. The earned ones are lit in Text Green and the rest stay a pale idle green-gray; on the landing the example's 41 lit pixels also draw its digits, 41. When the figure scrolls into view, a diagonal scan sweeps it once from the top-left corner and leaves the score lit. The figure sits straight on the white page, with no card or colored panel around it. Everything else exists to keep that mechanism legible: a white page, a content column held between two full-height hairlines, rules that meet the frame in small plus marks, cards with one hairline and 12px corners, and behind it all a floor of tiny pale hex tiles laid outward from the first screen's bottom-right corner and rising from the footer, thinning as they go. The score and the floor share one shape at two scales: the floor is texture, the pixels are the count.

The green is committed, not sprinkled. Its solid blocks are the primary buttons and the $9 stub on the repair ticket; beyond those it rings the featured price, and its darker Text Green lights the earned pixels and carries the second tone of each two-tone headline. The rest is near-black ink on white, sage-gray secondary text and hairlines. Density is calm: sections breathe at 112px, cards are few, surfaces are flat with one soft lift.

Confirmed rejections: the direct competitor's grammar (a colored hero block with a drifting chevron field, hatched bands between sections, dashboard screenshots); the generic SaaS grid of icon cards with gradients; a score shown on a green panel (tried and rejected by the owner); dark mode; and the retired "shop window after hours" world (navy glass, gold tape, paper sheets, Archivo), which this system replaces entirely. Where the build departs from the landing's original direction contract (square pixels on a green panel, a green closing block), this record follows the build.

**Key Characteristics:**
- White page, 1200px column, two full-height 1px hairlines at the frame, plus marks where rules cross them.
- The score as 100 hex pixels on the bare page: earned in Text Green, the rest idle, lit once by a diagonal scan when the figure comes into view.
- One committed green: buttons and the $9 stub as blocks, the featured ring; its darker Text Green for earned pixels and the second headline tone.
- Section separators drawn as a row of 6px squares, a few of them lit mint.
- Funnel Display headlines in two tones; Funnel Sans for everything read.
- A pale hex tile floor behind the first screen and the footer that clears around every text block.
- Every example is made up, on reserved `.example` domains, and labeled as an example.

## Colors

Ink on white with one committed green family and a mint kept for light and sparks.

### Primary
- **Committed Green** (#0b8043): the action and point color. Fills every primary button and the $9 stub on the repair ticket, and draws the 2px inset ring on the featured price column. White text on it reads at 5.0:1. Never a small scattered accent.
- **Pressed Green** (#096e3a): hover state of primary buttons only.
- **Text Green** (#0b6b3a): green that has to be read on white (6.6:1). The second tone of headlines, the lit pixels of the score (4.8:1 against an idle one), card labels (including "AI visibility" beside the score), links in prose, list markers, the FAQ plus icon, the answer-card position numbers, the focus ring and the text caret.
- **Green Wash** (#f1f7f2): the lightest tint. The "missing brand" row of an answer card, the ghost-button hover, blockquotes and code blocks in articles.

### Secondary
- **Spark Mint** (#86efac): light, not data. The flash every score pixel passes through as the scan crosses it, the few lit squares in the section separators, the fourth square of the wordmark, text selection, and sparks in the hex tile floor. Never text on white (1.4:1) and never a resting state of a counted shape.
- **On-Green Mist** (#e8f8ee): secondary text on a green block ("once" on the $9 stub), 4.6:1 on Committed Green.

### Neutral
- **Page White** (#ffffff): the only page background. No section sits on a dark or tinted band, and the score sits on it directly.
- **Idle Pixel** (#d3dfd7): an unearned pixel of the score, and every pixel while the figure waits for its scan (1.4:1 on white, so the whole grid reads). Set as `--idle-pixel` on the figure itself, not in `:root`.
- **Green-Black Ink** (#0b0f0c): headlines, body text, the score's verdict, footer links, the current masthead link, and the paid months in the year figure.
- **Sage Gray** (#5b625d): leads, descriptions, notes, inactive nav links, the "41/100" beside the verdict, engine names and the example stamp beside the score (6.3:1 on white).
- **Hairline** (#e4e7e4): the frame, rules, card borders, row dividers, unlit separator squares and unpaid months.
- **Outline Gray** (#c9cfc9): the ghost button's 1px inset outline and the scrollbar thumb.
- **Field Stroke** (#8c948e): the 1px border of text inputs (3.1:1 on white) and the ghost button's hover outline.
- **Invalid Red** (#b42318): functional only; the border of a form field that failed validation. Nothing else on the site is red.

### Named Rules
**The Points-Earned Rule.** Green counts, it never grades. A lit pixel is a point earned and an idle pixel is a point not earned; the verdict ("Weak") stays ink and its "41/100" Sage Gray, and no score, verdict or missing-brand row ever takes a status color (no red for bad, no green for good). The one exception to this palette is the year figure: its squares count charges, not points, so a paid month is filled in Green-Black Ink, an unpaid month in Hairline, and neither is ever green.

**The Committed Green Rule.** Green appears as buttons, the price stub, earned points and the second headline tone, never as confetti. If a new surface wants green, it must be something the visitor acts on or a count of points.

**The No Alarm Rule.** The brand that AI left out is marked with Green Wash and a dashed Text Green rule, never red. Red is reserved for an invalid form field.

## Typography

**Display Font:** Funnel Display (with Funnel Sans, system-ui, sans-serif)
**Body Font:** Funnel Sans (with system-ui, sans-serif)
**Label/Mono Font:** ui-monospace stack, for pasteable code in articles only

**Character:** A wide, slightly quirky grotesque for headlines and numbers, set tight, paired with its quieter sans sibling for reading. Both are self-hosted variable woff2 (weights 400 to 600, latin and latin-ext subsets), the latin files preloaded.

### Hierarchy
- **Display** (500, clamp(40px, 4vw, 58px), 1.04, -0.04em, balanced): the landing h1 only. From 961px up it breaks before "in AI recommendations?", whose last two words take the second tone. 34px and -0.035em on phones.
- **Headline** (500, clamp(32px, 3.4vw, 46px), 1.06, -0.035em, max 22ch, balanced): section h2s, article and index h1s. 30px on phones.
- **Numeral** (500, 72px, 0.9, -0.05em, tabular): the $9 on the repair ticket's stub (56px when the stub becomes a band at 960px). Price-list amounts use the same face at 52px (44px on phones), line-height 1, -0.04em.
- **Verdict** (500, clamp(26px, 2.4vw, 36px), 1.1, -0.035em): the score's one-word verdict ("Weak") in ink, with "41/100" on the same line in 14px Funnel Sans, Sage Gray, tabular. The score has no large numeral.
- **Title** (500, 20px, 1.2, -0.02em): h3s inside cards and articles. Larger relatives: article h2 at 28px (24px on phones), list heading 26px, post-list title 22px, thanks h1 34px.
- **Lead** (400, clamp(17px, 1.35vw, 19px), Sage Gray, max 54ch): the paragraph under a headline; strong words inside it go to ink at 500.
- **Body** (400, 16px, 1.55): interface text, FAQ answers, card copy.
- **Prose** (400, 18px, 1.65, max 68ch): article bodies; 17px on phones.
- **Fine** (400, 14px, Sage Gray): notes under figures, captions, the form's promise, dates.
- **Label** (600, 12px, 0.08em, uppercase, Text Green): the name of a card or figure.
- **Wordmark** (Funnel Display 600, 20px, -0.03em; 18px on phones).

### Named Rules
**The Two-Tone Headline Rule.** A display or headline sets its second part in Text Green by wrapping existing words in a span; words are never added to create a second tone. Article titles split automatically at the first colon or sentence end ("vs." does not count). A headline with no natural second part ("Before you buy") stays one tone.

**The No-Kicker Rule.** Nothing stands above an h1 or h2. A section opens with its headline. The Label style names a card or figure that has no heading of its own ("AI visibility", "Repair report", "Price list", the form's "Repair report request · $9"), uses only text that already exists, and never sits above a section headline.

**The Counted Numbers Rule.** Every score, price, count and table figure is set with tabular numerals.

**The No Em Dash Rule.** Copy never uses an em dash. Split with a full stop, a comma, a colon, or the middle dot the system already uses ("Example · illustrative bakery and numbers", "Repair report request · $9").

## Layout

**The frame.** A frame of min(1248px, 100% minus 32px) runs the full page height as two 1px Hairline lines (on phones under 560px it widens to the screen minus 12px). The content column sits inside it at min(1200px, 100% minus 96px), then 100% minus 48px at 960px and 100% minus 32px at 560px. Every horizontal rule that meets the frame ends in an 11px plus mark (#aeb5af strokes). The page is a flex column at least one screen tall, so the footer sits at the bottom of short pages.

**Section rhythm.** Landing sections pad 112px top and bottom (80px at 960px and below). Each section opens with a pixel separator instead of a hairline: a row of 6px squares on a 10px pitch, drawn in Hairline, with three to five squares lit in Spark Mint at fixed offsets that alternate between odd and even sections. Within a section, a headline is followed by its lead at 20px, and figures sit 48 to 56px below.

**The hero.** Two columns at 1.3fr / 1fr, 48px apart, padded 80px over 96px: headline, lead and form card on the left; on the right, top-aligned with the headline, the score figure and its note. The score figure is itself two columns (pixels 1.7fr, facts 1fr, 24px apart, centered on each other). At 960px the hero stacks and the score figure caps at 460px.

**Other grids.** Two-column sections split 1.05fr / 1fr with a 72px gap; the FAQ splits 1fr / 1.6fr. The repair ticket is three equal items plus a 220px stub; the price list is three equal columns; the model grid is six columns (four at 960px, three at 560px). All collapse to one column at 960px.

**Phones (560px and below).** The hero reorders so the action starts on the first screen: headline, lead, then the form (button full width), then the score as a strip (pixels 1.3fr beside the label, name, verdict and stamp; engine scores hidden), then the note. No horizontal scroll at 320px.

**Reading pages** (articles, blog and comparison indexes, the sample report) are a single 760px column padded 72px over 112px: a header block closed by a hairline, then prose at 68ch. No cards around the text.

**The closing call.** The landing ends with two columns padded 112px, standing inside the hex tiles that rise from the footer: on the left a two-tone headline, a lead, the primary button and a ghost button to the methodology; on the right the orbit figure. The orbit is drawn in hairlines on white: the MentionTally mark in a circle on a flat Green Wash disc, two dashed Outline Gray rings, and around it the marks of six assistant makers in ink (Perplexity, Anthropic, Google Gemini, OpenAI and Microsoft on the outer ring, Google smaller on the inner one), each joined to the centre by a spoke along which one Spark Mint dot travels. No gradient, no glow, no shadow. The marks show the assistants buyers ask, by the owner's choice; the caption says which models the free check and the paid reports really ask. One column on phones. It is not a green block.

**The paid reports page** (`/reports/`) opens with a pitch beside the tally card: one small Sage Gray square per question asked on one day, 125 to a row, six for the repair report against 9,125 for a tracker asking 25 prompts daily; the large field fills once when it comes into view while its number counts up. Below it: the two report tickets (the $19 stub is white with ink, so the green stub stays the $9 one), three reasons under an ink rule separated by hairlines, a three-column comparison table in a card, and a hairline list with small ink squares beside the year figure, whose twelve charges land month by month.

**The masthead** is sticky, white, 68px tall (60px on phones), closed by a hairline with plus marks. On phones under 560px it holds the wordmark, the "Free check" button and a 44px menu button; the three links drop down under the bar as a white panel with hairlines between them, and the menu button turns into a cross. **The footer** is white, under a hairline with plus marks: the wordmark, one line on what the site sells and four gray social marks on the left, then three link lists (Product, Compare with every comparison page by the other tool's name, Legal), each under a Label; a hairline closes it over the small print in 13px Sage Gray. Two columns on phones.

## Elevation & Depth

Surfaces are flat. Depth comes from one hairline and, on a handful of objects, one soft lift. The score has no surface at all: the pixels and their facts sit on the page. Green blocks carry no shadow; their color is their weight. The hex tile floor is a canvas drawn behind everything (z-index -1); cards and the score sit on top of it, and the floor leaves a clear margin around every text block.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 1px 2px rgba(11, 15, 12, 0.04), 0 12px 32px -16px rgba(11, 15, 12, 0.18)`): the landing answer card, the year figure, the repair ticket, the price list and the model grid.
- **Slip** (`box-shadow: 0 1px 3px rgba(11, 15, 12, 0.06)`): the request form only, in place of the Lift.
- **Ghost outline** (`box-shadow: inset 0 0 0 1px #c9cfc9`, hover `inset 0 0 0 1px #8c948e`): the secondary button's border, drawn inside so it does not change size.
- **Featured ring** (`box-shadow: inset 0 0 0 2px #0b8043`): the $9 column of the price list.
- **Focus ring** (`outline: 2px solid #0b6b3a; outline-offset: 3px`, 1px offset on inputs): every focusable element.

### Named Rules
**The One Lift Rule.** The Lift is the one shadow for cards and figures; only the request form takes the smaller Slip. A new card either takes the Lift or stays flat with its hairline; no other blur, no colored glow, no stacked elevation levels.

## Shapes

Two counted shapes, each with one meaning. Points are hexagons: the score is 100 pointy-top hex pixels in a 10 × 10 grid on a square 16-unit pitch, with no row offset; each pixel is 14 × 15 units in its 16 × 16 cell, so a thin white seam separates neighbors. Everything else on a grid is a square: the section separators (6px, sharp), the months of the year figure (3px corners), and the wordmark's 2×2 mark (three Committed Green squares, one Spark Mint square bottom right). The hex tile floor repeats the score's shape far smaller (radius 3.4px, drawn at 86%), in offset rows and pale tones, so it reads as texture, never as a count.

Containers round gently: cards at 12px, buttons and model marks at 10px (not pills), inputs and code blocks at 8px. Lines are 1px Hairline everywhere: the frame, rules, card borders, dividers between ticket items and price columns, FAQ rows, the rule above the engine scores. Two lines carry meaning: the answer card's missing-brand row opens with a 1px dashed Text Green rule, and table headers in articles sit on a 1px ink rule.

### Named Rules
**The Hex Pixel Rule.** A hexagon counts only inside the score, and the score is always exactly 100 pixels, ten by ten: the number of lit pixels is the score. On the landing the 41 lit pixels also draw the digits 41. The floor's tiles stay small and pale; the score's pixels stay solid Text Green or Idle Pixel.

## Components

### Buttons
Solid, unfussy, sized for a thumb.
- **Shape:** gently rounded (10px), 52px tall, 22px side padding, Funnel Sans 500 at 16px.
- **Primary:** white text on Committed Green. Hover deepens to Pressed Green over 0.2s. While the form sends, the button is disabled at 60% opacity with a progress cursor, and wakes again if the visitor comes back.
- **Ghost:** ink text on transparent with the 1px Outline Gray inset; hover fills Green Wash and darkens the outline to Field Stroke. Used for every non-featured offer and for "Back to home".
- **Masthead:** the primary button at 40px tall with 16px padding and 15px text (14px and 12px padding on phones), never wrapping.
- **Focus:** the 2px Text Green ring.

### Card Label
- **Style:** Label type (12px, 600, uppercase, 0.08em) in Text Green.
- **Use:** names the card or figure it heads, either inline at the top (the form, the score) or as a header row closed by a hairline (repair ticket, price list). The form shows no label for the free check; choosing a paid offer shows one ("Repair report request · $9", "Beat Them request · $19").

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Page White.
- **Shadow Strategy:** the Lift; the request form takes the Slip (see Elevation & Depth).
- **Border:** 1px Hairline.
- **Internal Padding:** 18px 20px for the form (18px on phones), 24px for the answer card, 28px for ticket items and price columns (20px on phones), 32px on the thanks card.

### Inputs / Fields
- **Style:** 48px tall, 14px side padding, 1px Field Stroke border, 8px corners, white, 16px text (never smaller, so phones do not zoom). Placeholder in a mid gray (#6b736d, 4.9:1). Labels above in 14px 500 ink.
- **Hover:** the border darkens to Sage Gray.
- **Focus:** the border turns Text Green with the 2px ring at 1px offset; the caret is Text Green.
- **Error:** after the visitor has interacted (`:user-invalid`), the border turns Invalid Red.
- **Layout:** the website field and the button on one line in the form card, 12px apart and both 52px tall, with the one-line promise 10px below in 14px Sage Gray; one column on phones, with the button full width. Turnstile's box is drawn only when it has to ask, between the field and the promise.

### Navigation
- **Masthead:** wordmark left (2×2 square mark plus "MentionTally"); right, "Blog" and "Pricing" in 15px Sage Gray that turn ink on hover or when current, then the green masthead button "Free check". 28px between items, 14px on phones.
- **Footer:** link lists in 15px ink (underlined on hover) under a Label each, 10px between links; social marks 20px in Sage Gray, 18px apart, links only once the profile exists; small print 13px Sage Gray, name left and facts right.

### Score Matrix (signature)
The mechanism made visible, drawn straight on the page. Left, an SVG (viewBox 160 × 160) of 100 hex pixels in a 10 × 10 grid: one pointy-top hexagon path (`#score-pixel`) reused at x × 16, y × 16. Lit pixels are points earned, in Text Green; the rest are Idle Pixel. The score is the count of lit pixels, and on the landing the 41 lit pixels also draw the digits 41. Right, the facts in a column 14px apart: the "AI visibility" label over the business name (15px 500 ink); the verdict "Weak" in the Verdict style with "41/100" beside it; engine scores (14px, names in Sage Gray, values tabular ink) under a Hairline rule; and the stamp "Example · illustrative bakery and numbers" in 13px Sage Gray. A Fine note sits below the figure.
- **Scan:** once 40% of the figure is in view, a diagonal scan sweeps it a single time from the top-left. Every pixel runs a 430ms ease-out keyframe from Idle Pixel through Spark Mint (at 35%) to its final color, starting at x × 65ms + y × 32ms, so the sweep takes about 1.3s. Until then every pixel waits in Idle Pixel, so the figure never gives the score away early. There is no scale pop and no count-up. Without JavaScript or with reduced motion, the figure shows its final state.
- **Phones:** a strip below the form, pixels left, facts right, engine scores hidden.

### Pixel Separator (signature)
A row of 6px Hairline squares on a 10px pitch across the column (frame width minus 24px), centered on the top edge of each section, with a few squares lit in Spark Mint at fixed positions. It replaces the hairline between sections; plus marks still meet the frame at both ends.

### Hex Tile Floor (signature)
Two canvases drawn by the base layout. On long landing pages, one covers the first screen and is laid from its bottom-right corner on load; on every page, one rises from the top of the footer (500px tall, 300px on reading pages) and is laid when it scrolls into view. Tiles thin with distance (probability falls as (1 - d)^1.8) and appear over about 1.8s, nearest first; they only ever appear, never move. Every heading, paragraph, list item, definition list, FAQ summary and button, and the score's pixels and head, clears its own patch: no tile within 10px, thinning over the next 28px. Tones run from near to far: first screen #b2d8be, #cbe4d2, #deede2; footer, laid fuller, #a3d9b3, #c2e6cc, #dcf0e1. About 2.5% of the nearer tiles are sparks (#86efac on the first screen, #4ade80 at the footer). Reduced motion draws the final floor at once.

### Answer Card
A buyer's question and what the model answered. A Hairline-bordered white card (12px corners, 24px padding, 16px on phones): a 13px Sage Gray head row ("Buyer question" / "Example answer") over a hairline; the question in curly quotes at 18px 500; optionally the answer text with superscript citation numbers; a numbered list whose positions are 22px Funnel Display numerals in Text Green, each row ruled in Hairline; and, flush to the card's edges, the missing-brand row in Green Wash under a dashed Text Green rule, the brand in ink 600 and the outcome ("not mentioned", "named and cited") in Text Green. On the landing it takes the Lift; in articles it stays flat.

### Repair Ticket and Price List
- **Ticket:** a white card with the "Repair report" header row, three equal items divided by hairlines (title in Title type, text 15px Sage Gray), and a 220px Committed Green stub with "$9" in the Numeral style over "once" in On-Green Mist. On narrow screens the items stack and the stub becomes a horizontal band.
- **Price list:** a white card with the "Price list" header row and three columns divided by hairlines: name, a 52px tabular amount, a line of copy, and a button pinned to the bottom. The $9 column carries the Featured ring and the only primary button; the others use ghost buttons. A 15px 500 note closes the card under a hairline.

### Model Grid
Twelve cells in one Hairline-ruled block (1px gaps over a Hairline background, 12px outer corners, the Lift). Each cell centers a 52px Hairline-bordered square (10px corners) holding the model's mark at 26px in ink (Lobe Icons, MIT, monochrome via currentColor), then the name in 15px 500.

### Year Figure
"No subscription" drawn as two rows of 12 squares, one per month, on a white card: the monthly tracker fills all twelve, the MentionTally report fills one. Paid months are Green-Black Ink, unpaid months Hairline, 3px corners, 5px gaps; a month-initial axis in 11px Sage Gray runs below. This is the one counted figure whose filled cells are not green, by rule: they count charges, not points.

### FAQ
Rows divided by Hairline, 64px minimum height, question in 18px 500 with a 22px Text Green plus that rotates 45° to an × when open (0.25s). The answer is 16px Sage Gray, max 62ch. Native details/summary, no script.

### Reading Pages
- **Header:** headline in two tones, lead, and a Fine dateline, closed by a hairline at 40px.
- **Prose:** 18px/1.65 at 68ch; h2 at 28px and h3 at 20px in Funnel Display; links in Text Green 500 with a 1px underline that thickens to 2px on hover; ordered-list markers in Text Green 600; blockquotes as Green Wash cards with a Hairline border.
- **Tables:** 15px tabular rows ruled in Hairline under an ink-ruled uppercase header row; wide tables scroll inside their own container at 600px minimum.
- **Code:** the only monospace, 13px/1.5 on Green Wash with 8px corners, for files the reader pastes.
- **Index lists:** flush rows divided by hairlines; 22px Funnel Display titles that turn Text Green and underline on hover, a 16px Sage Gray description, a 14px date.

## Do's and Don'ts

### Do:
- **Do** keep all styling in `site/src/styles/mentiontally.css`, the single stylesheet, imported once by the base layout. Inline style is allowed only for a dynamic custom property (each score pixel's scan delay `--delay`).
- **Do** draw the score as 100 hex pixels, ten by ten, straight on the white page, lit pixels in Text Green (#0b6b3a) and the rest in Idle Pixel (#d3dfd7).
- **Do** keep solid green blocks to the buttons and the $9 stub, and use Text Green (#0b6b3a) for any green that must be read on white.
- **Do** fill paid months in the year figure with ink (#0b0f0c), never green: those squares count charges, not points.
- **Do** set every headline in two tones when the existing copy has a natural second part, with the span on the words already there.
- **Do** make every example up, put it on reserved `.example` domains, and label it where it appears (the score stamp, "Example answer", a caption under the figure).
- **Do** open each landing section with the pixel separator and end each rule at the frame with a plus mark.
- **Do** keep the form starting on the first phone screen: headline, lead, form, and only then the score strip.
- **Do** honor reduced motion by showing every animated element in its final state.

### Don't:
- **Don't** use an em dash anywhere in the copy.
- **Don't** put an eyebrow or kicker above a headline; a Label names a card or figure, never a section.
- **Don't** show a real client, real business or real scan on the site; examples are invented and labeled.
- **Don't** put the score on a card or a green panel, or color the verdict, its "41/100" or a missing brand by status: no red for weak, no green for good.
- **Don't** set Spark Mint (#86efac) as text on white or as the resting color of anything counted.
- **Don't** add a second stylesheet, `<style>` blocks in components, or a CSS framework.
- **Don't** separate sections with hatched bands, solid color strips or dark bands.
- **Don't** build a hero around a dashboard screenshot, a colored hero block or a drifting background field of chevrons or dots.
- **Don't** use a grid of icon cards with gradients, or any shadow other than the Lift.
- **Don't** let floor tiles sit under text, or use a hexagon to count anything outside the score.
- **Don't** bring back navy glass, gold tape, paper sheets or Archivo.
