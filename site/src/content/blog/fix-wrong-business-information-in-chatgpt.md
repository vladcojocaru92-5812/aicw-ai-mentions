---
title: "ChatGPT Has Wrong Information About My Business: How to Fix It"
seoTitle: "Fix Wrong Business Information in ChatGPT"
description: "When ChatGPT shows the wrong phone number, address, hours or discontinued service for your business, trace which of three sources fed the error and fix it at the root."
seoDescription: "ChatGPT showing the wrong phone, hours, address or services? Trace whether the error comes from a directory, your site or memory, and fix the source."
published: 2026-12-03
verified: 2026-12-03
faq:
  - q: "Can I edit my business information directly inside ChatGPT?"
    a: "Partially. Eligible businesses can claim and verify their profile in OpenAI's Business Hub to update official descriptions, website links, categories and some policies after OpenAI reviews them. Because ChatGPT still reads live web pages and directories for open prompts, you must also fix wrong facts on your website and third-party listings."
  - q: "Why does ChatGPT still show a service or price I discontinued?"
    a: "Either an old page, PDF or directory listing is still indexed online with the retired offer, or the model is repeating older training data. Instead of simply deleting the old service URL, leave a dated note on the page stating the service was discontinued and what replaced it."
  - q: "Why does ChatGPT confuse my business with another company of the same name?"
    a: "When two businesses share a similar name and your site does not clearly anchor your town, address and official social profiles, AI models can blend facts from both companies. Adding your city in visible copy, LocalBusiness schema and sameAs links resolves most collisions."
  - q: "How long does it take ChatGPT to show my updated phone number or address?"
    a: "Once you update your website and the cited directories, allow two to four weeks for crawlers and search indexes to re-index the changed pages. Edits inside ChatGPT Business Hub also go through OpenAI review before publishing."
related:
  - /blog/how-to-read-chatgpt-business-hub-insights/
  - /blog/how-to-check-if-chatgpt-recommends-your-business/
  - /blog/directories-chatgpt-perplexity-cite-local-businesses/
---

When ChatGPT gives customers the wrong phone number, old address, wrong hours or a discontinued price for your business, correcting it inside the chat window only affects your current session. Trace whether the mistake came from a live web citation, older training memory or a same-name company collision, then fix your website, clean up the cited third-party directories and verify your profile in OpenAI's Business Hub.

ChatGPT does not read from one central listing the way Google Maps reads your Google Business Profile. When someone asks about your company, it blends training data, live web search results (your website, directories, review sites and local articles) and verified Business Hub details where available. Until you correct the public sources feeding the error, the next buyer who asks will see the exact same wrong detail.

## Step 1: Identify which of the 3 sources caused the error

Start a fresh Temporary Chat set to Unpersonalized (see [how to check if ChatGPT recommends your business](/blog/how-to-check-if-chatgpt-recommends-your-business/)) and ask a direct factual prompt:

> What are the address, phone number, opening hours and main services of [Your Business Name] in [Town]?

Read the reply and every footnote link beside it. Almost every wrong business fact in ChatGPT comes from one of three sources:

<figure>
<div class="table-scroll" tabindex="0" role="region" aria-label="Three causes of wrong business information in ChatGPT">
<table>
<thead><tr><th>Error source</th><th>How to spot it</th><th>Exact fix</th></tr></thead>
<tbody>
<tr><td>Stale live source</td><td>Footnote links point to an old directory, review site, article or outdated page on your own site</td><td>Update your site first, fix the cited directory listing, or email the article author</td></tr>
<tr><td>Training memory</td><td>No footnote links appear; text repeats an old address, former owner or retired service</td><td>Publish a clear dated update on your site (do not just delete old URLs) and refresh core listings</td></tr>
<tr><td>Entity collision</td><td>Mixes your hours, reviews or services with a similarly named company in another town or trade</td><td>Anchor your town, address, <code>LocalBusiness</code> schema and <code>sameAs</code> links on your homepage</td></tr>
</tbody>
</table>
</div>
<figcaption>Diagnostic split for tracing where inaccurate business facts in ChatGPT originate.</figcaption>
</figure>

If no links appear on the first ask, follow up in the same chat: `"Search the web and show the exact source links for [Your Business Name]'s current phone number and hours."` That often surfaces the exact stale listing sitting in search indexes.

Take a made-up example. Suppose Maple & Main Bakery (`mapleandmain.example`) moved from 44 River Road to 12 Main Street last year and stopped taking wedding cake orders. When the owner tests ChatGPT, it prints the old River Road address with a footnote to `citymenus.example`, and still claims the bakery makes wedding cakes with no footnote attached. That reveals two separate jobs: fixing a stale directory for the address, and publishing an explicit update on the website to override old memory on wedding cakes.

## Step 2: Claim and verify your profile in ChatGPT Business Hub

If your business is eligible, claim your profile directly with OpenAI so ChatGPT has a verified first-party record. Per [OpenAI's Business Hub guide](https://help.openai.com/en/articles/20001635-setting-up-your-business-on-chatgpt), ecommerce and online service businesses can claim their profile, while local storefronts and restaurants can claim an existing U.S. listing (check OpenAI's page for current regional rules).

1. Sign in to ChatGPT and open **Business Hub** from the sidebar (or go to `chatgpt.com/business-hub`).
2. Search for your business name and select your matching listing.
3. Verify ownership via one of the options offered (domain DNS TXT record, business email, business phone or Shopify connection) and complete the Persona identity check.
4. Once approved, review and update your website URL, description, category, logo and published policies.

OpenAI reviews profile edits before publishing them. Keep in mind that OpenAI states claiming does not force recommendations, and ChatGPT can still pull facts from outside pages. Business Hub sets your official baseline; Steps 3 and 4 clean up the web sources around it. See [how to read your ChatGPT Business Hub Insights](/blog/how-to-read-chatgpt-business-hub-insights/) for what the dashboard tracks.

## Step 3: Fix your own website (without silently deleting retired pages)

Make your own website completely unambiguous before touching external listings:

- **Audit your homepage, About page and Contact page.** Put your current business name, street address (or service area), phone number, contact email and opening hours in plain HTML text, not inside an image.
- **Hunt down forgotten pages and old PDFs.** Search Google and Bing for `site:yourdomain.com` alongside your old phone number, old address or retired service. Forgotten pricing PDFs and old blog posts routinely feed wrong AI facts.
- **Leave a dated notice on retired service pages instead of a bare 404.** If you stopped offering wedding cakes and delete `/wedding-cakes`, older training memory still links your brand to wedding cakes while live web search finds nothing explicitly correcting it. Keep the URL live (or add a clear line on your main service page) with a plain dated note:

<figure>
<div class="answer">
<p class="printout-head muted"><span>mapleandmain.example/wedding-cakes</span><span>Made-up correction notice</span></p>
<div class="edit-text">
<p><strong>Update (March 2026): Maple &amp; Main Bakery no longer makes tiered wedding cakes.</strong></p>
<p>We focus exclusively on custom birthday cakes, nut-free celebration cakes and walk-in counter cakes in Riverton. See our custom birthday cakes page or call (555) 019-4410 for birthday orders.</p>
</div>
</div>
<figcaption>Illustrative correction notice for a made-up bakery. A dated status line gives live web search clear proof that overrides older memory.</figcaption>
</figure>

- **Update your `LocalBusiness` JSON-LD.** Match your structured data `name`, `telephone`, `address`, `openingHoursSpecification` and `sameAs` profile links to the visible text on your homepage, following [Google's LocalBusiness structured data guide](https://developers.google.com/search/docs/appearance/structured-data/local-business). For same-name entity collisions, `address` and `sameAs` links to your official Yelp, LinkedIn and Facebook profiles clearly separate the two businesses. See [LocalBusiness and FAQ schema markup for AI search](/blog/localbusiness-faq-schema-for-ai-search/) for copy-paste templates.
- **Confirm `OAI-SearchBot` can crawl the fix.** If your `robots.txt` or Cloudflare firewall blocks OpenAI's search crawler ([OpenAI's crawler docs](https://platform.openai.com/docs/bots)), ChatGPT cannot read your corrected pages and stays stuck on stale directories. Check our [robots.txt guide for AI crawlers](/blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/).

## Step 4: Clean up the exact third-party directories ChatGPT cited

Fix every external URL ChatGPT cited in Step 1, then tighten the upstream directories that feed secondary listings across the web:

1. **Google Business Profile** ([Google Business Profile Help](https://support.google.com/business/)): Many smaller directories scrape or sync from Google, and Gemini relies on it directly.
2. **Bing Places for Business** ([bing.com/forbusiness](https://www.bing.com/forbusiness)): Import or re-sync your verified Google profile so Bing's index reflects your updated phone, address and hours (Bing notes updates typically take 7 to 12 days to publish).
3. **Yelp, BBB and your trade directories:** Update active profiles and close or merge forgotten duplicates from old locations. Duplicate listings are a frequent reason AI assistants mark a living business as closed.
4. **Local articles and chamber pages:** If a local roundup still prints an old address or retired service, send the editor a two-sentence correction with a link to your updated Contact or Services page.

If you are unsure which third-party listings carry weight in your trade, see [which directories ChatGPT and Perplexity cite for local businesses](/blog/directories-chatgpt-perplexity-cite-local-businesses/).

## Step 5: Flag the wrong answer and re-test after re-indexing

Click the **thumbs down** icon under the inaccurate reply in ChatGPT and state what is wrong in one line (for example, *"Wrong street address; business moved to 12 Main Street, Riverton"*). Per [OpenAI's Help Center](https://help.openai.com), in-product feedback and OpenAI's content reporting form alert its quality teams, though they do not trigger an immediate rewrite.

Note the date you finished updating your site and directories, wait two to four weeks for re-indexing, and re-run the same prompt in a fresh Unpersonalized Temporary Chat. Test Perplexity and Gemini too, since different assistants cite different sources (see [Google's guide to sources in Gemini](https://support.google.com/gemini/answer/14143489?hl=en)).

## Check your contact details across AI answers at once

Inaccurate phone numbers and URLs often surface inside unbranded buyer prompts you would never think to test by hand. Start with the free MentionTally visibility check to see your deterministic 0 to 100 score and check whether your site blocks AI crawlers (no email or account required).

When you want to verify what AI assistants actually print for your business, the **$9 one-time repair report** collects full answers across six buyer questions, checks the phone number, email address and website URL returned in those answers against your own website, and lists every cited URL behind the scan so you know the exact page to edit. Because scans run through model APIs, a buyer's signed-in chat can differ, and the report includes every question to re-test after publishing.

<p class="actions">
<a class="btn" href="/#check">Get my free score</a>
<a class="btn ghost" href="/#pricing">See what is in the $9 report</a>
</p>
