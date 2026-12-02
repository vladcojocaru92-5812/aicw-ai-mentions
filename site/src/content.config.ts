import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const schema = z.object({
  title: z.string(),
  description: z.string(),
  // Optional SERP overrides so on-page H1 and lead stay expressive while <title> and meta description fit search snippets.
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  published: z.coerce.date(),
  updated: z.coerce.date().optional(),
  verified: z.coerce.date().optional(),
  ogImage: z.string().optional(),
  competitor: z
    .object({
      name: z.string(),
      url: z.string().url().optional(),
    })
    .optional(),
  faq: z
    .array(
      z.object({
        q: z.string(),
        a: z.string(),
      }),
    )
    .optional(),
  // Root-relative paths such as '/blog/slug/' or '/compare/slug/'.
  related: z.array(z.string()).optional(),
});

// Guides live under /blog/, tool comparisons under /compare/; both print on the same article sheet.
const blog = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/blog' }), schema });
const compare = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/compare' }), schema });

export const collections = { blog, compare };
