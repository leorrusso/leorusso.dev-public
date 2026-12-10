import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const postSchema = {
  title: z.string(),
  description: z.string(),
  pubDate: z.coerce.date(),
  tags: z.array(z.string()).optional(),
  heroImage: z.string().optional(),
};

const blog = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object(postSchema),
});

// New Portuguese posts only. Existing English files stay in `blog`.
const blogPt = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/blog-pt' }),
  schema: z.object({
    ...postSchema,
    // English filename slug, when this file is not named the same.
    translationOf: z.string().trim().min(1).optional(),
  }),
});

export const collections = { blog, blogPt };
