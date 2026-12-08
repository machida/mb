import { createServer } from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

// Test the built HTML, not the dev server's different content/routing behavior.
async function serve(directory) {
  const root = path.resolve(directory);
  const server = createServer(async (request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    let file = path.resolve(root, relative);
    if (!file.startsWith(`${root}/`)) {
      response.writeHead(404).end();
      return;
    }
    if (!path.extname(file)) file += '.html';
    let status = 200;
    try {
      await stat(file);
    } catch {
      file = path.join(root, '404.html');
      status = 404;
    }
    const types = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.svg': 'image/svg+xml',
      '.webp': 'image/webp',
      '.xml': 'application/xml',
    };
    try {
      response.writeHead(status, {
        'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      });
      response.end(await readFile(file));
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, url: `http://127.0.0.1:${server.address().port}` };
}

await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true });
try {
  for (const [directory, fixture] of [
    ['dist', false],
    ['.test-dist', true],
  ]) {
    const { server, url } = await serve(directory);
    try {
      for (const [name, width, height] of [
        ['desktop', 1440, 1000],
        ['mobile', 390, 844],
      ]) {
        const page = await browser.newPage({ viewport: { width, height } });
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.goto(url);
        assert.equal(await page.locator('h1').textContent(), 'マチダのブログ');
        if (!fixture)
          assert.equal(await page.locator('.empty').textContent(), '記事がまだありません');
        else {
          await page.getByRole('link', { name: /デザインとコード/ }).click();
          assert.equal(new URL(page.url()).pathname, '/article/123');
          assert.equal(await page.locator('h1').textContent(), 'デザインとコードのあいだ');
          assert.equal(await page.locator('script').count(), 0);
        }
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        );
        assert.equal(overflow, false, `${directory} ${name}: horizontal overflow`);
        assert.equal(
          await page
            .locator('img')
            .evaluateAll((images) =>
              images.every((image) => image.complete && image.naturalWidth > 0),
            ),
          true,
        );
        await page.screenshot({
          path: `artifacts/${fixture ? 'article' : 'home'}-${name}.png`,
          fullPage: true,
        });
        await page.getByRole('link', { name: 'ABOUT', exact: true }).first().click();
        assert.equal(await page.locator('h1').textContent(), 'ABOUT');
        await page.getByRole('link', { name: 'ARCHIVE', exact: true }).click();
        assert.match(await page.locator('h1').textContent(), /ARCHIVE/);
        const missing = await page.goto(`${url}/article/124`);
        assert.equal(missing.status(), 404);
        assert.match(await page.locator('h1').textContent(), /見つかりません/);
        assert.deepEqual(errors, []);
        await page.close();
      }
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  }
} finally {
  await browser.close();
}
console.log(
  'Desktop/mobile verified: empty state, article URL, images, navigation, draft 404, no overflow.',
);
