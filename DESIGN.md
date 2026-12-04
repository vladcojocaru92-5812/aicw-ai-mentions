---
name: MentionTally
description: "Free AI visibility check for small businesses: the product's own screens on a warm gray ground, white cards in a hairline frame, a dithered pixel sky behind the hero, a pale green highlighter on headlines and a forest green where you act."
colors:
  green: "#397e49"
  green-hover: "#2f6b3d"
  green-text: "#2e6a3c"
  mark: "#d9e9da"
  tag-amber: "#faf0dd"
  tag-amber-ink: "#7d520a"
  tag-violet: "#efebfb"
  tag-violet-ink: "#573c9e"
  tag-blue: "#e9effb"
  tag-blue-ink: "#2d4f97"
  ground: "#f6f6f5"
  surface: "#ffffff"
  panel: "#fbfbfa"
  sunk: "#efefed"
  ink: "#141414"
  prose-ink: "#262625"
  ink-2: "#646462"
  ink-3: "#a3a3a0"
  line: "#e6e6e3"
  line-2: "#d4d4d0"
  night: "#1b2838"
  night-line: "rgba(243, 239, 230, 0.16)"
  on-night: "#f6f6f5"
  on-night-2: "#c3ccd6"
  mark-night: "#6fb07f"
  error: "#b42318"
  mark-mint: "#a9d3b1"
  sky: "#49708c"
  sky-light: "#547a94"
  cloud: "#ece4d0"
  cloud-shade: "#bec0ba"
typography:
  display:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(42px, 4.4vw, 64px)"
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: "-0.04em"
  display-hero:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(44px, 9.1vw - 44px, 76px)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(32px, 3.6vw, 50px)"
    fontWeight: 500
    lineHeight: 1.06
    letterSpacing: "-0.035em"
  numeral:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(64px, 6vw, 88px)"
    fontWeight: 500
    lineHeight: 0.9
    letterSpacing: "-0.04em"
    fontFeature: "'tnum' 1"
  price:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "56px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "'tnum' 1"
  title:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "clamp(17px, 1.4vw, 20px)"
    fontWeight: 400
    lineHeight: 1.5
  body:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'ss01' 1"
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
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.55
  caption:
    fontFamily: "'Funnel Sans', system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "12.5px"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  month: "4px"
  tag: "6px"
  field: "8px"
  button: "10px"
  panel: "12px"
  card: "14px"
  window: "16px"
spacing:
  gutter: "12px"
  fragment: "20px"
  card: "32px"
  block: "64px"
  split: "72px"
  section: "120px"
components:
  pixel-sky:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.surface}"
    rounded: "{rounded.window}"
    padding: "clamp(32px, 5vw, 72px) 0 0"
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.green-hover}"
  button-ghost:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "48px"
  button-ghost-hover:
    backgroundColor: "{colors.ground}"
  button-ghost-on-night:
    backgroundColor: "{colors.night}"
    textColor: "{colors.on-night}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "48px"
  button-ghost-on-sky:
    backgroundColor: "transparent"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "48px"
  button-masthead:
    backgroundColor: "{colors.green}"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    padding: "0 20px"
    height: "44px"
  input-check:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 12px"
    height: "48px"
  input-order:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0 12px"
    height: "48px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  fragment:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.fragment}"
  step-window:
    backgroundColor: "{colors.ground}"
    padding: "28px 28px 0"
    height: "272px"
  tag-neutral:
    backgroundColor: "{colors.sunk}"
    textColor: "{colors.ink-2}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    padding: "0 8px"
    height: "22px"
  tag-amber:
    backgroundColor: "{colors.tag-amber}"
    textColor: "{colors.tag-amber-ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    padding: "0 8px"
    height: "22px"
  tag-violet:
    backgroundColor: "{colors.tag-violet}"
    textColor: "{colors.tag-violet-ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    padding: "0 8px"
    height: "22px"
  tag-blue:
    backgroundColor: "{colors.tag-blue}"
    textColor: "{colors.tag-blue-ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    padding: "0 8px"
    height: "22px"
  tag-example:
    backgroundColor: "transparent"
    textColor: "{colors.ink-2}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    padding: "0 8px"
    height: "22px"
  missing-chip:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    padding: "0 8px"
    height: "22px"
  assistants-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "24px 8px 22px"
  chat-bubble:
    backgroundColor: "{colors.sunk}"
    textColor: "{colors.ink}"
    padding: "12px 16px"
  action-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "12px 14px"
  action-row-first:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.surface}"
    rounded: "{rounded.button}"
    padding: "12px 14px"
  month-paid:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.month}"
  month-unpaid:
    backgroundColor: "{colors.sunk}"
    rounded: "{rounded.month}"
  night-window:
    backgroundColor: "{colors.night}"
    textColor: "{colors.on-night}"
    rounded: "{rounded.window}"
    padding: "clamp(72px, 7vw, 104px) 0 32px"
  model-tile:
    backgroundColor: "{colors.night}"
    textColor: "{colors.on-night}"
    rounded: "{rounded.button}"
    size: "40px"
---

# Design System: MentionTally

## Overview

**Creative North Star: "Show the Answer"**

MentionTally makes its case with its own screens. The page is a warm gray ground held in a 1200px column between two full-height hairlines, with a hairline ruled right across the page above every section. White product cards sit on it, each with one hairline, 14px corners and a soft offset shadow. Inside the cards are real pieces of the product: an AI answer that streams in and leaves the owner's brand out, the score assistant by assistant, the parts that make it up, the actions a report hands over, the file to paste. A fragment that illustrates the product is always shown as part of something larger. It fades out at the foot of its card, or a step card's ground-colored window crops it so only its top edge shows. The visitor's own result on the score page sits in closed panels, because nothing about real data should look cut off.

Ink is near-black, the second part of every headline sits on a pale green highlighter band, and data stays in ink and gray with muted pastel tags for categories. Saturated green belongs to action alone: buttons, links that take you somewhere, the focus ring. The only other colours on the page are the AI assistants' own marks, shown in their makers' colours. Every page ends in a window of night sky that holds the last call and the footer. Funnel Sans is the only face: weight 500 and tight (never past -0.04em) for headlines and numbers, 400 for reading. Density is calm: sections breathe at 120px, cards sit 12px apart, and motion happens once (the answer streams in, bars fill, a tally counts up) and then holds still.

The landing opens on a pixel sky: a rounded window inset 16px from the page edges, filled with a dithered three-colour raster of cumulus over blue, scaled up with hard pixel edges and drifting slowly sideways. The headline, the check bar and the lead sit on its clear upper sky in white, and the answer window rises out of its lower edge, tilted back in perspective.

This system fully replaces the retired "A Score You Can Count" world (white page, hex pixel score grid, hex tile floor, pixel separators, Funnel Display, headline words set in green), which the owner chose to drop. On 2026-12-04 the owner re-admitted pixels in two forms only: the dithered sky and its dither on the green buttons. The hex score, the hex floor, pixel separators and Funnel Display stay retired. On 2026-12-03 the owner also dropped the gray second headline tone, because it read too close to Peec AI, and pinned a screenshot with the highlighter band and a muted forest green button. It also rules out a hero split into copy beside a decorative figure. The site is light only (`color-scheme: light`). Every example is invented, uses reserved `.example` domains and is labeled as an example where it appears. No real client or real scan is ever shown.

**Key Characteristics:**
- Warm gray ground, a 1200px column inside a two-hairline frame, hairlines ruled across the full width between sections.
- White cards with one hairline, 14px corners and the soft Lift shadow.
- Illustrative fragments fade at a card's foot or are cropped by a step card's window; the visitor's own data sits in closed panels.
- Forest green only on actions; data in ink and gray, categories in muted pastel tags.
- A dithered pixel sky behind the hero, its clear upper part under the white headline, lead and note.
- Headlines in ink, weight 500, centered over what follows, their second part on the pale green highlighter band. The hero headline is the exception: white, left-aligned on the sky.
- AI assistants shown by their makers' marks in their makers' colours.
- A night-sky window closes every page: the last call and the footer.
- Invented, labeled examples only.

## Colors

Warm neutral grays around near-black ink, one forest action green, one pale highlighter green, three muted category pastels, and a night sky to close each page.

### Primary
- **Action Green** (#397e49): the fill of every primary button, including the masthead's "Free check", and the accent of native controls (`accent-color`). White text on it reads 4.9:1. Nothing the visitor cannot press is ever filled with it.
- **Pressed Green** (#2f6b3d): primary button hover only.
- **Link Green** (#2e6a3c): green that has to be read as text, or that marks where the keyboard is. Action links ("How the score works"), links in leads, plan copy, report contents and articles, the 2px focus ring and the input caret. 6.0:1 on the ground, 6.5:1 on white.
- **Highlighter Green** (#d9e9da): the band behind the second part of a headline, and the text selection. Ink on it reads 14.6:1. It is never a fill for data, tags, cards or buttons.

### Tertiary
- **Directory Amber** (#faf0dd, ink #7d520a): the tag for a cited page that is a directory or listing.
- **Competitor Violet** (#efebfb, ink #573c9e): the tag for a cited page that belongs to a competitor.
- **Category Blue** (#e9effb, ink #2d4f97): the third category tag, declared with the other two. No shipped page uses it yet.

All three pairs read above 6:1. They mark what kind of thing a data point is, never how good it is.

### Neutral
- **Warm Gray Ground** (#f6f6f5): the page, the masthead, the phone menu panel, the step cards' windows and the ghost-button hover. It is also the browser `theme-color`.
- **Card White** (#ffffff): cards, fragments, chips, inputs and the ghost button.
- **Panel Tint** (#fbfbfa): a half step off white for product chrome inside a card: the answer window's question rail, the missing-brand slot, the example band of a report card, the MentionTally column of the comparison table and article table headers. In the stylesheet it is written out as a literal value, not declared as a custom property.
- **Sunk Gray** (#efefed): the fill inside data. Neutral tags, chat bubbles, rank and position chips, bar tracks, unpaid months and inline code.
- **Near-Black Ink** (#141414): headings, interface text and data marks, such as bars, named-dots, paid months and the report's six tally squares. Also the rule above a table total, the first action in an action list and the ring of the featured plan.
- **Reading Ink** (#262625): article body text, a step softer than the headings above it.
- **Second-Tone Gray** (#646462): leads, card descriptions, labels, captions, table heads and inactive nav links. 5.5:1 on the ground.
- **Quiet Gray** (#a3a3a0): never used for text (2.5:1). Only the dashed outline of a missing brand, the ring of a not-named dot, the outline of the "not in this answer" chip, bullet markers, breadcrumb slashes and the order field's hover border.
- **Hairline** (#e6e6e3): the frame, section rules, card borders and row dividers.
- **Strong Hairline** (#d4d4d0): the ghost button's inset outline, the order field's border, FAQ and reading-page rules, the tracker's wall of tally squares and the scrollbar thumb.
- **Night** (#1b2838): the night window's fill under its raster and the raster's darkest colour; also the fill of the model tiles and the ghost button on the night. It replaced Closing Black (#161616) on 2026-12-04, when the near-black band was retired for the night sky.
- **Night Line** (rgba(243, 239, 230, 0.16)): the model tiles' ring, the hairline that opens the footer under a closing call, and the rule over the small print.
- **Band Ink** (#f6f6f5) and **Band Gray** (#c3ccd6): the call's labels, the footer's wordmark, labels and hovered links (Band Ink); leads, footer links and small print (Band Gray). Band Gray is tinted from the sky and holds 6.0:1 over the night's brightest cloud pixel (#33465c); the old #a8a8a4 read 4.1:1 there.
- **Night Mark Green** (#6fb07f): the wordmark's six green tiles in the footer, on the night (its seventh tile stays Mark Mint). Action Green does not read on the night.
- **Field Red** (#b42318): validation only. It marks the border of an invalid field and the note under the check bar when the address is missing. Nothing else is red.
- **Mark Mint** (#a9d3b1): the light tile of the wordmark and the favicon, and nowhere else.

Text selection uses Highlighter Green under ink text.

### Sky
The pixel sky's raster (`site/public/sky.png`, made by `site/scripts/sky.py`, a Bayer 8x8 ordered dither at 420x250) holds exactly these four colours. They live in the raster, not in the stylesheet; only Sky Blue is also written out, as the fill under the raster.
- **Sky Blue** (#49708c): most of the clear sky. White reads 5.3:1 on it.
- **Sky Light** (#547a94): the dither that lightens the sky toward the horizon. White reads 4.6:1 on a Sky Light pixel alone (5.3:1 on Sky Blue), so white text passes on every pixel of clear sky. It was #6087a1 (3.8:1) until a finish review on 2026-12-04.
- **Cloud Cream** (#ece4d0): the clouds. White text on it is unreadable (1.2:1), so no white text ever sits over a cloud.
- **Cloud Shade** (#bec0ba): dithered shading inside the clouds.

The night sky (`site/public/sky-night.png`, the `night` preset) holds its own four: Night #1b2838, Night Light #223248 (the dither, and the ghost button's hover on the night), Night Cloud #33465c and Night Cloud Shade #2b3c50, plus Cloud Cream stars.

### Named Rules
**The Green Means Act Rule.** Action and Link Green mark something the visitor can press or follow, and where the keyboard is. Data, headlines, tags, bars, scores, verdicts and decoration never use them. The wordmark's tiles are the one exception. Highlighter Green is the headline band and the selection only.

**The Quiet Data Rule.** Data is drawn in ink on Sunk Gray: bars, dots, position chips, months and tally squares. A category gets a muted pastel tag, and a neutral fact gets a Sunk Gray tag. A weak score is set in the same ink as a strong one.

**The No Alarm Rule.** A brand that an answer left out is shown as a dashed Quiet Gray slot on Panel Tint with a neutral "Not mentioned" tag, or as an outlined chip that says it is not in the answer. Red is kept for a form field the visitor has to fix.

**The Clear Sky Rule.** White text on the pixel sky sits over clear sky only, never over a cloud, at every width and every point of the drift. The hero's sky is anchored at its top and drifts at most 260px for this reason; both were measured against the text from 360px to 1920px wide. A new sky (another preset of `sky.py`) is measured the same way before text goes on it. Both sky blues hold 4.5:1 with white on their own, so the rule is about cloud, not the dither.

**The Night Rule.** On the night sky light text may sit over the dim clouds (6.0:1 or better over the brightest cloud pixel), but never over a star. Its stars sit only in the raster's top 14 rows (56px at 4x, 74px at 1920 wide), and the window's top padding always clears them; the drift is horizontal, so no star ever reaches text.

**The Makers' Colours Rule.** An AI assistant's own colours appear only on its own mark. That means the Assistants card under the hero (ChatGPT #0d0d0d, Claude #d97757, a four-stop Gemini gradient, Perplexity #20808d, Mistral #fa520f, Qwen #6950ef, DeepSeek #5786fe, Meta AI #9844ff) the model tiles on the night, and the orbit on the score page while a check runs. On the night OpenAI takes Band Ink and Perplexity a lighter #2fb3c4. These colours are never borrowed for data, UI or decoration.

## Typography

**Display Font:** Funnel Sans (with system-ui, sans-serif)
**Body Font:** Funnel Sans (with system-ui, sans-serif)
**Label/Mono Font:** ui-monospace, SFMono-Regular, Menlo, monospace, for files to paste and code only

**Character:** One grotesque for everything, with stylistic set 1 (`ss01`) on. Headlines and numerals are set at 500 and tight, and reading text at 400 and open. The face is self-hosted as variable woff2 (weights 400 to 600, latin and latin-ext subsets), and the latin file is preloaded.

### Hierarchy
- **Display** (500, clamp(42px, 4.4vw, 64px), 1.02, -0.04em, balanced): the page h1 on the reports page and the score page. 38px on phones.
- **Hero Display** (500, clamp(44px, 9.1vw - 44px, 76px), 1.06, -0.035em): the landing h1, white and left-aligned on the sky. It is sized so the first part ("Does your brand show up", 10.7em wide) holds one line and the marked part takes the next, two lines in all from 561px up: clamp(40px, 9.1vw - 8px, 72px) from 960px down. On phones the band runs inline and the longest word ("recommendations?", 8.1em) sets the size: min(40px, 11.8vw - 8px), 38px on a 390px phone.
- **Headline** (500, clamp(32px, 3.6vw, 50px), 1.06, -0.035em, max 22ch, balanced): section h2s and the h1s of index and article pages (article titles widen to 30ch). 32px on phones.
- **Numeral** (500, clamp(64px, 6vw, 88px), 0.9, -0.04em, tabular): the score. Beside it, the verdict sits in 17px 500 ink over "out of 100" in 14px gray.
- **Price** (500, 56px, 1, -0.04em, tabular): plan amounts in Ink, with "once" set beside them in 15px 400 gray. 44px in report-card heads, 48px on phones.
- **Title** (500, 19px, 1.25, -0.02em): card headings and the reasons row. Its relatives are report-card heads and index-list titles at 20px, plan names at 17px, article h3 at 21px, article h2 at 30px (25px on phones) and list heads at 26px.
- **Lead** (400, clamp(17px, 1.4vw, 20px), 1.5, max 56ch, Second-Tone Gray): the paragraph under a headline. Bold words inside it go to ink at 500.
- **Body** (400, 16px, 1.55): interface text and FAQ answers. Inside cards and fragments the copy steps down to 15px and 14px.
- **Prose** (400, 18px, 1.65, max 68ch, Reading Ink): article bodies. 17px on phones.
- **Fine** (400, 14px, Second-Tone Gray): notes under figures, captions, datelines and the check bar's promise.
- **Label** (500, 13px, Second-Tone Gray, sentence case, no tracking): the name of a figure, list, column or fragment ("Buyer questions", "Named across 12 answers", "On this page", the footer column heads).
- **Caption** (500, 12px): tags, table column heads and the "You" marker.
- **Wordmark** (600, 19px, -0.03em; 17px on phones), beside the hex rosette mark (20px in the footer). In the masthead it is 22px beside a 24px mark (19px beside a 20px mark from 800px down).

### Named Rules
**The Marker Rule.** A display or headline keeps all its words in ink and sets its second part on the Highlighter Green band by wrapping words already in it in a span (`.h-2`). From 561px up, the marked part takes its own line and the band hugs it (0.1em over, 0.06em under, 0.08em each side, pulled back so its text lines up with the line above); the band sits below the line above, so its descenders stay whole. On phones the band runs inline, line by line, starting 0.2em below the font's top for the same reason. On the dark band the marked part stays ink on the same pale band. No words are added just to make a second part. Article titles split at the first colon or full stop ("vs." does not count). A headline with no natural second part stays one tone ("Before you buy").

**The Tracking Floor Rule.** Headlines and numerals are weight 500 and never tracked tighter than -0.04em. The face ships 400 to 600, so nothing is set heavier than 600.

**The Counted Numbers Rule.** Every score, price, count, rank and table figure uses tabular numerals.

**The Label, Not Kicker Rule.** Only breadcrumbs may stand above an h1 or h2. A Label names a figure, list or fragment in sentence case. It is never an uppercase eyebrow over a section headline.

## Layout

**The frame.** A frame of min(1248px, 100% minus 32px) runs down the page as two 1px Hairline lines (on phones it widens to the screen minus 12px). It starts at the first sky window's top edge, 16px under the masthead and behind the sky, so neither the bar nor the sky's top meets a line. The content column sits inside it at min(1200px, 100% minus 96px), then at 100% minus 48px from 960px down and 100% minus 32px from 560px down. Each section opens with a 1px Hairline that runs across the full width of the window, through the frame. The page is a flex column at least one screen tall, so the footer sits at the bottom of short pages. The ground around the night window covers the frame, so the frame lines stop where the night begins.

**Rhythm.** Sections are padded 120px top and bottom (88px from 960px down, 72px on phones). A headline is followed by its lead at 20px, actions sit 32px below, and the grid of cards starts 64px below the head (48px on phones). Cards sit 12px apart everywhere.

**Section heads.** Every section head is centered over what follows (a headline on a sky is not a section head: the hero's, the closing call's, the inner pages' strip titles, the score page's domain and the thanks page's sit left on their skies): a marked headline (The Marker Rule), an optional lead, and optional actions centered as a row. A two-column split (1fr and 1fr, 72px apart, vertically centered) puts the headline, lead and a ghost action beside a working figure, the year of payments. That split is never used for the hero.

**The hero.** A pixel sky inset 16px from the page edges and 16px under the masthead, with 16px corners, padded clamp(32px, 5vw, 72px) at the top and nothing at the bottom. Inside it the content column lines up with the masthead's. The top row is a grid: the Hero Display headline (up to 820px) with the check bar 40px under it and the note 14px under that, and the lead in a 330px column at the top right, 16px down, all in white. Then, clamp(40px, 5vw, 72px) down, the answer window rises out of a stage clamp(300px, 33vw, 470px) tall whose bottom is the sky's lower edge, which crops it. Under the sky, the Fine note saying the example is made up sits right-aligned under the window's right edge, 10px down. On the ground below, 24px down, a centered Label (15px, balanced, so phones break it after "ask these") introduces the assistants, and 16px under it they sit in the Assistants card across the column; the section's hairline comes 56px after it (48px on phones). On a laptop the answer window's question, reply line and missing chip show above the fold. From 960px down the hero is one column (headline, lead, check bar, note) and the window sits flat. On phones the field and button stack and the answer column starts right under them.

**The bento.** A 12-column grid with 12px gaps. Cards span 7 and 5, 5 and 7, 4, 4 and 4 (the step cards), or 6 and 6 and 12 on the score page. Every card spans the full width from 960px down.

**Other grids.** The plans are three equal columns, and the report cards two, which share subgrid rows so their heads, examples and contents line up. The reasons are three columns inside one card, divided by hairlines. The FAQ is one 800px column. The closing block is 1.2fr and 1fr with a 72px gap, aligned at the bottom. All of these become one column from 960px down.

**Reading pages** (articles, the blog and comparison indexes) are a 760px column padded 72px over 120px. From 1180px up, an article with four or more sections puts its contents in a sticky 220px rail to the left of the text, 64px away, and the page widens to 1060px. Index pages also widen to 1060px and show two entries per row from 961px up.

**The masthead** is sticky, on the ground, 76px tall (64px from 800px down), with no rule at rest: once the page scrolls under the stuck bar a 1px Hairline shows under it (a `scroll-state(stuck: top)` container query; browsers without it keep a clean bar). Its content edges (`--mast-x`: max(48px, 50% minus 600px), 40px from 960px down, 32px from 560px down) are the sky's text column, so the wordmark's left edge sits over the headline's and the button's right edge over the column's right edge, at every width. It is a grid of 1fr, auto and 1fr: the wordmark (22px, 24px mark) at the left, Blog, Reports, Compare and Pricing in 17px Second-Tone Gray, 32px apart, going to ink on hover and when current, on the page's centre axis (the axis of the centred section heads), and the green "Free check" (44px) at the right. The equal side columns keep the links on the axis whatever the wordmark and the button measure; they keep at least 48px clear of both down to 801px. From 800px down the bar holds the wordmark, "Free check" (40px) and a 44px menu button whose drawn lines end on the content edge. The links drop down under the bar as a popover: a full-width ground-colored panel with the Lift, the links on the content edge in 17px ink, rows 56px tall with their text centred and Hairlines between them. The menu button turns into a cross, and Esc closes the menu.

**Breakpoints.** 1280px (below it the hero's answer window drops its rank column), 960px (the masthead's edges come in to 40px; two columns become one, the hero's lead drops under its headline, the answer window stops tilting, the hero and the still skies switch to the phone raster), 800px (the masthead's links move into a menu) and 560px (phone layout, the answer window loses its question rail, the masthead's edges come in to 32px). Wider rules apply from 561px (the marked part of a headline takes its own line), 961px (two-up index lists) and 1180px (the contents rail).

## Elevation & Depth

The system is hybrid. Tone does most of the layering (ground, Card White, Panel Tint, Sunk Gray), every surface edge is one hairline, and soft shadows mark the two heights a card can sit at. Every shadow is soft, offset downward and tightened with a negative spread. None of them glows or carries colour, and none is a hard offset.

### Shadow Vocabulary
- **Lift** (`box-shadow: 0 1px 2px rgba(20, 20, 20, 0.04), 0 8px 24px -12px rgba(20, 20, 20, 0.12)`): every card, the check bar, article answer cards, blockquotes, table containers, the phone menu panel, and an index row on hover.
- **Raise** (`box-shadow: 0 1px 2px rgba(20, 20, 20, 0.05), 0 32px 64px -32px rgba(20, 20, 20, 0.22)`): the hero's answer window and the featured plan only.
- **Fragment** (`box-shadow: 0 -1px 0 rgba(20, 20, 20, 0.02), 0 12px 32px -16px rgba(20, 20, 20, 0.14)`): a product fragment inside a card.
- **Button** (`box-shadow: inset 0 -1px 0 rgba(0, 0, 0, 0.18), 0 1px 2px rgba(11, 80, 43, 0.25)`, pressed `inset 0 1px 2px rgba(0, 0, 0, 0.2)`): the primary button's edge.
- **Ring** (`box-shadow: inset 0 0 0 1px #d4d4d0, 0 1px 2px rgba(20, 20, 20, 0.04)`): the ghost button's outline, drawn inside so it does not change the size. The score page's orbit tiles and the current question in the answer window take the same ring in Hairline.
- **Featured ring** (`border: 1px solid #141414; box-shadow: inset 0 0 0 1px #141414` plus the Raise): the plan the visitor is pointed to.
- **First action** (`box-shadow: 0 12px 24px -12px rgba(20, 20, 20, 0.5)`): the filled first row of an action list.
- **Focus** (`outline: 2px solid #2e6a3c; outline-offset: 3px`): every focusable element. The offset is 0 on the check field. On the night the ring turns Band Ink, because Link Green falls below 3:1 on Night. On a pixel sky the ring is white (the `.sky` base rule), because Link Green reads about 1.2:1 on Sky Blue; on the white cards and windows inside a sky it stays Link Green.

### Named Rules
**The Two Heights Rule.** Cards take the Lift and the featured plan takes the Raise. Example windows take the window shadow (a 0.5px dark ring, a close 2px shadow and a soft drop, tinted blue-gray, rgba(20, 30, 40)); the hero's answer window takes the same shadow with a longer drop (40px/80px, -32px spread). There is no other level.

**The Desktop Rule.** Every illustrative piece of the product is shown as a macOS window on a pixel sky, which is decoration only and never carries data. The mint Wallpaper gradient (`--wallpaper`) was retired on 2026-12-04 (owner): no green decoration is left. The hero's window sits on the moving hero sky, which crops it at its lower edge. Every other example window sits on a still sky (Pixel Sky, Still): step cards and free-check cards open on a sky window (272px, 312px for the free check, 248px on phones) holding a small window cropped at the hairline; the year figure and the tally sit whole on a small desk (32px of sky on every side, 16px on phones); report examples sit on a sky band. No text sits on these skies, only windows. A small window has 11px corners, a 36px bar on #fafaf9 with 10px traffic lights (#ff5f57, #febc2e, #28c840), a 12.5px gray title and, where the content is invented, the Example tag at its right. Traffic-light colours belong to the window chrome only. A closed white panel with a border on all four sides means real data, and is used only for the visitor's own result.

## Shapes

Gently rounded rectangles in a fixed ladder: 4px for month squares, 6px for tags and number chips, 8px for inputs, 10px for buttons and action rows, 12px for fragments, list boxes, chips, table containers and index rows, 14px for cards, article answer cards, the answer window, blockquotes and model tiles, and 16px for the pixel sky. A fragment at a card's foot rounds only its top corners. The chat bubble is 16px with a 4px corner at its lower right, pointing to the speaker. Lines are 1px everywhere: Hairline for structure, Strong Hairline for outlines and rules in reading pages, and ink for the rule above a table total.

Counting has its own small shapes. Squares count questions and charges (the year's months, the tally), filled ink dots mark a question where the brand was named and Quiet Gray rings mark one where it was not, and ink bars on Sunk Gray tracks show a share or a score. The wordmark is a rosette of seven hexagonal tiles with rounded corners and narrow joints, like a tiled floor: six Action Green and the lower right one Mark Mint (2026-12-04, the owner's pick from six hex-tile marks; it replaced the four squares). Hexagons live in the mark only: the hex score and the hex floor stay retired.

### Named Rules
**The One Dashed Line Rule.** A dashed outline marks a brand that an answer left out. Nothing else is dashed.

## Components

### Buttons
Solid, quiet and sized for a thumb.
- **Shape:** gently rounded (10px), at least 48px tall, 20px side padding, 16px at 500, never wrapping.
- **Primary:** white on Action Green with the Button edge shadow, wearing the sky's dither (`btn.png` from `site/scripts/button.py`, 4px cells like every sky): one row of light pixels above the text, then a wavy bank of dark pixels thickening downward that drifts sideways 4px a step, one 128px tile every 16s, still under reduced motion. Both are alpha over the button's own green, so light pixels never sit behind the text and dark ones only raise its contrast (6.4:1). Hover deepens to Pressed Green over 0.2s, and pressing sets the shadow inside. While a form sends, the button is disabled at 60% opacity with a progress cursor, and it wakes again if the visitor comes back.
- **Ghost:** ink on Card White with the Strong Hairline inner ring. Hover fills with the ground. Used for every secondary action and for every plan that is not featured.
- **Ghost on the night:** Band Ink on Night with a 1px inset ring of rgba(243, 239, 230, 0.4); hover fills Night Light (#223248).
- **Ghost on the sky:** the secondary action on a sky (the thanks page's "Back to home", the reports page's ghost action on its strip): white text on no fill, with a 1.5px inset ring of rgba(255, 255, 255, 0.85); hover fills rgba(255, 255, 255, 0.14).
- **Masthead:** the primary button at 44px with 20px padding and 16px text (40px, 14px padding and 15px text from 800px down).
- **Action link:** Link Green at 500 with no underline, underlined on hover ("How the score works").
- **Focus:** the 2px Link Green ring.
- **Groups:** actions sit in a wrapping row 12px apart. On phones each button takes the full width.

### Tags and chips
- **Tag:** 22px tall, 8px padding, 6px corners, Caption type. Sunk Gray with gray text for a neutral fact (a brand named instead, "Not mentioned"). Directory Amber or Competitor Violet for the kind of page cited.
- **Example tag:** transparent with a Strong Hairline inner ring, reading "Example". It sits at the top right of every invented figure.
- **Missing chip:** Card White, ink text, a Quiet Gray inner ring, reading "Maple & Main not in this answer". It is the answer's verdict for the owner, set at the top of the reply so it shows above the fold.
- **Assistants card:** the assistants buyers ask, under the hero: one white card across the column (1px Hairline, 14px corners, the Lift) of eight equal cells split by hairlines (the card's Hairline shows through 1px gaps). Each cell holds the mark in its maker's colour at 28px over its name at 17px 500, -0.01em, padded 24px 8px 22px (106px tall on desktop). From 960px down it is four cells by two rows; on phones two by four, each mark (26px) beside its name (16px) and left-aligned, so the marks line up down the card. It replaced the row of chips (label left, note right, chips in a row) on 2026-12-04.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** Card White.
- **Shadow Strategy:** the Lift. The hero window and the featured plan take the Raise.
- **Border:** 1px Hairline.
- **Internal Padding:** 32px (24px by 20px on phones). Bento cards are flex columns 28px apart: a short title and one line of copy (max 46ch), then the fragment.
- **Fragment:** the content of an example window: no border, radius or shadow of its own, padded 16px 18px 20px, 14px text. On the score page the same content sits in a closed `.flat` white panel (12px corners, Hairline on four sides) because it is the visitor's own data.
- **Flat panel:** the same panel closed on all four sides with 12px corners and no fade. It holds the visitor's own data on the score page and sits right under its heading.
- **Step card:** a card with no padding that opens on a sky window (272px, 312px with `.tall`, 248px on phones), padded 28px on three sides (20px on phones), closed by a Hairline at its foot. It holds a small window whose bar and top show and whose bottom is cropped. Below sit a short title and one line of copy, padded 24px 28px 30px (20px 20px 24px on phones), so the titles in a row line up. Used for the free check's four parts and the three things the repair report does.

### Inputs / Fields
- **Check bar:** a card 560px wide with 8px padding. The website field (48px, 17px text, no border of its own, 8px corners, Link Green caret) and the primary button sit in one row 8px apart. When the visitor arrives from a paid offer, a 14px 500 row above the field names the offer. Turnstile's box opens under the row only when it has to ask. On phones the field gains a Hairline border, and field and button stack with the button full width. An invalid address rings the bar in Field Red and turns the note below it Field Red at 500.
- **Order field:** 48px, a 1px Strong Hairline border on white, 8px corners and 17px text. Hover darkens the border to Quiet Gray, and an invalid entry (after the visitor has typed, `:user-invalid`) turns it Field Red. Its label sits above it in 14px 500.
- **Placeholder:** #737370 (4.8:1 on white).

### Navigation
- **Masthead:** described under Layout. Links go from gray to ink on hover or when current (`aria-current`).
- **Breadcrumbs:** 14px gray links that go to ink and underline on hover, separated by Quiet Gray slashes. They are the only thing above an article title. On a sky header they are white with a 55% white underline that turns solid on hover, and the slashes are 72% white.
- **Contents:** "On this page" in a white hairline box (12px) under the article head. From 1180px up it becomes a sticky rail with a Strong Hairline rule on its left. Entries are 14px gray and go to ink on hover.
- **Footer:** described under Night Window and Footer.

### Answer Window (signature)
The first viewport's proof: a laptop-sized macOS window showing an AI answer that leaves the owner out, rising out of the pixel sky. From 961px up it runs from 14% (at most 200px) in from the column's left to the column's right edge, and leans back with `perspective: 2400px` and `rotateX(9deg) rotateZ(-4deg)` from its top-left corner; the sky's lower edge crops it. From 960px down it sits flat and whole but for the 24px the sky's edge crops. The window has 14px corners and the sky's window shadow (a 0.5px dark ring, a 2px close shadow and a 40px/80px soft drop, blue-gray). A solid sidebar (#efeeed; a translucent one shows the sky as noise) runs its full height with 12px traffic lights at its top. Over the answer a 56px bar shows the title at 14px 600 with "Scan of mapleandmain.example" at 12px gray under it, and the Example tag at the right. The columns are 250px, 1fr and 300px; phones drop the sidebar and rank, and the lights move into the bar.
- **Question rail** in the sidebar: a 12px 600 label in Second-Tone Gray, then six questions at 13.5px, truncated. The current question sits on an 8% ink rounded row at 500, as a macOS sidebar selection. A filled ink dot means the brand was named on that question, and a Quiet Gray ring means it was not.
- **Answer:** the buyer's question as a right-aligned chat bubble (Sunk Gray, 16px 500), then a reply line ("AI assistant 1 · with web search") with the missing chip at its end. Then the answer's intro, a ranked list in a 12px Hairline box (Sunk Gray number chips, names at 15px, domains at 13px gray) and the dashed missing-brand slot.
- **Rank column:** a Label over a table of brands by mentions, with 6px ink bars on Sunk Gray tracks. The owner's row is set at 600 with a "You" marker, and a 12px gray note sits underneath.
- **Motion:** on load the answer streams in once. Each line arrives over 0.6s on the system ease (opacity from 0, 6px up, 3px blur), from 100ms for the question to 1900ms for the missing chip, and the bars fill over 0.9s at 1.5s. With reduced motion, everything is in place from the start.
- **Responsive:** the rank column hides below 1280px, where it would crowd the answer. The reply line never breaks; when the window is narrow the missing chip drops under it. On phones the question rail and the window title hide.

### Pixel Sky (signature)
A window of sky, 16px corners, inset 16px from the page edges. One base rule (`.sky`) holds the raster on a layer that runs max(118%, 1680px) wide (`--sky-w`), so the 420px-wide raster is 4x on a laptop, and covers the window, so it never runs short when the window is taller than the raster. The layer is drawn with `image-rendering: pixelated` over Sky Blue. A variant names its raster (`--sky`) and anchor (`--sky-at`, bottom by default); the hero's is `sky.png`, anchored at its top so the clear upper sky sits behind the text and the cloud mass behind the answer window. From 960px down the hero's sky is tall and narrow, so it takes its own raster, `sky-phone.png` (the `phone` preset, 240x360): drawn at 4x (960px wide) and anchored at the bottom, clear sky over its top 70% and a cloud bank in its bottom 30% (at most 432px), which sits behind the flat window and shows beside its lower half. At 960px the note ends 492px above the sky's bottom edge, so the bank never reaches white text; a taller hero shows Sky Blue above the raster. Every raster is a preset of `site/scripts/sky.py`, whose header comment is its provenance, and every preset is drawn at 4x so pixels match from sky to sky.
- **Motion:** the layer drifts left over 80s and back (alternate), at most 260px (The Clear Sky Rule), in 260 steps, about one CSS pixel at a time, so it repaints a few times a second instead of every frame. With reduced motion it holds still at its start.
- **On the sky:** text is white (Hero Display, Lead, and the check bar's note at 15px). White cards (the check bar) and the answer window sit on it as they do on the ground. An invalid address turns the note into a white tag (6px corners) with Field Red text at 500, because Field Red does not read on Sky Blue. Focus rings on bare sky are white (`.sky :focus-visible` in the base rule), because Link Green reads about 1.2:1 on Sky Blue; inside the white cards and the answer window they stay Link Green.
- **Still (example windows):** the desks (`.desk`), the step cards' windows (`.steps .frag-art`) and the report bands (`.report-frag`) are Sky Blue with `sky.png` on their own layer (`::before`, so `image-rendering` stays out of the windows), from its top-left at 4x (1680px wide) and with no drift: a page has one moving sky. From the top-left that raster is clear sky, so small surfaces show only the dither; the tall tally desk shows the cumulus behind its window's right and lower edges. From 960px down they take `sky-phone.png` from its top (960px wide, 1008px of clear sky before its bank), so no cut cloud runs down a narrow desk.
- **Strip (inner pages):** every inner page (reports, blog and compare indexes, articles, methodology, legal pages, the sample report) opens with `.strip-head > .sky.strip` (`sky-strip.png`, the `strip` preset, 420x90, clouds banked low right), inset 16px at the top and sides and padded clamp(32px, 4vw, 52px) over clamp(48px, 5.5vw, 76px) (28px over 36px on phones). It is anchored at 56% 100%, so the bank stays put across header heights of 320 to 450px. On it, left and white: breadcrumbs, the marked headline (max 26ch), the lead (56ch) and the Fine line (max 64ch). Measured on 13 pages at 13 widths (360 to 1920px) and 11 drift steps: no cloud behind white text. A primary button on a strip adds a 1px inset ring of 16% white and a deeper blue-gray shadow, so its edge holds on the sky. The score page reuses the strip.
- **Thanks page:** the whole content area is a sky window (`.received`, `sky.png`), inset 16px and 16px above the night: the white headline with its band, a white lead held to 34ch, and the ghost button on the sky. Like the hero it is anchored at its top from 961px up and at its bottom in one column, so phones see the low puff; at 34ch the lead clears the cloud mass at every width and drift.

### Score Card
The score as the product shows it. A 13px gray row names the brand on the left and says "Example" on the right when the data is invented. Below it is the Numeral with its verdict and "out of 100", then one row per assistant: name at 14px, value at 600 tabular, and an 8px ink bar on a Sunk Gray track. On the landing it stacks inside a fading fragment. On the score page it is a flat panel with the numeral left and the bars right, labeled "AI visibility · domain". While the check runs, the numeral shows an en dash in Strong Hairline and the bars give way to the orbit, centered in the panel from 961px: the two assistants the scan asks (ChatGPT and Perplexity) sit in the middle as 52px assistant chips with the Lift, and the other six from the Assistants card sit as 44px chips on a Hairline circle and turn round them once every 30s, their marks kept upright. A Strong Hairline ring goes out from the middle to the circle every 2.4s, and a 13px gray line under the orbit names the engines asked, so the orbit never claims that all eight are asked. The chips arrive once (0.6s, opacity and a 3px blur, ring chips 70ms apart). With reduced motion nothing travels: only the circle's ring fades in and out. The loop ends when the page reloads into the result. Once scored, the bars fill over 1.1s. On the score page the domain (white, with its band) and the lead sit on a strip sky, and the Score Card starts on that sky 120px above its lower edge (96px on phones) and runs onto the ground, whole, since it is the visitor's own result. Below 960px the cards keep to the sky's text column (100% minus 80px), so sky shows on both sides of the card where it overlaps.

### Fragment Tables
Ruled tables inside fragments: the parts of the score, the technical check, every question by assistant, and a side-by-side comparison with competitors. They are set at 14px with tabular numbers. Rows are divided by Hairline. Column heads are 12px gray. The first column is left-aligned and the values are right-aligned at 500, with softer values in gray at 400. A total row sits under a 1px ink rule at 600. A rank reads as a Sunk Gray position chip ("4th", 6px corners, 12px 600). A question where the brand was not named shows an outlined chip with an en dash and screen-reader text. Technical rows end in a 16px stroke icon, a tick or a circled i.

**Who the answers named** (score page, right under the Score Card, from real scan counts): the rank table with the five other brands named most, then a gray "N more named less often" row, then the owner's row with the "You" marker. The bar column takes half the table, so the gap between the most named brand and the owner reads at a glance. Other brands' names are kept for the paid report: a 10px Sunk Gray bar of varying width stands where each name would be, with "Name in the report" for screen readers. Nothing is blurred or faded. The copy above it gives the same counts in words.

### Action List
The actions a report hands over, in order. Each row is white with a Hairline border, 10px corners and 12px by 14px padding: a 14px 500 title, a 13px gray reason and an arrow at the end. The first row is filled ink with white text, a #c9c9c5 reason and the First action shadow. From the third row on, rows dim to 55%.

### Year Figure and Tally
Two ways of counting money and questions in squares.
- **Year figure:** a small window titled "Charges over a year" on a small desk, padded 0 28px 28px under its bar, with two rows: "Monthly tracker", twelve ink squares, "12 charges a year"; and "MentionTally repair report", one ink square and eleven Sunk Gray, "$9 once". The squares have 4px corners and 5px gaps, with an 11px axis of month initials below. On the reports page the tracker's twelve charges land one month at a time, 110ms apart, once the figure is 60% in view.
- **Tally:** a small window titled "Questions asked in a year" on a desk padded 40px 48px, padded 0 32px 32px under its bar. Each square is one question asked on one day, drawn on canvas at about 7px a cell, filled to 72%. The report's six squares are ink. The tracker's 9,125 are a wall in Strong Hairline that fills over 2.6s with an ease-out once 35% of it is in view, while its number counts up. A Fine caption sits under a Hairline.

### Plans and Report Cards
- **Plans:** three cards padded 32px with 16px gaps inside. Each has its name at 17px 500, the Price with "once", copy at 15px gray with its first words in ink 500, and a full-width button pinned to the bottom. The plan the visitor is pointed to carries the Featured ring, the Raise and the only primary button. The others take ghost buttons. On the score page an email card spans both offers, and the offer the visitor came from is the featured one.
- **Report cards:** two cards that share their rows. Each has a head (20px title, 44px price) over a Hairline, then a sky band (28px 32px) holding a small window titled for its example with the Example tag (an action list or a side-by-side table), then the contents as rows divided by hairlines (title at 500, description at 15px gray).
- **Reasons:** one card with three columns divided by hairlines, 19px titles and 15px gray text.
- **Comparison table:** a card with 15px rows ruled in Hairline. The MentionTally column sits on Panel Tint at 500, the tracker column is in gray, and row names are 160px wide in gray 500. On phones each row's name takes its own line with the two answers beside each other below it.

### FAQ
One 800px column under a centered headline. Rows are ruled in Strong Hairline and at least 64px tall, with the question at 17px 500 and a 20px gray chevron that turns 180 degrees when open (0.25s). The answer is 16px/1.6 gray, max 64ch. Native details and summary, no script.

### Night Window and Footer (signature)
The near-black band was retired on 2026-12-04. Every page ends in a window of night sky: a `.sky.night` variant of the Pixel Sky (`sky-night.png`, the `night` preset, 420x380, anchored at its top), inset 16px with 16px corners, on a strip of ground that hides the frame lines. It holds the page's closing call (a `slot="close"` section, outside `<main>` but still a named region) and then the footer. Its clouds are dim and fill everything under the top fifth, so a window of any height (473px for a footer alone on desktop, 1516px for the landing on a phone) ends on clouds. The Night Rule keeps its stars above the text.
- **Closing call:** padded clamp(72px, 7vw, 104px) at the top and left-aligned like the hero: a white headline whose marked part stays ink on the Highlighter Green band (max 720px), a lead in Band Gray, and the primary and ghost-on-the-night buttons, at the right from 961px and under the lead below that. On the landing a 13px Band Gray label "Asked with web search" sits over one row of 40px model tiles (Night, 10px corners, Night Line ring), each with the model's mark in its maker's colour and its name at 15px 500; Gemini adds "in reports" at 13px Band Gray.
- **Footer:** on the same night. Under a closing call it opens with a Night Line hairline; on a page without one it starts at the window's top (padded clamp(64px, 6vw, 88px)). On the left are the wordmark (Night Mark Green tiles and Band Ink type), one line in Band Gray and a row of 20px social marks (Facebook, X, Discord, Capterra) in Band Gray, 18px apart; the owner keeps them, and each becomes a link when its profile exists. Then come three link lists (Product, Compare with every comparison listed by the other tool's name, Legal), each under a Label in Band Ink, with 15px Band Gray links that go to Band Ink on hover. A Night Line rule closes it over 13px small print, the copyright left and "One brand per report · No subscription" right. The columns run 1.4, 0.8, 1.2 and 0.8, and collapse to two on phones. From 960px down the call is one column.

### Reading Pages
- **Header:** the strip sky (Pixel Sky, Strip): breadcrumbs, a marked headline, a lead and a Fine dateline ("Published · Updated · min read"), white and left-aligned.
- **Prose:** 18px/1.65 Reading Ink at 68ch. Headings are 30px and 21px at 500. Links are Link Green 500 with a 1px underline that thickens to 2px on hover. Ordered-list markers are ink 600 and bullets Quiet Gray. Blockquotes are white cards with the Lift at 19px 500. Inline code sits on Sunk Gray, and code blocks are white hairline boxes in 13px mono.
- **Article answer card:** a buyer question and an invented answer as a white card with the Lift. A 13px head row ("Buyer question" / "Example answer") sits over a hairline. The question is a right-aligned chat bubble, the answer is 16px with superscript citation numbers, and the sources sit in a hairline list with Sunk Gray number chips. A dashed missing-brand row on Panel Tint closes it, with the brand at 600 and the outcome in 13px gray.
- **Tables:** inside a white scroll container (12px corners, the Lift) that shows a soft shadow on the side still to scroll. The head row is on Panel Tint at 13px gray and the rows are ruled in Hairline. On phones each row stacks into a block with every value under its column name.
- **Free-check card:** an article ends, after the prose and before Related, in a white card (max 68ch) topped by a 72px sliver of the strip sky, still and at 4x (1680px wide, anchored bottom right), clipped by the card's corners. Under it, padded 24px 28px (20px on phones): a 20px 500 title "Does your brand show up in AI recommendations?", the 15px gray note "See your score here. No email or account needed." and the primary button "Get my free score" to the landing's check, full width on phones.
- **Index rows:** white rows with 12px corners and a Hairline border, 8px apart. On hover the border goes to Strong Hairline and the row takes the Lift. The whole row is the link. Each row has a 20px title, a 15px gray description and a 13px date or kind.

## Do's and Don'ts

### Do:
- **Do** keep all styling in `site/src/styles/mentiontally.css`, the single stylesheet imported once by `Base.astro`. Inline style is only for a dynamic custom property (`--t` stream delays, `--w` bar widths, `--i` month order).
- **Do** keep saturated green to actions: Action Green (#397e49) fills buttons, and Link Green (#2e6a3c) is for action links, the focus ring and the caret. Highlighter Green (#d9e9da) is the headline band and the selection.
- **Do** set a headline in two tones when its copy has a natural second part, with the gray span on words already there.
- **Do** center every section head over what follows. Headlines on a sky sit left: the hero, the closing call, the inner pages' strips, the score page and the thanks page.
- **Do** show the product through its own fragments. An illustrative fragment fades at a card's foot or is cropped by a step card's window. The visitor's own data sits in closed flat panels.
- **Do** label every invented figure with the Example tag or an "Example" line, put it on reserved `.example` domains, and add a Fine note saying the data is made up.
- **Do** draw data in ink on Sunk Gray, and give categories the muted pastel tags.
- **Do** use tabular numerals for every score, price, count, rank and table figure.
- **Do** end every page in the night window: the closing call where the page has one, then the footer.
- **Do** honor reduced motion: the answer stream, bar fills, the tally and the year figure show their final state, and the sky holds still.
- **Do** measure white text against a pixel sky at every width and drift position before shipping it (The Clear Sky Rule).

### Don't:
- **Don't** use green for data, headline text, tags, bars, scores or decoration; the Highlighter band behind a headline's second part is the one green a headline gets.
- **Don't** bring back the gray second headline tone: the owner dropped it on 2026-12-03 as too close to Peec AI.
- **Don't** colour a score, a verdict or a missing brand by status: no red for weak, no green for good.
- **Don't** use an em dash anywhere in the copy.
- **Don't** put an eyebrow or kicker above a headline. A Label names a figure, list or fragment, never a section.
- **Don't** show a real client, a real business or a real scan as an example.
- **Don't** track headlines tighter than -0.04em, set anything heavier than 600, or add a second typeface. Monospace is only for files to paste and code.
- **Don't** close an illustrative fragment as if it were real data, or fade or crop the visitor's real result.
- **Don't** borrow an AI assistant's brand colour for anything other than its own mark.
- **Don't** set text in Quiet Gray.
- **Don't** add a third shadow level, a coloured glow or a hard offset shadow.
- **Don't** add a second stylesheet, `<style>` blocks in components, or a CSS framework.
- **Don't** split the hero into copy beside a decorative figure.
- **Don't** bring back the retired world: a white page, the hex pixel score, the hex tile floor, pixel separators, Funnel Display or headline words set in green. Pixels come back only as the dithered sky and the green buttons' dither.
- **Don't** set white text over a cloud, smooth the sky's pixels, or paint a sky in CSS gradients: every sky is a raster from `sky.py`.
