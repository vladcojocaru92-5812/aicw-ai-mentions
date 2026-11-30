import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const schema = z.object({
  title: z.string(),
  description: z.string(),
  published: z.coerce.date(),
  updated: z.coerce.date().optional(),
});

// Guides live under /blog/, tool comparisons under /compare/; both print on the same article sheet.
const blog = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/blog' }), schema });
const compare = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/compare' }), schema });

export const collections = { blog, compare };
