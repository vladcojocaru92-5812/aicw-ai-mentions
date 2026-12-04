I launched [MentionTally](https://mentiontally.com) today. It checks whether AI assistants recommend a business when a buyer asks them, so before telling anyone about it, I ran the check on MentionTally itself.

I asked five questions a buyer might ask, like "What tools can check if ChatGPT recommends my business?" and "Cheap alternative to Profound or Peec AI for tracking brand mentions in AI answers". I sent them to two models with web search turned on: OpenAI's GPT-5.4 Nano and Perplexity Sonar.

MentionTally was named in 0 of the 10 answers. On launch day that's no surprise, since no page on the web mentions it yet. What was useful was where the answers came from: 116 pages on 96 different sites, and 61 of those pages had "best", "top" or "alternatives" in the address, lists like "best AI visibility tools for small businesses". Otterly.AI and Semrush each came up in 6 of the 10 answers.

Below is the method I used. Done by hand, it takes about an hour.

## Why asking once tells you very little

Type "best bakery in Riverton" into ChatGPT, see your name, and you have one answer, for one person, on one day. Three things can change it:

- Personalization. ChatGPT remembers things about you, and it may already know you own the bakery.
- Search or memory. Some answers come from a fresh web search, others from what the model learned in training. In my test, 3 of GPT's 5 answers listed no sources at all. A new or small business is rarely in a model's memory, so the answers that come from search are the ones you can do something about.
- Chance. Ask the same question twice and the list can change.

What you want is a small sample you can repeat: the same questions, on more than one assistant, logged the same way each time.

## Step 1: Write the questions a buyer would ask

Skip "Is Maple & Main Bakery any good?". Someone who already knows your name isn't the person you're missing. Ask what people type before they've heard of you:

- Where can I order a custom birthday cake in Riverton?
- Best bakery for gluten-free bread in Riverton?
- Who delivers cupcakes for an office party in Riverton?

Name the service and the place, the way people actually phrase it. Five or six questions cover most businesses: one for each main service, plus one for the thing you most want to be known for.

## Step 2: Start from a clean session

In ChatGPT, open a Temporary Chat, which doesn't use or save memories. For other assistants, log out or use a private browser window.

Then check whether the answer used web search. When ChatGPT searches, it shows the sources it read; an answer with no sources came from the model's memory. Log both kinds, but keep them apart.

## Step 3: Ask more than one assistant, more than once

Your buyers don't all use ChatGPT. Ask each question on ChatGPT, Perplexity and Gemini at least. If you can, ask again on a different day. A name that shows up in both runs is a much safer result than one that showed up once.

Use the apps the way a buyer does. Answers from the APIs, which is how I ran my test above, can differ from what a signed-in user sees in the app.

## Step 4: Log every answer the same way

One spreadsheet row per answer is enough. There's a [blank version of this log you can copy](https://mentiontally.com/blog/how-to-check-if-chatgpt-recommends-your-business/) on the MentionTally blog.

| Question | Assistant | Date | Named you? | Named instead | Pages cited |
|---|---|---|---|---|---|
| Custom birthday cake in Riverton | ChatGPT | 2026-12-04 | No | Sugar Street Bakery, The Flour Room | citymenus.example/riverton/bakeries |
| Custom birthday cake in Riverton | Perplexity | 2026-12-04 | Yes | Sugar Street Bakery | mapleandmain.example |

Count a mention only when the answer names your business, a name it trades under, or your domain. If your site appears in the sources but your name isn't in the text, the assistant read your site and still recommended someone else. Log that separately, because the fix is different.

Then count: you were named in X of Y answers. That's your baseline.

## Step 5: Read the pages the answers cited

The cited pages tell you what to fix. Open each one and search it for your name (Ctrl+F or Cmd+F). Most will fall into one of these groups:

- Pages from other businesses, often a service page that answers the question better than anything on your site.
- Lists, guides and directories ("best bakeries in Riverton", a local food guide, a review site) that name your competitors and not you.
- Pages that do name you, sometimes with an old phone number or the wrong opening hours.

In my test, more than half of the cited pages were "best tools" or "alternatives" pages, and many were written by the tools themselves, each one including itself. That told me exactly where MentionTally needs to show up. For a bakery, the same reading shows which local guides and directories the assistants rely on. If one competitor keeps getting named instead of you, [this walkthrough of a competitor's cited pages](https://mentiontally.com/blog/chatgpt-recommends-my-competitor/) shows what to look for on each one.

## Step 6: Check that AI crawlers can read your site

An assistant can't cite a site it can't fetch. Open `yourdomain.com/robots.txt` and look for these user agents:

- `OAI-SearchBot`, which ChatGPT search uses, and `ChatGPT-User`, which fetches pages for a user during a chat
- `PerplexityBot` and `Perplexity-User`
- `GPTBot`, which collects training data for OpenAI's models. Blocking it is a fair choice and doesn't take you out of ChatGPT search.

`Disallow: /` under any of the first four keeps you out of those answers. If your site sits behind a CDN or a security plugin, check its bot settings as well. Cloudflare, for one, has a setting that blocks AI crawlers at the network level, so robots.txt can look fine while the bots are still turned away. I wrote up the [robots.txt rules for AI crawlers](https://mentiontally.com/blog/robots-txt-for-ai-crawlers-chatgpt-perplexity/) separately, with rules you can paste and the Cloudflare setting to check.

While you're there, read your homepage the way a crawler does. Near the top, in plain text, it should say what you are and where: "Maple & Main is a bakery in Riverton that makes custom cakes and gluten-free bread." That sentence is what lets an assistant match you to a buyer's question.

## What to do when you're not named

Match the fix to what you found:

1. Crawlers are blocked: allow them in robots.txt and in your CDN or plugin settings.
2. Your site doesn't say what you do: add one plain sentence with the service and the place near the top of the homepage.
3. No page answers the question: write one. If buyers ask about custom birthday cakes, a page about custom birthday cakes, with prices, lead time and how to order, will do far more than one line on your menu page.
4. The pages the assistants read don't mention you: get onto them. Claim the directory listing, ask the author of the list to add you, and correct wrong details where you find them.
5. A wrong phone number keeps coming back: search your business name with the old number to find where it's written, and fix it at the source.

Then ask the same questions again in 30 to 60 days. Answers that come from web search follow the pages they read, so they change once search engines have picked up your fixes.

## Doing it without the spreadsheet

I built MentionTally to run this check for me, which is why I'm writing about it. The [free check](https://mentiontally.com) asks two buyer questions on GPT-5.4 Nano and Perplexity Sonar and tells you, in about a minute, whether you were named and how many other businesses were named instead. The $9 report asks six questions on three assistants and gives you every answer in full, the pages they cited, the contact details they gave for you, and the fixes in order.

The method above works just as well by hand. It only takes longer.

If you try it on your own business, I'm curious what the cited pages turned out to be: your competitors' own pages, or lists and directories?
