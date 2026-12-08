import rss from '@astrojs/rss';
import { articles } from '../lib/articles';
import { articlePath } from '../lib/article-rules.mjs';
import site from '../data/site.json';
export async function GET() {
  return rss({
    title: site.title,
    description: site.description,
    site: 'https://mxchida.com',
    items: (await articles()).map(({ data }) => ({
      title: data.title,
      pubDate: data.date,
      description: data.summary,
      link: articlePath(data.articleId),
    })),
    customData: '<language>ja</language>',
  });
}
