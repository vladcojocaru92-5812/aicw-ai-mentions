---
title: "robots.txt for AI Crawlers: Allow ChatGPT Search and Perplexity"
seoTitle: "robots.txt for AI Crawlers: ChatGPT & Perplexity"
description: "Copy-paste robots.txt rules to allow OAI-SearchBot and PerplexityBot while blocking training crawlers like GPTBot, plus how to fix Cloudflare edge blocks."
seoDescription: "Copy-paste robots.txt rules to allow OAI-SearchBot and PerplexityBot while blocking GPTBot training, plus how to fix Cloudflare's silent AI block."
published: 2026-12-03
faq:
  - q: "What is the difference between GPTBot and OAI-SearchBot?"
    a: "According to OpenAI's crawler documentation, GPTBot collects web content to train foundation models, while OAI-SearchBot indexes websites so they can appear as answers and links inside ChatGPT Search. You can allow OAI-SearchBot and disallow GPTBot independently in robots.txt."
  - q: "If I block GPTBot, will my business disappear from ChatGPT Search?"
    a: "No. OpenAI documents GPTBot and OAI-SearchBot as separate controls, so blocking GPTBot opts your site out of model training without removing your pages from ChatGPT Search, as long as OAI-SearchBot is still allowed and your CDN does not block it at the edge."
  - q: "Why is Cloudflare blocking ChatGPT even when my robots.txt allows it?"
    a: "Cloudflare's AI Crawl Control can either prepend managed disallow rules to your live robots.txt through Bot Preference Sync or block AI crawler traffic directly at the edge with an HTTP 403 response before requests ever reach your server. Check Security > Settings > AI Crawler and Agent access policies in your Cloudflare dashboard."
  - q: "Should small businesses allow PerplexityBot and Google-Extended?"
    a: "Yes if you want visibility in Perplexity and Google Gemini. Perplexity documents that PerplexityBot is used for search indexing rather than training foundation models. Google documents that Google-Extended controls both Gemini training and Gemini grounding from the Google Search index, so blocking it can limit how Gemini uses your site without affecting standard Google Search."
related:
  - /blog/why-my-business-is-not-showing-up-in-chatgpt/
  - /blog/do-small-businesses-need-llms-txt/
  - /blog/how-to-get-recommended-by-perplexity-ai/
---

To let AI assistants cite your small business without feeding your pages into model training datasets, allow search crawlers such as `OAI-SearchBot`, `PerplexityBot` and `Claude-SearchBot` in your `/robots.txt` file, and disallow training bots such as `GPTBot` and `ClaudeBot`. If your site sits behind Cloudflare or a web host firewall, also verify that AI search bots are not being blocked with a 403 error before they ever reach your `robots.txt`.

Many small business owners block AI bots by mistake. Either a security plugin added a blanket disallow rule, a developer copied an old snippet that blocked every OpenAI user-agent, or a CDN setting silently switched AI crawlers off. Once a search crawler cannot fetch your service pages, an assistant has to skip your website or rely on an outdated third-party directory instead.

## Training crawlers vs. AI search crawlers: why one rule breaks visibility

Major AI companies separate crawlers into three jobs:

- **Training crawlers** download pages to train future foundation models (`GPTBot`, `ClaudeBot`).
- **Search crawlers** index pages so an assistant can surface and link your site on a live query (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`).
- **User-triggered fetchers** visit a specific page on demand during a live prompt (`ChatGPT-User`, `Perplexity-User`, `Claude-User`).

That split matters for a small business. You can keep your site out of model training datasets while still letting buyers asking for an emergency plumber or a nut-free bakery see your name and click your website. Blocking every bot with "AI" in its name cuts off both at once.

Watch one exception: Google's `Google-Extended` is not a separate crawler. Per [Google's documentation on generative AI controls](https://developers.google.com/crawling/docs/google-extended), it is a `robots.txt` token controlling both Gemini model training and grounding in Gemini Apps and Vertex AI. Blocking `Google-Extended` does not affect standard Google Search rankings or Google Search AI Overviews, but it does opt your pages out of Gemini grounding.

## Which AI crawlers do what?

Use the table below to decide which user-agents to allow and which to disallow. Every bot role comes from each vendor's official crawler documentation.

<figure>
<div class="table-scroll" tabindex="0" role="region" aria-label="AI crawlers and robots.txt tokens reference table">
<table>
<thead><tr><th>User-Agent</th><th>Company</th><th>Job</th><th>Recommended for SMB visibility</th></tr></thead>
<tbody>
<tr><td><code>OAI-SearchBot</code></td><td>OpenAI</td><td>Indexes sites for ChatGPT Search answers and citations (<a href="https://platform.openai.com/docs/bots">OpenAI docs</a>)</td><td><strong>Allow</strong></td></tr>
<tr><td><code>ChatGPT-User</code></td><td>OpenAI</td><td>Fetches a live page on demand during a user's ChatGPT prompt</td><td><strong>Allow</strong></td></tr>
<tr><td><code>GPTBot</code></td><td>OpenAI</td><td>Crawls content to train OpenAI foundation models</td><td>Optional (<code>Disallow</code> to opt out of training)</td></tr>
<tr><td><code>PerplexityBot</code></td><td>Perplexity</td><td>Indexes sites for Perplexity answers and footnotes; not used to train foundation models (<a href="https://docs.perplexity.ai/docs/resources/perplexity-crawlers">Perplexity docs</a>)</td><td><strong>Allow</strong></td></tr>
<tr><td><code>Perplexity-User</code></td><td>Perplexity</td><td>Fetches a page on demand for a user prompt; generally ignores <code>robots.txt</code></td><td><strong>Allow</strong> (do not block in WAF)</td></tr>
<tr><td><code>Claude-SearchBot</code></td><td>Anthropic</td><td>Indexes pages for Claude web search results (<a href="https://support.anthropic.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler">Anthropic docs</a>)</td><td><strong>Allow</strong></td></tr>
<tr><td><code>Claude-User</code></td><td>Anthropic</td><td>Fetches live pages on demand for a user's Claude prompt</td><td><strong>Allow</strong></td></tr>
<tr><td><code>ClaudeBot</code></td><td>Anthropic</td><td>Collects public web content to train Claude models</td><td>Optional (<code>Disallow</code> to opt out of training)</td></tr>
<tr><td><code>Google-Extended</code></td><td>Google</td><td>Standalone <code>robots.txt</code> token controlling Gemini training and grounding, not standard Google Search (<a href="https://developers.google.com/crawling/docs/google-extended">Google docs</a>)</td><td><strong>Allow</strong> if targeting Gemini visibility</td></tr>
</tbody>
</table>
</div>
<figcaption>Official AI crawler and token roles verified against vendor documentation. Standard search crawlers such as <code>Googlebot</code> and <code>Bingbot</code> should also remain allowed.</figcaption>
</figure>

Keep `Googlebot` and `Bingbot` allowed as well. [OpenAI's ChatGPT Search help page](https://help.openai.com/en/articles/9237897) notes that ChatGPT pairs its own crawler with external search partners including Microsoft Bing, so blocking `Bingbot` can quietly reduce how often ChatGPT finds your site even if `OAI-SearchBot` is allowed.

## Copy-paste robots.txt: allow AI search, block AI training

Use this template if you want buyers to find and click your business in ChatGPT, Perplexity, Claude and Gemini while opting out of dedicated training crawlers where vendors separate them.

```txt
# Standard search crawlers
User-agent: *
Allow: /

# Allow AI search and live user-triggered fetchers
User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Perplexity-User
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: Claude-User
Allow: /

# Allow Gemini grounding and search-linked answers
# Change to Disallow: / if opting out of Gemini training matters more to you than Gemini grounding
User-agent: Google-Extended
Allow: /

# Block dedicated AI model training crawlers
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

Sitemap: https://yourdomain.example/sitemap.xml
```

Replace `yourdomain.example` with your real domain, or remove the `Sitemap:` line if your site does not publish an XML sitemap yet. If you already disallow private paths such as `/wp-admin/` or `/cart/` under `User-agent: *`, repeat those `Disallow:` lines inside every named `User-agent:` block you add. We explain why in the mistakes section below.

## Copy-paste robots.txt: allow all AI crawlers

Most local service businesses, restaurants, clinics and shops publish public pages whose sole job is bringing in customers: services, prices, hours, service areas and booking steps. Unless you publish paywalled work you want excluded from training sets, a short permissive file is simpler to maintain and harder to break.

```txt
User-agent: *
Allow: /
Disallow: /wp-admin/

Sitemap: https://yourdomain.example/sitemap.xml
```

Under [Google's robots.txt specification guide](https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt), `User-agent: *` applies to every compliant crawler without its own specific block. Swap `/wp-admin/` for whichever private admin or checkout path your platform uses, or remove that line if none applies.

## Why is Cloudflare blocking ChatGPT when your robots.txt allows it?

A clean `robots.txt` on your host will not help if Cloudflare blocks AI crawlers before requests reach your server.

In [Cloudflare's AI Crawl Control documentation](https://developers.cloudflare.com/ai-crawl-control/), Cloudflare moved its earlier "Block AI Bots" and "Managed robots.txt" switches into **AI Crawler and Agent access policies** and **Bot Preference Sync**. Two settings catch small businesses off guard:

1. **Prepended managed `robots.txt` rules.** With **Bot Preference Sync** turned on alongside a restrictive policy, Cloudflare injects its own directives at the top of your live `/robots.txt` inside a `# BEGIN Cloudflare Managed Content` block, alongside `Content-Signal` directives. Your CMS editor will not show those injected lines; you only see them when loading `https://yourdomain.com/robots.txt` in a browser.
2. **Edge HTTP 403 blocks.** Setting a policy to **Block** makes Cloudflare return `403 Forbidden` at the edge before the crawler ever reads your origin `robots.txt`.

To fix Cloudflare in two minutes:

1. Open the Cloudflare dashboard and select your domain.
2. Go to **Security > Settings** (or **AI Crawl Control**) and open **AI Crawler and Agent access policies**.
3. Set **Search** and **Agent** to **Allow** so AI search crawlers and live user fetchers are not blocked at the edge. Set **Training** to **Allow** or **Disallow** based on your preference.
4. Save, then open `https://yourdomain.com/robots.txt` to verify Cloudflare is not prepending conflicting `Disallow` lines.

If you run custom firewall rules, [OpenAI](https://platform.openai.com/docs/bots) and [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) publish official crawler IP lists (`openai.com/searchbot.json`, `perplexity.ai/perplexitybot.json`, `perplexity.ai/perplexity-user.json`) so your developer can verify real bot traffic.

## How to test whether your site blocks AI search bots today

Run three quick checks in order:

1. **Open your live `robots.txt` in a private browser window.** Visit `https://yourdomain.com/robots.txt` directly rather than trusting a CMS screen. Search the page for `# BEGIN Cloudflare Managed Content`, `Disallow`, `OAI-SearchBot`, `PerplexityBot` and `Google-Extended`.
2. **Check your CDN and security plugins.** Review Cloudflare's AI Crawl Control policies and any WordPress security plugin toggle labeled "Block AI bots" that fails to separate search crawlers from training scrapers.
3. **Run a free homepage technical check.** Enter your domain on [the MentionTally home page](/#check). Alongside your 0 to 100 visibility score, the results page checks your live `robots.txt` for blocked AI crawlers, plus your sitemap, homepage structured data and `llms.txt (optional)`.

Wait before re-testing AI answers. [OpenAI](https://platform.openai.com/docs/bots) and [Perplexity](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) document that `robots.txt` changes take around 24 hours to register, and re-indexing takes longer. If you already use an SEO suite, see our comparison on [technical AI readiness crawls vs. buyer-answer checks](/compare/semrush-ai-visibility/).

## Common robots.txt mistakes that hide small businesses

- **Forgetting that named blocks override `User-agent: *`.** Under the [Robots Exclusion Protocol (RFC 9309)](https://www.rfc-editor.org/rfc/rfc9309.html), once a crawler matches a specific `User-agent:` group (such as `OAI-SearchBot`), it ignores `User-agent: *` completely. Copy any private `Disallow:` paths (like `/wp-admin/` or `/checkout/`) into every named bot block you add.
- **Blocking `OAI-SearchBot` when you meant `GPTBot`.** Old snippets grouped every OpenAI user-agent under `Disallow: /`. Keep `OAI-SearchBot` allowed if you want ChatGPT Search citations.
- **Treating `robots.txt` as access control.** `robots.txt` only guides compliant crawlers; never rely on it to protect private files.
- **Prioritizing `llms.txt` over `robots.txt`.** A broken `robots.txt` hides your whole site, whereas `llms.txt` is optional for local sites (see [do small businesses need llms.txt?](/blog/do-small-businesses-need-llms-txt/)).
- **Stopping at crawler access.** Unblocking bots lets assistants read your pages, not recommend you if prices, hours and service areas are still missing. Once bots can crawl, read [why a business does not show up in ChatGPT](/blog/why-my-business-is-not-showing-up-in-chatgpt/) or [check which pages ChatGPT cites for a competitor](/blog/chatgpt-recommends-my-competitor/).

## Check your robots.txt and AI visibility score in one scan

The free MentionTally check asks AI assistants the questions a buyer in your category would ask, calculates a deterministic score from 0 to 100 (see [how MentionTally calculates your score](/methodology/)), and runs a homepage technical check listing any AI crawlers blocked in `robots.txt`. No email or account is needed.

If bots are blocked or your score is low, the **$9 one-time repair report** includes the buyer questions, full answers, cited pages, prioritised fixes with evidence, and paste-ready `robots.txt` lines and JSON-LD files where your site needs them. No subscription and no dashboard. Because scans run through APIs rather than a signed-in buyer's app, treat the report as an editing starting point and re-test after publishing.

<p class="actions"><a class="btn" href="/#check">Check my visibility for free</a><a class="btn ghost" href="/?plan=repair#check">Get the $9 repair report</a></p>
