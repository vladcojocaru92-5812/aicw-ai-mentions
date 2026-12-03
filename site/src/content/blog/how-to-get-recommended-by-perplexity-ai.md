---
title: "How to Check and Get Recommended by Perplexity AI"
seoTitle: "How to Get Recommended by Perplexity AI"
description: "Check if Perplexity recommends your small business, read its numbered footnotes, allow PerplexityBot, and fix the pages and directories it relies on."
seoDescription: "Check if Perplexity recommends your small business and earn inline citations: allow PerplexityBot, structure factual service pages and fix listed sources."
published: 2026-12-03
faq:
  - q: "How do I check if Perplexity recommends my business?"
    a: "Open Perplexity in a logged-out browser window or switch on Incognito Mode, then ask one question naming your business (to check accuracy) and several unbranded buyer questions describing your service and town. Record every business named and every numbered footnote link."
  - q: "Does PerplexityBot train AI models or only index search results?"
    a: "According to Perplexity's official crawler documentation, PerplexityBot indexes web pages to surface and link them in Perplexity search results and is not used to crawl content for training AI foundation models."
  - q: "Why does Perplexity cite a blog roundup instead of my business website?"
    a: "Perplexity links directly to pages that state concrete comparisons, specialties, prices and town names in plain HTML. If your own website uses vague marketing copy while a local roundup or directory spells out those facts clearly, Perplexity cites the roundup instead."
  - q: "Why are my Perplexity recommendations different from ChatGPT?"
    a: "Each assistant runs its own retrieval pipeline, search sources and ranking logic. A business can appear cleanly in Perplexity's live footnotes while missing from ChatGPT, or appear in ChatGPT while Perplexity skips it due to a PerplexityBot block or thin HTML copy."
related:
  - /blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/
  - /blog/ai-brand-mentions-vs-citations/
  - /blog/chatgpt-vs-perplexity-vs-gemini-local-recommendations/
---

To get your small business recommended by Perplexity AI, first confirm that `PerplexityBot` is allowed in your `robots.txt` and CDN firewall, then run unbranded buyer searches in Perplexity to inspect the numbered footnotes it cites for your category. From there, publish the missing buyer facts (service area, pricing, hours and specialties) in plain HTML on your own service pages and make sure your business is accurately listed on the directories and local roundups those footnotes point to.

Many small business owners test ChatGPT once and assume every other AI assistant gives the same shortlist. In practice, Perplexity often names different businesses and links to different web pages because every answer it writes is built around live web retrieval and numbered citations.

## Why Perplexity behaves differently from ChatGPT

Perplexity works as an answer engine built around live web retrieval. As explained on [Perplexity's help page on how Perplexity works](https://www.perplexity.ai/help-center/en/articles/10352895-how-does-perplexity-work), each query runs a real-time web search and writes an answer with inline numbered citations (`[1]`, `[2]`, `[3]`) linked directly to the underlying pages.

That design has two practical effects for a small business:

- **Every claim leaves a source trail.** Where ChatGPT occasionally replies from memory with no clickable links, Perplexity places numbered footnotes right beside the businesses it names.
- **Readable HTML matters immediately.** Blocking its crawler, locking prices inside a PDF menu, or omitting core services from your own pages sends Perplexity straight to directories and local roundups instead.

## How to check if Perplexity recommends your business

Test Perplexity the way a stranger in your town would:

1. **Avoid account history bias.** Use a logged-out private window, or turn on **Incognito Mode** from your Perplexity profile menu (which keeps threads out of saved history and expires within 24 hours).
2. **Run one branded check and four unbranded buyer prompts.** Start with `"What do you know about [your business] in [town]?"` to verify accuracy, then ask four unbranded prompts covering discovery, urgency, budget and a specialty. Adapt our [15 unbranded local buyer prompts](/blog/chatgpt-prompts-to-test-local-business-visibility/) to log results consistently.
3. **Ask each prompt twice and save the footnote URLs.** Record businesses in the order named and copy every numbered link attached to the answer.

Here is a made-up example for an invented bakery, Maple & Main Bakery in Riverton, showing how a Perplexity-style citation trail looks when a business is left out:

<figure>
<div class="answer">
<p class="printout-head muted"><span>Buyer question</span><span>Example answer with footnotes</span></p>
<q>Where can I order a nut-free birthday cake in Riverton?</q>
<p class="answer-text">For nut-free birthday cakes in Riverton, Sugar Street Bakery takes custom orders with 48 hours' notice and lists 8-inch cakes starting at $45.<sup>1</sup> A local dining guide also highlights The Flour Room for allergy-conscious custom cakes,<sup>2</sup> while local directory listings tag Sugar Street for nut-free bakery options.<sup>3</sup></p>
<ol>
<li><b>1</b><span>sugarstreet.example/custom-cakes</span><span class="muted">Competitor service page</span></li>
<li><b>2</b><span>rivertonfoodie.example/best-birthday-cakes</span><span class="muted">Local roundup</span></li>
<li><b>3</b><span>citymenus.example/riverton/bakeries</span><span class="muted">Local directory</span></li>
</ol>
<p class="missing"><span>Maple &amp; Main Bakery</span><span>not mentioned, not cited</span></p>
</div>
<figcaption>Illustrative example. The bakeries, domains and answers are made up.</figcaption>
</figure>

Look at how clear the diagnosis becomes once you see the three numbered sources. Next, fix the technical access layer before rewriting copy.

## Step 1: Allow PerplexityBot in robots.txt and serve plain HTML

If Perplexity cannot crawl your site cleanly, no amount of copywriting will earn direct footnotes. According to [Perplexity's official crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers), Perplexity operates two distinct user-agents:

- **`PerplexityBot`** discovers and indexes pages so they can appear as search results and citations in Perplexity. Perplexity explicitly states that `PerplexityBot` is **not** used to crawl content for training AI foundation models. It respects `robots.txt`, and changes take up to 24 hours to take effect.
- **`Perplexity-User`** fetches a specific page on demand when a user asks a live question. It is also not used for model pre-training, and because it responds to direct user requests, Perplexity notes it generally ignores `robots.txt`.

To make sure your site welcomes Perplexity's search crawler, open `https://yourdomain.com/robots.txt` in a browser and verify `PerplexityBot` is not blocked by a `Disallow: /` rule or by a prepended CDN block. If you want an explicit allow block, add:

```txt
User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /
```

Also check your firewall and CDN. If you use Cloudflare, open **Security > Settings > AI Crawler and Agent access policies** (see [Cloudflare's AI Crawl Control documentation](https://developers.cloudflare.com/ai-crawl-control/)) and confirm that Search and Agent crawlers are set to **Allow**, because an edge `403 Forbidden` stops both `PerplexityBot` and `Perplexity-User` before they ever read `robots.txt`. Perplexity publishes its official IP lists at `perplexity.ai/perplexitybot.json` and `perplexity.ai/perplexity-user.json` if your developer maintains custom firewall rules. For the full multi-bot setup, follow our [robots.txt rules for AI crawlers](/blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/).

Finally, put your prices, service areas, hours and booking instructions in plain server-rendered HTML rather than locking them inside image menus, downloadable PDFs or interactive widgets that require clicking tabs to load text. Crawlers parse clean HTML reliably; buried text is easy to miss.

## Step 2: Inspect Perplexity's numbered footnotes for your category

Open every numbered link Perplexity returned across your unbranded test prompts and sort them into three buckets:

1. **A competitor's own page.** Compare it against your matching service page and note every concrete buyer fact they put in writing that your site omits: turnaround time, starting price, neighborhood names, emergency hours or specialties.
2. **A directory or review site.** Verify you are listed with exact Name, Address, Phone and hours matching your website, plus the right category and attributes.
3. **A local roundup or community thread.** Check how businesses qualified for the list and when it was last updated.

Watch for two patterns: being named while the footnote goes to a directory, or having a general blog post cited without your business being recommended. See [the difference between being mentioned and being cited as a footnote](/blog/ai-brand-mentions-vs-citations/) for how to handle both.

## Step 3: Write self-contained answers and keep service facts current

Perplexity attaches inline footnotes to short, verifiable facts it can tie cleanly to one URL. Generic taglines ("Quality service since 2008") give it nothing concrete to cite.

Structure each core service page so a crawler or human buyer can pull the exact answer immediately:

- **Open with a plain summary.** In the first 100 to 150 words, state your business name, exact service, town or service area, turnaround or hours, and starting price or pricing structure.
- **Match headings to buyer constraints.** Headings like `Nut-free birthday cakes in Riverton` or `Same-day leak repair and callout fees` mirror real prompts.
- **Answer each constraint in 2 to 4 direct sentences.** Put the answer straight beneath the heading, and mirror any visible FAQ section in `FAQPage` JSON-LD alongside a specific `LocalBusiness` subtype.
- **Keep seasonal hours and rates current.** Update service pages whenever prices or availability change so live fetches do not repeat outdated numbers.

If your service pages currently read like brochures, see four full before-and-after local rewrites in [how to write service pages that ChatGPT and Perplexity cite](/blog/write-service-pages-chatgpt-perplexity-cite/).

## Step 4: Earn mentions on the directories and roundups Perplexity cites

For local prompts, Perplexity rarely relies on one business website alone. It cross-checks your site against directories, review sites, city guides and "best of" roundups that rank in live search.

Skip obscure directory lists and work strictly from Perplexity's own footnotes for your category:

- Claim or update your profile on every cited directory first, matching your website's NAP, hours and services word for word.
- Pitch local "best of" authors only after your own service page states the exact specialty and booking steps you want them to link to.
- Ask satisfied customers for honest reviews on the platforms that show up in your footnotes, naming the specific service they used.

## Five-step Perplexity visibility checklist

1. **Unblock `PerplexityBot` and `Perplexity-User`:** Confirm `/robots.txt` allows `PerplexityBot` and that Cloudflare or your host firewall is not returning HTTP 403 errors to AI search bots.
2. **Publish core facts in plain HTML:** Put prices, hours, service areas, specialties and booking steps directly in static HTML rather than PDFs, images or script-hidden tabs.
3. **Write self-contained answer blocks:** Lead each service section and FAQ with 2 to 4 direct sentences naming your business and town clearly.
4. **Keep prices and hours current:** Update service pages whenever rates, hours or offerings change so live fetches stay accurate.
5. **Close the footnote gap:** Open every numbered link Perplexity cites for your unbranded prompts, fix your listings on cited directories, and pitch the local roundups it already references.

## Check how AI assistants score your business

Perplexity is only one assistant buyers use, and shortlists often differ from ChatGPT and Google Gemini (see [why ChatGPT, Perplexity and Gemini recommend different local businesses](/blog/chatgpt-vs-perplexity-vs-gemini-local-recommendations/)).

The free MentionTally check asks AI assistants the unbranded buyer questions for your category, calculates a deterministic score from 0 to 100 with a separate score per assistant (see [how MentionTally calculates your score](/methodology/)), and checks your homepage for blocked AI crawlers in `robots.txt`, sitemap and structured data. No email or account is needed.

When you want every full answer and cited URL organized into prioritised edits, the **$9 one-time repair report** includes the buyer questions, cited pages and whether they name you, contact-detail accuracy checks, evidence-backed actions, and paste-ready `robots.txt` and JSON-LD files. No subscription and no dashboard. Because scans run through APIs rather than a signed-in app, treat your report as an editing starting point and re-test after publishing.

<p class="actions"><a class="btn" href="/#check">Check my visibility for free</a><a class="btn ghost" href="/?plan=repair#check">Get the $9 repair report</a></p>
