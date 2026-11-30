import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { isoDate } from '../lib/dates.ts';

// No sitemap until `site` is set in astro.config.mjs; Astro skips writing an empty 404 at build.
export const GET: APIRoute = async ({ site }) => {
  if (!site) return new Response(null, { status: 404 });
  const posts = await getCollection('blog');
  const comparisons = await getCollection('compare');
  const pages: Array<[string, Date?]> = [
    ['/'],
    ['/blog/'],
    ['/sample/beat-them/'],
    ...posts.map((p): [string, Date] => [`/blog/${p.id}/`, p.data.updated ?? p.data.published]),
    ...(comparisons.length ? [['/compare/'] as [string]] : []),
    ...comparisons.map((p): [string, Date] => [`/compare/${p.id}/`, p.data.updated ?? p.data.published]),
  ];
  const urls = pages.map(([path, date]) => `<url><loc>${new URL(path, site).href}</loc>${date ? `<lastmod>${isoDate(date)}</lastmod>` : ''}</url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml' },
  });
};
