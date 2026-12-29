import { penPattern, penMessage } from './codepen';
import { categories } from './categories';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z
    .object({
      title: z.string().min(1),
      description: z.string().min(1),
      pubDate: z.coerce.date(),
      category: z.enum(categories),
      series: z.string().trim().min(1).optional(),
      summary: z.array(z.string().trim().min(1)).min(4).max(6).optional(),
      experiments: z
        .record(z.string().regex(/^try-[a-z0-9-]+$/), z.string().trim().min(1))
        .optional(),
      tags: z.array(z.string()),
      draft: z.boolean().default(false),
      codepenUrl: z.string().regex(penPattern, penMessage).optional(),
    })
    .refine((post) => post.draft || !!post.summary, {
      message: 'Published articles require four to six summary points.',
    }),
});

export const collections = { blog };
