import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const articles = defineCollection({
  loader: glob({
    pattern: '*.md',
    base: process.env.BLOG_CONTENT_DIR || './content/articles',
  }),
  schema: z.object({
    articleId: z.number().int().positive().max(Number.MAX_SAFE_INTEGER),
    title: z.string().trim().min(1),
    date: z.coerce.date(),
    draft: z.boolean().default(true),
    summary: z.string().default(''),
    image: z
      .string()
      .refine(
        (value) => value === '' || /^\/media\/[\w./-]+$/.test(value),
        '画像は /media/ 内のファイルを指定してください',
      )
      .default(''),
  }),
});

export const collections = { articles };
