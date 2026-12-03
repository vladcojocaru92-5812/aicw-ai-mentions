import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

// Generated from the content collections so /llms.txt always stays in sync with published guides and comparisons.
export const GET: APIRoute = async ({ site }) => {
  const link = (path: string) => (site ? new URL(path, site).href : path);
  const sortNewest = <T extends { id: string; data: { published: Date } }>(items: T[]) =>
    [...items].sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf() || a.id.localeCompare(b.id));

  const posts = sortNewest(await getCollection('blog'));
  const comparisons = sortNewest(await getCollection('compare'));

  const lines: string[] = [
    '# MentionTally',
    '',
    '> Free AI visibility checker and one-time repair reports for small businesses. MentionTally asks AI models buyer questions for a business category, records which brands get named, in what order, and which pages get cited, and computes a deterministic 0 to 100 visibility score.',
    '',
    '## Product summary',
    '',
    '- Free visibility check ($0): 0 to 100 overall score, per-model scores, and score components with weights.',
    '- Repair report ($9 once, no subscription): 6 buyer questions asked to AI assistants with web search. For each answer, whether the business is named and its site cited, and who is named instead; the pages the answers cite and whether they name the business; phone, email and website in the answers checked against the site; actions, each with its evidence; paste-ready files where the site needs them (robots.txt rules for AI crawlers, Organization or LocalBusiness JSON-LD, FAQ JSON-LD with the questions); every answer in full, dated.',
    '- Beat Them report ($19 once, no subscription): everything in the repair report plus 2 head-to-head questions and the 3 most named competitors side by side: who is named most on each question, the sources that name them and not the business, and their own pages the answers cite.',
    '- Scoring weights (deterministic, no LLM judge, no sentiment score): mentions vs top brand 35%, appearance position 25%, engine coverage 20%, cited sources vs top brand 20%.',
    '- Scans ask AI assistants through their APIs, with web search, so a signed-in buyer chat can show a different answer.',
    '',
    '## Core pages',
    '',
    `- [Home: Free AI Visibility Checker for Small Businesses](${link('/')}): Request a free AI visibility score and see pricing for the $9 repair report and $19 Beat Them report.`,
    `- [Paid Reports](${link('/reports/')}): What the $9 repair report and the $19 Beat Them report contain, why they are priced once instead of monthly, and when a subscription tracker is the better buy.`,
    `- [Scoring Methodology](${link('/methodology/')}): Full breakdown of the deterministic 0 to 100 visibility score formula (35% mentions, 25% position, 20% coverage, 20% citations), score bands, worked example, and scan limits.`,
    `- [AI Visibility Guides](${link('/blog/')}): Plain how-tos for checking what ChatGPT and other AI assistants say about a small business and deciding which page to edit.`,
    `- [AI Visibility Tools Compared](${link('/compare/')}): Side-by-side comparisons of MentionTally with other AI visibility checkers and manual checks.`,
    '',
  ];

  if (posts.length > 0) {
    lines.push('## Guides', '');
    for (const post of posts) {
      lines.push(`- [${post.data.title}](${link(`/blog/${post.id}/`)}): ${post.data.description}`);
    }
    lines.push('');
  }

  if (comparisons.length > 0) {
    lines.push('## Comparisons', '');
    for (const item of comparisons) {
      lines.push(`- [${item.data.title}](${link(`/compare/${item.id}/`)}): ${item.data.description}`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
