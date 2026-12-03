import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildCollectionSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildSchemaGraph,
  buildSoftwareSchema,
  buildWebSiteSchema,
  countWords,
  estimateReadingMinutes,
  serializeJsonLd,
} from './seo.ts';

const SITE = new URL('https://mentiontally.com');

test('countWords strips HTML, markdown links and code fences', () => {
  const md = '## Heading\n\nCheck [your site](/blog/test/) and <strong>details</strong>.\n```json\n{"a": 1}\n```';
  assert.equal(countWords(md), 6);
  assert.equal(estimateReadingMinutes(440), 2);
  assert.equal(estimateReadingMinutes(50), 1);
});

test('serializeJsonLd escapes closing script characters', () => {
  const out = serializeJsonLd({ text: '</script><img onerror=1>' });
  assert.equal(out.includes('<'), false);
  assert.equal(out.includes('\\u003c/script>'), true);
});

test('buildArticleSchema sets BlogPosting for guides and Article + mentions for comparisons', () => {
  const guide = buildArticleSchema({
    title: 'How to Check ChatGPT',
    description: 'Plain guide.',
    published: new Date('2026-11-30'),
    pathname: '/blog/how-to-check/',
    wordCount: 950,
    isComparison: false,
    site: SITE,
  });
  assert.equal(guide['@type'], 'BlogPosting');
  assert.equal(guide.wordCount, 950);
  assert.equal(guide.url, 'https://mentiontally.com/blog/how-to-check/');
  assert.deepEqual(guide.image, {
    '@type': 'ImageObject',
    url: 'https://mentiontally.com/og-image.png',
    width: 1200,
    height: 630,
  });

  const comparison = buildArticleSchema({
    title: 'OtterlyAI vs. MentionTally',
    description: 'Comparison.',
    published: new Date('2026-11-30'),
    updated: new Date('2026-12-02'),
    pathname: '/compare/otterlyai-vs-mentiontally/',
    wordCount: 974,
    isComparison: true,
    site: SITE,
    competitor: { name: 'OtterlyAI', url: 'https://otterly.ai' },
  });
  assert.equal(comparison['@type'], 'Article');
  assert.equal(comparison.dateModified, '2026-12-02');
  assert.deepEqual(comparison.mentions, [
    { '@type': 'SoftwareApplication', name: 'OtterlyAI', url: 'https://otterly.ai' },
  ]);
});

test('buildFaqSchema returns null when empty and FAQPage when populated', () => {
  assert.equal(buildFaqSchema([]), null);
  const schema = buildFaqSchema([{ q: 'Is it free?', a: 'Yes.' }]);
  assert.equal(schema?.['@type'], 'FAQPage');
  assert.equal((schema?.mainEntity as Array<unknown>).length, 1);
});

test('buildSchemaGraph composes Organization, WebSite, SoftwareApplication, Breadcrumbs and CollectionPage', () => {
  const graph = buildSchemaGraph([
    buildOrganizationSchema(SITE),
    buildWebSiteSchema(SITE),
    buildSoftwareSchema(SITE),
    buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog/' }], SITE),
    buildCollectionSchema({
      name: 'Guides',
      description: 'AI visibility guides.',
      pathname: '/blog/',
      items: [{ title: 'Post 1', path: '/blog/post-1/' }],
      site: SITE,
    }),
    null,
  ]);
  assert.equal(graph['@context'], 'https://schema.org');
  assert.equal((graph['@graph'] as Array<unknown>).length, 5);
});
