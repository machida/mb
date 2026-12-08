import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import path from 'node:path';

const result = spawnSync(process.execPath, ['node_modules/astro/bin/astro.mjs', 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    ASTRO_TELEMETRY_DISABLED: '1',
    BLOG_CONTENT_DIR: './tests/fixtures/articles',
    ASTRO_OUT_DIR: './.test-dist',
  },
});
if (result.status !== 0) process.exit(result.status || 1);
mkdirSync('.test-dist/media', { recursive: true });
copyFileSync('static/brand/retro-hawaii-hero.webp', '.test-dist/media/test-cover.webp');
const read = (name) => readFileSync(path.join('.test-dist', name), 'utf8');
assert.ok(existsSync('.test-dist/article/123.html'));
assert.ok(!existsSync('.test-dist/article/124.html'));
assert.match(read('index.html'), /href="\/article\/123"/);
assert.match(read('article/123.html'), /https:\/\/mxchida.com\/article\/123/);
assert.doesNotMatch(read('article/123.html'), /<script|href="javascript:/i);
assert.match(read('feed.xml'), /https:\/\/mxchida.com\/article\/123/);
assert.match(read('sitemap.xml'), /https:\/\/mxchida.com\/article\/123/);
assert.ok(existsSync('.test-dist/archive/2026/12.html'));
for (const name of readdirSync('.test-dist', { recursive: true })) {
  if (/\.(html|xml|json|js)$/.test(name))
    assert.doesNotMatch(read(name), /PRIVATE-DRAFT-SENTINEL|非公開のテスト記事/);
}
console.log(
  'Static site verified: numeric URLs, draft exclusion, RSS, sitemap, archives, safe Markdown.',
);
