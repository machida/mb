import { articles } from '../lib/articles';
import { articlePath } from '../lib/article-rules.mjs';
export async function GET() {
  const paths = [
    '/',
    '/about',
    '/archive',
    ...(await articles()).map(({ data }) => articlePath(data.articleId)),
  ];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((path) => `<url><loc>https://mxchida.com${path}</loc></url>`).join('')}</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
