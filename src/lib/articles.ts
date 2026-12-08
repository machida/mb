import { getCollection } from 'astro:content';
import { publishedArticles } from './article-rules.mjs';

export async function articles() {
  return publishedArticles(await getCollection('articles')) as Awaited<
    ReturnType<typeof getCollection<'articles'>>
  >;
}
