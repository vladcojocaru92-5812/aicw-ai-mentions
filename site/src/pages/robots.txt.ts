import type { APIRoute } from 'astro';

// Explicit allow rules for search and AI answer crawlers, plus disallows for private/utility routes.
// Emits Sitemap automatically once `site` is configured in astro.config.mjs.
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'Google-Extended',
  'PerplexityBot',
  'ClaudeBot',
  'Claude-SearchBot',
  'Applebot-Extended',
];

export const GET: APIRoute = ({ site }) => {
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    'Disallow: /thanks/',
    'Disallow: /score/',
    'Disallow: /r/',
    '',
    ...AI_CRAWLERS.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', 'Disallow: /api/', 'Disallow: /thanks/', 'Disallow: /score/', 'Disallow: /r/', '']),
  ];

  if (site) {
    lines.push(`Sitemap: ${new URL('/sitemap.xml', site).href}`, '');
  }

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
