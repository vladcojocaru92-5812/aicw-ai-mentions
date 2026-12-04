import { isoDate } from './dates.ts';

export const SITE_NAME = 'MentionTally';
export const DEFAULT_OG_IMAGE = '/og-image.png';
export const DEFAULT_OG_ALT = 'MentionTally: Does your brand show up in AI recommendations? An example scan of a bakery, with the buyer questions and the brands AI assistants named.';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface CompetitorMeta {
  name: string;
  url?: string;
}

export interface ArticleSchemaInput {
  title: string;
  description: string;
  published: Date;
  updated?: Date;
  pathname: string;
  wordCount: number;
  isComparison: boolean;
  site?: URL;
  ogImage?: string;
  competitor?: CompetitorMeta;
}

export interface CollectionSchemaInput {
  name: string;
  description: string;
  pathname: string;
  items: Array<{ title: string; path: string }>;
  site?: URL;
}

export function absoluteUrl(path: string, site?: URL): string | undefined {
  if (!site) return undefined;
  return new URL(path, site).href;
}

export function countWords(markdown?: string): number {
  if (!markdown) return 0;
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_`|~]/g, ' ');
  return plain
    .trim()
    .split(/\s+/)
    .filter((token) => /[a-z0-9]/i.test(token)).length;
}

export function estimateReadingMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / 220));
}

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

export function buildOrganizationSchema(site?: URL): Record<string, unknown> {
  const root = absoluteUrl('/', site);
  const logo = absoluteUrl('/favicon.svg', site);
  return {
    '@type': 'Organization',
    ...(root && { '@id': `${root}#organization`, url: root }),
    name: SITE_NAME,
    description: 'Free AI visibility checker and one-time repair reports for small businesses.',
    ...(logo && { logo: { '@type': 'ImageObject', url: logo } }),
  };
}

export function buildWebSiteSchema(site?: URL): Record<string, unknown> {
  const root = absoluteUrl('/', site);
  return {
    '@type': 'WebSite',
    ...(root && { '@id': `${root}#website`, url: root }),
    name: SITE_NAME,
    inLanguage: 'en',
    publisher: root ? { '@id': `${root}#organization` } : { '@type': 'Organization', name: SITE_NAME },
  };
}

export function buildSoftwareSchema(site?: URL): Record<string, unknown> {
  const root = absoluteUrl('/', site);
  const image = absoluteUrl(DEFAULT_OG_IMAGE, site);
  return {
    '@type': 'SoftwareApplication',
    ...(root && { '@id': `${root}#software`, url: root }),
    name: SITE_NAME,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    description: 'Free AI visibility checker for small businesses with deterministic 0 to 100 scoring and one-time repair and competitor reports.',
    ...(image && { image }),
    publisher: root ? { '@id': `${root}#organization` } : { '@type': 'Organization', name: SITE_NAME },
    offers: [
      {
        '@type': 'Offer',
        name: 'Free AI visibility check',
        price: '0',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        ...(root && { url: `${root}#check` }),
      },
      {
        '@type': 'Offer',
        name: 'AI visibility repair report',
        price: '9',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        ...(root && { url: `${root}#pricing` }),
      },
      {
        '@type': 'Offer',
        name: 'Beat Them competitor report',
        price: '19',
        priceCurrency: 'USD',
        availability: 'https://schema.org/InStock',
        ...(root && { url: `${root}#pricing` }),
      },
    ],
  };
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[], site?: URL): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => {
      const url = absoluteUrl(item.path, site);
      return {
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        ...(url && { item: url }),
      };
    }),
  };
}

export function buildFaqSchema(faqs: FaqItem[]): Record<string, unknown> | null {
  if (!faqs.length) return null;
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: a,
      },
    })),
  };
}

export function buildArticleSchema(input: ArticleSchemaInput): Record<string, unknown> {
  const { title, description, published, updated, pathname, wordCount, isComparison, site, ogImage = DEFAULT_OG_IMAGE, competitor } = input;
  const root = absoluteUrl('/', site);
  const pageUrl = absoluteUrl(pathname, site);
  const imageUrl = absoluteUrl(ogImage, site);
  const publisher = root ? { '@id': `${root}#organization` } : { '@type': 'Organization', name: SITE_NAME };

  return {
    '@type': isComparison ? 'Article' : 'BlogPosting',
    headline: title,
    description,
    inLanguage: 'en',
    articleSection: isComparison ? 'Tool comparisons' : 'AI visibility guides',
    datePublished: isoDate(published),
    dateModified: isoDate(updated ?? published),
    wordCount,
    author: publisher,
    publisher,
    ...(imageUrl && {
      image: {
        '@type': 'ImageObject',
        url: imageUrl,
        width: OG_IMAGE_WIDTH,
        height: OG_IMAGE_HEIGHT,
      },
    }),
    ...(pageUrl && {
      url: pageUrl,
      mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    }),
    ...(competitor && {
      mentions: [
        {
          '@type': 'SoftwareApplication',
          name: competitor.name,
          ...(competitor.url && { url: competitor.url }),
        },
      ],
    }),
  };
}

export function buildCollectionSchema(input: CollectionSchemaInput): Record<string, unknown> {
  const { name, description, pathname, items, site } = input;
  const pageUrl = absoluteUrl(pathname, site);
  return {
    '@type': 'CollectionPage',
    name,
    description,
    inLanguage: 'en',
    ...(pageUrl && { url: pageUrl }),
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => {
        const itemUrl = absoluteUrl(item.path, site);
        return {
          '@type': 'ListItem',
          position: index + 1,
          name: item.title,
          ...(itemUrl && { url: itemUrl }),
        };
      }),
    },
  };
}

export function buildSchemaGraph(nodes: Array<Record<string, unknown> | null | undefined>): Record<string, unknown> {
  const clean = nodes
    .filter((node): node is Record<string, unknown> => Boolean(node))
    .map((node) => {
      const { ['@context']: _ignored, ...rest } = node;
      return rest;
    });
  return {
    '@context': 'https://schema.org',
    '@graph': clean,
  };
}
