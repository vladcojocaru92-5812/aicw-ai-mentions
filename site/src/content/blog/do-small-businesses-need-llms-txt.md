---
title: "Do Small Businesses Need llms.txt for AI Search? The Honest Answer"
seoTitle: "Do Small Businesses Need llms.txt for AI Search?"
description: "Honest evidence on llms.txt for small businesses: what the file was built for, what Google, OpenAI and Perplexity actually use, and what to fix instead."
seoDescription: "Honest evidence on llms.txt for small businesses: what Google, OpenAI and Perplexity actually use, why MentionTally weights it at 0%, and what to fix first."
published: 2026-12-03
faq:
  - q: "Does ChatGPT or Google require an llms.txt file?"
    a: "No. Google's AI features documentation states that no special AI files are required beyond standard crawlable pages, and OpenAI's, Perplexity's and Anthropic's official crawler documentation rely on robots.txt and standard HTML rather than llms.txt."
  - q: "Will adding llms.txt hurt my small business SEO?"
    a: "No. A plain Markdown file at /llms.txt sits quietly alongside /robots.txt and does not harm traditional search rankings. The downside for a small business is wasting money on an agency upsell or maintaining another file that goes out of date when your prices or hours change."
  - q: "Why did an AI audit tool flag my site for missing llms.txt?"
    a: "Because /llms.txt is a simple yes-or-no check that automated scanners can test in milliseconds. Flagging it creates an easy red warning box on a report, even though adding the file rarely changes whether AI assistants recommend a local business."
  - q: "What technical file matters more than llms.txt for AI search?"
    a: "Your /robots.txt file (along with any Cloudflare or firewall bot rules) matters far more. Blocking OAI-SearchBot or PerplexityBot stops AI search crawlers from reading your site at all, while a clean XML sitemap helps search engines discover updated pages."
related:
  - /blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/
  - /blog/localbusiness-faq-schema-for-ai-search/
  - /methodology/
---

No: most small businesses do not need an `/llms.txt` file to show up in ChatGPT, Perplexity or Google Gemini, and you should never pay an agency to build one for a 5-to-20-page local website. None of the major AI search providers list `llms.txt` as a ranking requirement in their official crawler documentation, so your first hour is much better spent checking `robots.txt`, tightening your service pages and fixing the directories assistants already cite.

If an SEO plugin or automated audit recently flagged your site with a red warning saying "Missing `llms.txt`," take a breath before opening your wallet. The file is real, harmless and occasionally useful for software documentation, which is why the hype around it sounds convincing. Here is what `llms.txt` was actually created to do and why it sits at the bottom of a small business's checklist.

## What llms.txt was actually invented for

In September 2024, Jeremy Howard of Answer.AI published the [`/llms.txt` proposal at llmstxt.org](https://llmstxt.org/). The goal was practical and fairly narrow: give large language models and coding assistants a clean, root-level Markdown file (`https://yourdomain.com/llms.txt`) summarizing a site's most important documentation pages.

Modern developer documentation sites are often packed with nested navigation menus, client-side search scripts, version pickers and hundreds of API reference URLs. If a programmer asks an AI coding assistant to read a software library's documentation at prompt time, loading raw HTML pages burns through the model's context window fast. The `llms.txt` convention solves that problem with three simple elements:

- An `H1` heading with the project or company name.
- An optional short blockquote summarizing what the project does.
- Grouped `H2` sections containing Markdown bullet links with one-line notes pointing to the most useful reference pages (sometimes paired with a larger `llms-full.txt` bundle).

Notice who that solves a problem for: software libraries, developer APIs, technical knowledge bases and huge documentation portals. A neighborhood bakery, dental clinic, plumbing company or accounting firm with eight clean HTML pages does not have a 500-page API manual choking a coding agent's context window.

## Do ChatGPT, Perplexity or Google Gemini use llms.txt today?

When you cut through agency blog claims and check the primary vendor documentation, the picture is consistent across every major assistant:

- **Google Search and Gemini:** [Google's documentation on AI features and your website](https://developers.google.com/search/docs/appearance/ai-features) states plainly that there are no special AI files or special markup needed to qualify for Google's AI search experiences. Standard crawlability, clean HTML and helpful content remain the entry ticket.
- **OpenAI (ChatGPT Search):** [OpenAI's official crawler documentation](https://platform.openai.com/docs/bots) explains how to control ChatGPT Search visibility through `robots.txt` (`OAI-SearchBot`, `ChatGPT-User` and `GPTBot`), and [OpenAI's ChatGPT Search help page](https://help.openai.com/en/articles/9237897) explains that ChatGPT pulls from its own crawler, external search partners including Microsoft Bing, and data providers. `llms.txt` is not listed as a crawler or ranking input.
- **Perplexity:** [Perplexity's official crawler documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) relies on `PerplexityBot`, `Perplexity-User`, `robots.txt` and standard web pages. It does not document `llms.txt` as a requirement or citation signal.
- **Anthropic (Claude):** [Anthropic's crawler documentation](https://support.anthropic.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) manages web search and retrieval through standard `robots.txt` tokens (`Claude-SearchBot`, `Claude-User` and `ClaudeBot`), not `llms.txt`.

Why do pitch decks still point out that major AI companies publish `llms.txt` on their own domains? Because those companies run large developer API documentation sites. Publishing an `/llms.txt` index on a developer docs subdomain so coding tools can look up API endpoints is completely different from an AI search engine using `/llms.txt` to decide which plumber in your town to recommend to a homeowner.

## Why MentionTally checks for llms.txt and gives it 0% score weight

If you run a free MentionTally check on your domain, you will notice that the homepage technical check reports four quick facts: AI crawlers blocked in `robots.txt`, your sitemap, structured data on your homepage, and **`llms.txt (optional)`**.

That `(optional)` label is deliberate. Look at [the four weighted parts that actually make up a MentionTally score](/methodology/):

1. **Mentions vs. top brand (35%)**
2. **Appearance position (25%)**
3. **Engine coverage (20%)**
4. **Cited sources vs. top brand (20%)**

Those four parts add up to 100%. Having or missing `/llms.txt` adds **zero points** to your visibility score. Even MentionTally's own site generates an `/llms.txt` file automatically because the site is built from Markdown content collections and takes zero ongoing effort to keep synced, yet we still mark it optional for small business owners. We display it in the homepage technical check only because so many owners arrive after seeing a scary "missing `llms.txt`" error in another scanner and want to know whether they have one and whether it actually matters.

Passing a neat technical checklist feels productive, which is why some audits highlight quick-fix files like `llms.txt`. For a fuller breakdown of how technical checklists differ from real buyer answers, see [why passing a technical checklist does not guarantee AI recommendations](/compare/semrush-ai-visibility/).

## When adding llms.txt makes sense (and when it is wasted budget)

Adding `/llms.txt` will not hurt your website. It is a static text file sitting at the root of your domain, and search engines simply ignore it if they do not use it. So the real question is cost and maintenance, not risk.

**Skip `llms.txt` for now if:**
- You run a local service business, shop, clinic, restaurant or studio with 5 to 25 straightforward pages.
- An agency is quoting you a setup fee or monthly retainer specifically for "AI optimization files" like `llms.txt`.
- Your service pages are still missing concrete prices, hours, service areas or specialty constraints, or your directory listings carry an old phone number.

**Add `llms.txt` only if:**
- You run a software product, SaaS tool, API or developer-facing service where technical buyers actually paste documentation links into coding assistants.
- Your website framework or CMS plugin can generate and auto-update `/llms.txt` in five minutes for free, so it will never go stale when you change your services or pricing.

If you do want a free, zero-bloat `/llms.txt` file generated once for a small site, keep it short and factual. Here is what a ten-line file would look like for a made-up business, Maple & Main Bakery in Riverton (the bakery and `.example` URLs are invented):

```markdown
# Maple & Main Bakery

> Neighborhood bakery in Riverton, IL making custom birthday cakes, including nut-free options with three days' notice, and counter cakes daily.

## Core pages

- [Custom Cakes](https://mapleandmain.example/cakes): Sizes, starting prices, allergen handling, delivery area and lead times.
- [Hours & Location](https://mapleandmain.example/contact): Street address, opening hours and phone number for same-day counter cake holds.
```

Do not copy marketing slogans into it, and remember to update it whenever you retire a service or change hours so you do not create a new source of contradictory information on your own domain.

## What to spend that hour on instead

If you have one hour this week to improve how AI assistants talk about your business, compare `/llms.txt` directly against the four changes that actually affect how assistants discover, read and cite small businesses.

<figure>
<div class="table-scroll" tabindex="0" role="region" aria-label="llms.txt compared with higher-impact AI visibility fixes">
<table>
<thead><tr><th>Item</th><th>Used by ChatGPT, Perplexity and Gemini for local recommendations?</th><th>Typical effort</th><th>Verdict for a 5–20 page small business</th></tr></thead>
<tbody>
<tr><td><code>/llms.txt</code></td><td>Not documented as a ranking or citation requirement; built for large developer doc sites</td><td>15 min (if free)</td><td><strong>Optional. Never pay an agency for it</strong></td></tr>
<tr><td><code>/robots.txt</code></td><td>Yes. Blocking <code>OAI-SearchBot</code> or <code>PerplexityBot</code> stops live search indexing and citations</td><td>5 to 15 min</td><td><strong>Required</strong></td></tr>
<tr><td>Service pages</td><td>Yes. Plain HTML text covering prices, hours, service area and constraints is what assistants quote</td><td>1 to 2 hours</td><td><strong>High impact</strong></td></tr>
<tr><td>Directories</td><td>Yes. Third-party listings and reviews provide external corroboration across assistants</td><td>1 to 2 hours</td><td><strong>High impact</strong></td></tr>
<tr><td>JSON-LD schema</td><td>Supporting layer that clarifies business subtype, address, hours and visible FAQs for parsers</td><td>30 min</td><td><strong>Helpful after copy is fixed</strong></td></tr>
</tbody>
</table>
</div>
<figcaption>Where a small business owner gets real leverage compared with adding an <code>llms.txt</code> file.</figcaption>
</figure>

Work down that table in order:

1. **Check crawler access first.** Open `https://yourdomain.com/robots.txt` and check your Cloudflare or host firewall using [robots.txt rules for AI crawlers](/blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/). One accidental block causes far more damage than a missing `llms.txt`.
2. **Put concrete buyer facts on your service pages.** If your pages read like vague brochures, assistants either skip you or cite a directory instead. See [how AI assistants actually choose which page to cite](/blog/ai-brand-mentions-vs-citations/) and [how to write service pages ChatGPT and Perplexity cite](/blog/write-service-pages-chatgpt-perplexity-cite/).
3. **Align your directories and reviews.** Make sure your name, address, phone, hours, categories and services match across the third-party profiles assistants rely on, covered in [which directories ChatGPT and Perplexity cite for local businesses](/blog/directories-chatgpt-perplexity-cite-local-businesses/).
4. **Mirror those facts with clean structured data.** Once your visible page copy is solid, add specific `LocalBusiness` and visible `FAQPage` markup so crawlers parse your hours, address and core answers cleanly.

## Check what actually holds your site back

Before changing any file on your domain, see whether AI assistants already recommend you when a buyer describes a need in your category. The free MentionTally check asks AI assistants unbranded buyer questions, calculates your deterministic score from 0 to 100, and runs a homepage technical check that tests for blocked AI crawlers in `robots.txt`, your sitemap, homepage structured data and `llms.txt (optional)`. No email or account is needed.

If your score shows a real gap, the **$9 one-time repair report** reveals the buyer questions, full answers, every cited page, contact-detail mismatches, prioritised fixes with evidence, and paste-ready `robots.txt` and JSON-LD files matched to what your site actually needs. You pay once, with no subscription and no dashboard.

<p class="actions"><a class="btn" href="/#check">Check my visibility for free</a><a class="btn ghost" href="/?plan=repair#check">Get the $9 repair report</a></p>
