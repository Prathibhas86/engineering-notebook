import { penPattern, penMessage } from './codepen';
import { categories } from './categories';
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    pubDate: z.coerce.date(),
    category: z.enum(categories),
    series: z.string().trim().min(1).optional(),
    tags: z.array(z.string()),
    draft: z.boolean().default(false),
    codepenUrl: z.string().regex(penPattern, penMessage).optional(),
  }),
});

export const collections = { blog };
