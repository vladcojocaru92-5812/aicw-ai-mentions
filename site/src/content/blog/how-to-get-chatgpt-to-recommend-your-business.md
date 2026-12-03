---
title: "How to Get ChatGPT to Recommend Your Business: 6 Concrete Fixes"
seoTitle: "How to Get ChatGPT to Recommend Your Business"
description: "Six ordered changes that help a small business show up in ChatGPT recommendations: crawler access, quotable service facts, directories, consistent NAP, schema and re-testing."
seoDescription: "Step-by-step guide to getting ChatGPT to recommend your small business: crawler access, quotable service facts, directories and how to test results."
published: 2026-12-03
verified: 2026-12-03
faq:
  - q: "How does ChatGPT decide which small businesses to recommend?"
    a: "When a buyer asks for a local recommendation, ChatGPT combines its training data with live web search results. It looks for businesses whose pages clearly state the buyer's constraints (service, town, hours, price or specialty) and whose details match independent directories, reviews and local articles."
  - q: "Does claiming my business in ChatGPT Business Hub increase recommendations?"
    a: "No. OpenAI's Business Hub help page states that claiming your business does not change your visibility in ChatGPT or give you control over its independent recommendations. Claiming helps you keep your profile facts accurate and read 28-day Insights, while discovery still depends on your website and third-party sources."
  - q: "How long does it take for website edits to show up in ChatGPT?"
    a: "There is no fixed timeline. Search crawlers need time to revisit updated pages, and directory edits can take days or weeks to publish and re-index. Give changes two to four weeks before re-running the same buyer questions."
  - q: "Does ranking well on Google guarantee ChatGPT will recommend me?"
    a: "No. A homepage can rank for a broad local keyword without stating the exact facts a buyer prompts for, such as emergency hours, nut-free options or starting prices. ChatGPT also draws from live web sources outside Google Maps, including Bing-indexed pages, review sites and local roundups."
related:
  - /blog/how-to-check-if-chatgpt-recommends-your-business/
  - /blog/why-my-business-is-not-showing-up-in-chatgpt/
  - /blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/
---

To get ChatGPT to recommend your business, allow OpenAI's search crawler (`OAI-SearchBot`) in `robots.txt` and your CDN, state your exact services, town, hours, prices and buyer constraints in plain HTML, and match those facts across the directories and local roundups ChatGPT cites. No plugin or profile claim forces a recommendation, so work through the six fixes below in order of control.

If you have not checked where you stand yet, run [how to check if ChatGPT recommends your business](/blog/how-to-check-if-chatgpt-recommends-your-business/) first so you have a baseline of buyer prompts and cited links. This guide starts right after that test.

## How does ChatGPT decide which small businesses to recommend?

When a buyer asks ChatGPT for a local provider without naming one (*"Which plumber in Riverton can fix a burst pipe today?"*), ChatGPT runs live web searches, reads a small set of retrieved pages, and compiles a shortlist it can verify across more than one source.

Two things decide whether you make that shortlist:

- **Explicit facts on your own site.** If a buyer asks for weekend hours, an allergen-safe kitchen or a fixed monthly fee, and your page only says *"Quality service you can trust,"* ChatGPT has nothing verifiable to quote.
- **Third-party agreement.** ChatGPT cross-checks directories, review sites and local articles to confirm that other sources describe the same business, location and services.

Those same signals drive whether you are named at all, how early you appear in the list, how consistently different assistants mention you, and whether links go to your own site instead of a directory (see [how MentionTally calculates your AI visibility score](/methodology/)).

<figure>
<div class="table-scroll" tabindex="0" role="region" aria-label="Six steps to get ChatGPT to recommend your small business">
<table>
<thead><tr><th>Priority</th><th>Fix</th><th>What it changes for ChatGPT</th><th>Control</th></tr></thead>
<tbody>
<tr><td>1</td><td>Allow <code>OAI-SearchBot</code> in <code>robots.txt</code> and CDN</td><td>Lets ChatGPT Search index and cite your live pages</td><td>Full</td></tr>
<tr><td>2</td><td>Add missing buyer facts to service pages</td><td>Gives the assistant verifiable details to quote</td><td>Full</td></tr>
<tr><td>3</td><td>Align name, address, phone and hours</td><td>Removes entity confusion across websites and listings</td><td>Full</td></tr>
<tr><td>4</td><td>Update cited directories and Bing Places</td><td>Builds the third-party consensus ChatGPT checks</td><td>Usually you</td></tr>
<tr><td>5</td><td>Add <code>LocalBusiness</code> and visible FAQ schema</td><td>Maps hours, location and Q&amp;A cleanly for parsers</td><td>Full</td></tr>
<tr><td>6</td><td>Pitch local roundups already cited</td><td>Adds independent editorial mentions next to rivals</td><td>Publisher</td></tr>
</tbody>
</table>
</div>
<figcaption>Ordered fix list for a small business owner, ranked by direct control and effect on ChatGPT recommendations.</figcaption>
</figure>

## Step 1: Make sure OAI-SearchBot can crawl your site

Before rewriting copy, confirm that OpenAI's search crawler can read your site. Per [OpenAI's crawler documentation](https://platform.openai.com/docs/bots), OpenAI runs independent user-agents:

- **`OAI-SearchBot`** indexes pages for ChatGPT Search links and citations.
- **`ChatGPT-User`** fetches a page live during a user's prompt.
- **`GPTBot`** collects public content to train OpenAI's foundation models.

Because each crawler obeys its own rules, you can opt out of model training while keeping ChatGPT Search open. Visit `yourdomain.com/robots.txt` in a browser. If OpenAI bots are blocked, paste this block (replacing the example sitemap URL):

<figure>
<div class="answer">
<p class="printout-head muted"><span>robots.txt</span><span>Allow ChatGPT Search, block training</span></p>
<div class="edit-text">
<pre><code>User-agent: GPTBot
Disallow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: *
Allow: /

Sitemap: https://yourdomain.example/sitemap.xml</code></pre>
</div>
</div>
<figcaption>Example robots.txt rules based on OpenAI's published crawler documentation. Replace yourdomain.example with your real domain.</figcaption>
</figure>

If your site uses Cloudflare, check [Cloudflare AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/) as well. Cloudflare can block AI bots at the firewall or prepend managed disallow lines above your own `robots.txt` when Bot Preference Sync is turned on. Confirm your **Search** policy is set to allow. Our [robots.txt guide for AI crawlers](/blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/) covers Perplexity and Cloudflare step by step.

Finally, verify your site and submit your XML sitemap in [Bing Webmaster Tools](https://www.bing.com/webmasters) so live web searches that draw from Bing can find your core pages.

## Step 2: Put missing buyer constraints in writing on your service pages

Buyers do not prompt ChatGPT with a bare trade name. They add constraints: a town, a deadline, a budget or a specialty. Open your three highest-margin service pages and check whether the first 150 words of plain HTML (not an image or PDF) answer five questions:

1. **Exact service and specialty:** State the literal job in the buyer's words.
2. **Where you work:** Name the town, neighborhoods or service radius.
3. **Price or fee structure:** Give a starting price, callout fee or clear range so ChatGPT can match budget prompts.
4. **Hours or lead time:** State same-day windows, walk-in availability or how many days ahead to order.
5. **How to book:** State your phone number or booking step in one plain sentence.

Consider a made-up plumber, Northside Plumbing (`northsideplumbing.example`). Its old emergency page reads: *"Fast, friendly plumbing for homes across the area. Call anytime!"* That gives ChatGPT no town, no hours, no callout fee and no specific repair jobs. A citable opening reads:

<figure>
<div class="answer">
<p class="printout-head muted"><span>northsideplumbing.example/emergency</span><span>Made-up rewrite</span></p>
<div class="edit-text">
<p><strong>Same-day emergency plumbing in Riverton</strong></p>
<p>Northside Plumbing repairs burst pipes, leaking kitchen traps and blocked drains in Riverton and Oakwood. Emergency callouts run from 7:00 AM to 10:00 PM seven days a week, with a $75 callout fee credited toward the repair. Call (555) 014-2280 for a same-day arrival window.</p>
</div>
</div>
<figcaption>Illustrative example for a made-up plumbing company. Publish only real hours, areas and prices for your business.</figcaption>
</figure>

For four full industry before-and-after rewrites, see [how to write service pages that ChatGPT and Perplexity cite](/blog/write-service-pages-chatgpt-perplexity-cite/).

## Step 3: Match your NAP, hours and services across the web

AI assistants cross-check facts across independent pages. If your footer shows one phone number, Yelp lists an old street address and a local guide says you close at 5:00 PM, ChatGPT either drops you for a cleaner competitor or repeats stale details to buyers.

Audit five fields character for character across your site footer, Contact page, Google Business Profile, Bing Places, Yelp and your top two trade directories: exact business name, street address or service area, primary phone and email, regular and emergency hours, and canonical `https://` website URL.

## Step 4: Fix the directories and roundups ChatGPT actually cites

Skip bulk citation services and focus on the third-party sites that appear in real answers for your trade:

1. **Competitor footnotes.** Open every directory and local article ChatGPT cited next to your rivals, using [which pages ChatGPT cites when it recommends a competitor](/blog/chatgpt-recommends-my-competitor/) to work through them in order.
2. **Bing Places for Business.** Claim your profile at [Bing Places for Business](https://www.bing.com/forbusiness). You can import a verified Google Business Profile directly and schedule automatic syncs (Bing notes imported listings typically publish in 7 to 12 days).
3. **Core review and trade directories.** Check Yelp, Better Business Bureau and your vertical hub (such as Angi for home services, Healthgrades or Zocdoc for healthcare, Tripadvisor for dining, or Super Lawyers for legal). Pick the exact business category and check every accurate attribute box.
4. **Local "best of" articles.** When a local blog or city guide appears in ChatGPT footnotes, check how the list is compiled and send the editor a brief note with a link to your updated service page.

Our guide to [which directories ChatGPT and Perplexity cite for local businesses](/blog/directories-chatgpt-perplexity-cite-local-businesses/) maps these platforms by trade.

## Step 5: Add LocalBusiness and visible FAQ schema

Structured data does not guarantee a citation on its own, and it never replaces missing copy. Used properly, it hands crawlers a clean machine-readable summary of your exact business subtype (`Plumber`, `Bakery`, `Dentist`), address, service area, hours and official profile links (`sameAs`), as outlined in [Google's LocalBusiness structured data documentation](https://developers.google.com/search/docs/appearance/structured-data/local-business).

On service pages, pair three to five visible buyer questions and 2 to 4 sentence answers with valid [`FAQPage` JSON-LD](https://schema.org/FAQPage). Even though Google deprecated FAQ rich snippets for most commercial sites, visible Q&A blocks paired with matching JSON-LD help retrieval systems extract direct answers. Everything inside JSON-LD must appear visibly on the same page.

## Step 6: Re-test after two to four weeks (and skip the hype)

Wait two to four weeks after publishing your site edits and directory updates so crawlers can re-index the changes, then re-run the exact same unbranded buyer questions in fresh unpersonalized chats.

Skip two common distractions while you wait:

- **Do not expect ChatGPT Business Hub to boost rankings.** Claiming your profile through [OpenAI's Business Hub guide](https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt) lets you verify details and view 28-day Insights, but OpenAI states clearly that claiming does not change your visibility in independent recommendations.
- **Do not pay an agency for `llms.txt`.** Standard small-business websites do not need it to earn recommendations; focus on crawler access, service facts and directories first.

## See which fixes your site actually needs

You do not need to guess which of these six steps is holding you back. The free MentionTally visibility check asks AI assistants the questions a buyer in your category would ask, checks your homepage technical setup (`robots.txt` crawler blocks, sitemap, structured data and optional `llms.txt`), and shows your deterministic 0 to 100 score on the results page with no email or account required.

If your score is low, the **$9 one-time repair report** opens the six buyer questions, full AI answers and cited pages behind your score, checks whether the phone, email and website in those answers match your site, lists prioritized fixes with their evidence, and includes paste-ready `robots.txt` rules and structured data where your site needs them. Because scans run through model APIs, a buyer's signed-in chat can still differ, and the report gives you the exact questions to re-check after publishing.

<p class="actions">
<a class="btn" href="/#check">Get my free score</a>
<a class="btn ghost" href="/#pricing">See what is in the $9 report</a>
</p>
