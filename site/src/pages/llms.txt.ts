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
    '# GEOX',
    '',
    '> Free AI visibility checker and one-time repair reports for small businesses. GEOX asks AI models buyer questions for a business category, records which brands get named, in what order, and which pages get cited, and computes a deterministic 0 to 100 visibility score.',
    '',
    '## Product summary',
    '',
    '- Free visibility check ($0): 0 to 100 overall score, per-model scores, and score components with weights.',
    '- Repair report ($9 once, no subscription): collected questions, answers, and cited pages behind the score, prioritized findings, one editing brief for a developer or AI editor, and paste-ready files matched to the findings (llms.txt, robots.txt rules for AI crawlers, FAQ JSON-LD markup, meta titles and descriptions).',
    '- Beat Them report ($19 once, no subscription): everything in the repair report plus side-by-side cards for up to three competitors the models named, their cited pages and domains, third-party sources to win, and a closing plan.',
    '- Scoring weights (deterministic, no LLM judge, no sentiment score): mentions vs top brand 35%, appearance position 25%, engine coverage 20%, cited sources vs top brand 20%.',
    '- Current scan APIs, all with web search: the free score asks GPT-5.4 Nano and Perplexity Sonar; paid reports add Gemini 3 Flash. Because scans use model APIs, a signed-in buyer chat can show a different answer.',
    '',
    '## Core pages',
    '',
    `- [Home: Free AI Visibility Checker for Small Businesses](${link('/')}): Request a free AI visibility score and see pricing for the $9 repair report and $19 Beat Them report.`,
    `- [Scoring Methodology](${link('/methodology/')}): Full breakdown of the deterministic 0 to 100 visibility score formula (35% mentions, 25% position, 20% coverage, 20% citations), score bands, worked example, and scan limits.`,
    `- [Sample: Beat Them Competitor Report](${link('/sample/beat-them/')}): One illustrative competitor card showing side-by-side metrics, why the rival wins, a battle plan, and sources to win.`,
    `- [AI Visibility Guides](${link('/blog/')}): Plain how-tos for checking what ChatGPT and Gemini say about a small business and deciding which page to edit.`,
    `- [AI Visibility Tools Compared](${link('/compare/')}): Side-by-side comparisons of GEOX with other AI visibility checkers and manual checks.`,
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
