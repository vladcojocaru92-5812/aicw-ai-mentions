---
title: "LocalBusiness and FAQ Schema for AI Search: Templates and Limits"
seoTitle: "LocalBusiness & FAQ Schema for AI Search"
description: "Copy-paste LocalBusiness and FAQPage JSON-LD templates for small businesses, what structured data actually helps with in AI search, and what it cannot fix."
seoDescription: "Copy-paste LocalBusiness and FAQPage JSON-LD templates for ChatGPT and Perplexity, plus what schema helps with and where it will not move the needle."
published: 2026-12-03
faq:
  - q: "Does FAQ schema guarantee citations in ChatGPT or Perplexity?"
    a: "No. Structured data makes your questions and answers cleaner for search systems to parse, but it never forces an AI assistant to cite your page. You still need plain, visible answers on the page and corroboration across the web."
  - q: "Should I use LocalBusiness or a specific subtype like Plumber or Bakery?"
    a: "Use the most specific Schema.org subtype that fits your business, such as Bakery, Plumber, Dentist or AccountingService. Google's LocalBusiness documentation explicitly recommends specific subtypes so search systems understand your category without guessing."
  - q: "Can I put FAQ JSON-LD in the page head without showing the FAQ to visitors?"
    a: "No. Google's General Structured Data Guidelines require structured data to reflect content visible to visitors on the same page. Hidden FAQ markup violates those guidelines and fails to give human buyers the answer they came for."
  - q: "How do I check what structured data is currently on my homepage?"
    a: "Paste your URL into the Schema Markup Validator at validator.schema.org to see every JSON-LD block on the page, or run a free MentionTally check, which reports the structured data types detected on your homepage alongside your visibility score."
related:
  - /blog/ai-brand-mentions-vs-citations/
  - /blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/
  - /blog/write-service-pages-chatgpt-perplexity-cite/
---

Adding clean `LocalBusiness` and `FAQPage` JSON-LD schema helps search engines and AI assistants verify your business name, category, location, hours and core answers without misreading your layout, but schema alone will not earn ChatGPT or Perplexity recommendations. Treat structured data as a machine-readable mirror of facts you already put in plain HTML on your website.

Small-business owners often hear two opposite claims about structured data: either that adding `FAQPage` JSON-LD will magically unlock AI citations overnight, or that schema stopped mattering once Google cut back on FAQ dropdowns in search results. Neither extreme is true. Below is what official vendor documentation actually says, followed by working JSON-LD templates you can adapt and paste today.

## Does schema markup actually earn ChatGPT and Perplexity citations?

Schema markup is a clarity layer, not a ranking lever. The two major search ecosystems explain its role plainly:

- **Google's stance:** In [Google's guide to AI features and your website](https://developers.google.com/search/docs/appearance/ai-features), Google states there are no special AI schema types or secret files needed to appear in AI Overviews or AI Mode. Eligibility still depends on standard crawlability, indexing and clear visible text. In addition, [Google's FAQPage documentation](https://developers.google.com/search/docs/appearance/structured-data/faqpage) notes that Google discontinued FAQ rich results for standard search listings, even though `FAQPage` remains valid Schema.org markup.
- **Microsoft Bing's stance:** In Microsoft's October 2025 guide on [optimizing content for inclusion in AI search answers](https://about.ads.microsoft.com/en/blog/post/october-2025/optimizing-your-content-for-inclusion-in-ai-search-answers), Microsoft explicitly recommends Schema.org markup (including FAQ, organization and product markup) because it labels page elements in a machine-readable format that helps AI search systems parse facts accurately. Because [OpenAI's ChatGPT Search](https://help.openai.com/en/articles/9237897) draws on external search partners including Microsoft Bing alongside its own crawler, clean structured data helps keep your entity details unambiguous.

In plain English: if two local plumbers both answer "do you handle weekend leak callouts in Riverton?" in clear visible text, structured data helps parsers tie the phone number, service area, hours and Q&A cleanly to the right business. If your website never mentions weekend callouts at all, adding empty JSON-LD will do nothing.

## Copy-paste LocalBusiness JSON-LD template (and specific @type subtypes)

Put your `LocalBusiness` JSON-LD inside a `<script type="application/ld+json">` tag in the `<head>` (or HTML body) of your homepage and contact page. If you have more than one physical location, create a separate page and a separate `LocalBusiness` block for each location rather than squeezing multiple addresses into one block.

Below is a working example for a made-up business, Maple & Main Bakery in Riverton. The bakery, address, phone number and `.example` URLs are invented; replace every field with your real verified details before pasting it onto your site.

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Bakery",
  "@id": "https://mapleandmain.example/#localbusiness",
  "name": "Maple & Main Bakery",
  "url": "https://mapleandmain.example/",
  "telephone": "+1-555-019-2834",
  "email": "hello@mapleandmain.example",
  "priceRange": "$$",
  "description": "Neighborhood bakery in Riverton making custom birthday cakes, including nut-free options with three days' notice, and counter cakes daily.",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "12 Main Street",
    "addressLocality": "Riverton",
    "addressRegion": "IL",
    "postalCode": "62561",
    "addressCountry": "US"
  },
  "areaServed": [
    {
      "@type": "City",
      "name": "Riverton"
    },
    {
      "@type": "City",
      "name": "Springfield"
    }
  ],
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "07:00",
      "closes": "18:00"
    },
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Saturday", "Sunday"],
      "opens": "08:00",
      "closes": "16:00"
    }
  ],
  "sameAs": [
    "https://www.instagram.com/mapleandmainbakery",
    "https://www.facebook.com/mapleandmainbakery",
    "https://www.yelp.com/biz/maple-and-main-bakery-riverton"
  ]
}
</script>
```

Notice `"@type": "Bakery"` instead of generic `"LocalBusiness"`. Both [Schema.org's LocalBusiness hierarchy](https://schema.org/LocalBusiness) and [Google's LocalBusiness structured data guide](https://developers.google.com/search/docs/appearance/structured-data/local-business) recommend picking the most specific subtype available. Common small-business subtypes include:

- **Food and drink:** `Bakery`, `CafeOrCoffeeShop`, `Restaurant`, `BarOrPub`
- **Home trades:** `Plumber`, `HVACBusiness`, `Electrician`, `RoofingContractor`, `Locksmith`, `HousePainter`
- **Health and personal care:** `Dentist`, `Physician`, `Optician`, `HairSalon`, `DaySpa`, `VeterinaryCare`
- **Professional services:** `AccountingService`, `LegalService`, `InsuranceAgency`, `RealEstateAgent`, `AutoRepair`

If you run a service-area business without a walk-in storefront (for example, a mobile locksmith or plumber working from a home office), omit `streetAddress` if you do not publish it visibly on your site, keep `addressLocality`, `addressRegion` and `addressCountry`, and list the exact towns you cover inside `areaServed`.

## The 6 LocalBusiness and FAQ properties AI search relies on

You do not need fifty optional Schema.org fields. Six properties do almost all the practical work of tying your site to real buyer questions and third-party listings.

<figure>
<div class="table-scroll" tabindex="0" role="region" aria-label="Six high-impact structured data properties for local businesses">
<table>
<thead><tr><th>JSON-LD Property</th><th>Why AI search systems care</th><th>Small-business rule</th></tr></thead>
<tbody>
<tr><td><code>@type</code></td><td>Maps your business to category prompts without relying on vague hero copy</td><td>Pick the exact subtype (<code>Bakery</code>, <code>Plumber</code>, <code>Dentist</code>), not generic <code>LocalBusiness</code></td></tr>
<tr><td><code>areaServed</code></td><td>Connects your business to town and neighborhood prompts</td><td>List only towns and neighborhoods named visibly on your service pages</td></tr>
<tr><td><code>openingHoursSpecification</code></td><td>Helps answer urgent, weekend or "open now" queries accurately</td><td>Use 24-hour <code>HH:MM</code> times matching your site footer and directory profiles</td></tr>
<tr><td><code>telephone</code> &amp; <code>address</code></td><td>Cross-checked against directories to confirm two mentions are the same business</td><td>Keep formatting identical across your site, Google Business Profile, Bing Places and Yelp</td></tr>
<tr><td><code>sameAs</code></td><td>Ties your domain directly to verified third-party profiles so lookalike names do not collide</td><td>Link only official, active social and directory profiles you control</td></tr>
<tr><td><code>FAQPage</code> (<code>mainEntity</code>)</td><td>Pairs exact buyer questions with direct, quotable answers</td><td>Every question and answer in JSON-LD must appear visibly in HTML on the same page</td></tr>
</tbody>
</table>
</div>
<figcaption>Core Schema.org properties for local service and storefront websites.</figcaption>
</figure>

Keep every property honest. Never add `aggregateRating` or fake star counts copied from another site unless you follow [Google's review snippet guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), and never stuff extra cities into `areaServed` that you do not actually serve.

## Copy-paste FAQPage JSON-LD template (and the visible-text rule)

`FAQPage` schema works best on a specific service page, right beneath a visible FAQ section that answers real buyer constraints: price ranges, turnaround times, service radius, allergens, insurance or emergency callout rules.

First, write the real visible Q&A on the page in plain HTML so human visitors read the exact same words. Here is how our made-up Maple & Main Bakery would add two Q&As to its cakes page before inserting JSON-LD:

<figure>
<div class="answer">
<p class="printout-head muted"><span>mapleandmain.example/cakes</span><span>Visible HTML on the page</span></p>
<div class="edit-text">
<p><strong>Do you make nut-free birthday cakes in Riverton?</strong></p>
<p>Yes. Maple &amp; Main Bakery bakes nut-free birthday cakes to order with at least three days' notice. An 8-inch cake starts at $48, with pickup at 12 Main Street or local delivery in Riverton for $8. Our cakes are baked in a kitchen that also handles tree nuts, using separate utensils and sanitized trays.</p>
<p><strong>Can I buy a whole birthday cake the same day without ordering ahead?</strong></p>
<p>Yes. We stock whole 6-inch and 8-inch vanilla and chocolate cakes at the counter from 8:00 AM Tuesday through Sunday until sold out. Call +1-555-019-2834 to hold one for pickup the same day.</p>
</div>
</div>
<figcaption>Example visible FAQ text for a made-up bakery. Always write your real policies and prices.</figcaption>
</figure>

Then paste the matching [Schema.org `FAQPage`](https://schema.org/FAQPage) JSON-LD onto the exact same page, keeping the questions and answers identical to the visible text:

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Do you make nut-free birthday cakes in Riverton?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Maple & Main Bakery bakes nut-free birthday cakes to order with at least three days' notice. An 8-inch cake starts at $48, with pickup at 12 Main Street or local delivery in Riverton for $8. Our cakes are baked in a kitchen that also handles tree nuts, using separate utensils and sanitized trays."
      }
    },
    {
      "@type": "Question",
      "name": "Can I buy a whole birthday cake the same day without ordering ahead?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. We stock whole 6-inch and 8-inch vanilla and chocolate cakes at the counter from 8:00 AM Tuesday through Sunday until sold out. Call +1-555-019-2834 to hold one for pickup the same day."
      }
    }
  ]
}
</script>
```

The visible-text rule is non-negotiable. [Google's General Structured Data Guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) prohibit marking up content hidden from visitors. Never paste `FAQPage` into `<head>` without showing the same Q&As visibly on the page.

Not sure which questions to include? Start with [which missing buyer facts to add before writing schema](/blog/chatgpt-recommends-my-competitor/), or [see an example FAQ JSON-LD file from the $9 MentionTally repair report](/blog/ai-brand-mentions-vs-citations/#what-the-9-report-gives-you-to-edit) that maps missed buyer questions straight into a paste-ready file with `TODO` slots for your verified answers.

## How to validate your schema and check what is on your homepage today

One stray comma breaks a JSON-LD block, and many WordPress SEO plugins already output a basic `Organization` or `WebSite` graph that can duplicate what you paste. Before publishing, run three checks:

1. **Validate syntax in [Schema Markup Validator](https://validator.schema.org/).** Fix every error and confirm you do not have duplicate `LocalBusiness` blocks showing conflicting phone numbers.
2. **Test `LocalBusiness` in [Google's Rich Results Test](https://search.google.com/test/rich-results).** Ignore the absence of an `FAQPage` badge there since Google phased out FAQ rich result reporting; rely on the Schema Markup Validator for `FAQPage` syntax.
3. **Check what is on your homepage today.** Enter your domain on [the MentionTally home page](/#check). Alongside your 0 to 100 visibility score, the free homepage technical check reports **Structured data on your homepage** (every detected Schema.org type, or `None`), blocked AI crawlers in `robots.txt`, sitemap and `llms.txt (optional)`.

On WordPress, Squarespace, Wix or Shopify, edit the platform's built-in Local Business fields first rather than pasting a second conflicting JSON-LD block.

## What schema cannot fix on its own

Four gaps still stop AI assistants from recommending you even when your JSON-LD validates cleanly:

- **Blocked AI crawlers.** If `robots.txt` or Cloudflare blocks `OAI-SearchBot` or `PerplexityBot`, crawlers cannot read your schema (see [robots.txt rules for AI crawlers](/blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/)).
- **Thin brochure copy.** Schema mirrors what is on the page; it cannot invent prices, hours or specialties your service pages omit (see [how to write service pages ChatGPT and Perplexity cite](/blog/write-service-pages-chatgpt-perplexity-cite/)).
- **Conflicting directories.** Keep your Name, Address, Phone and hours identical across your site and the third-party directories assistants cross-check.
- **Confusing code hygiene with visibility.** You can [see how MentionTally scores visibility independently of schema checklists](/methodology/) using four deterministic weights: mentions vs. the top brand (35%), appearance position (25%), engine coverage (20%) and cited sources (20%).

## Check your homepage structured data and get paste-ready JSON-LD

The free MentionTally check asks AI assistants the questions a buyer in your category would ask, scores your visibility from 0 to 100, and runs a homepage technical check showing your detected structured data types and any blocked AI crawlers. No email or account is needed.

If you want files ready to hand to your developer, the **$9 one-time repair report** includes the buyer questions, full answers, cited pages, prioritised edits with evidence, and paste-ready `LocalBusiness` or `Organization` JSON-LD, `FAQ` JSON-LD built around the questions from your scan, and `robots.txt` lines where needed. One payment, no subscription and no dashboard.

<p class="actions"><a class="btn" href="/#check">Check my visibility for free</a><a class="btn ghost" href="/?plan=repair#check">Get the $9 repair report</a></p>
