import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publishedArticles, articlePath, dateLabel } from '../src/lib/article-rules.mjs';
const entry = (id, draft = false, date = '2026-12-08') => ({
  id: String(id),
  data: { articleId: id, draft, date },
});

test('drafts are excluded and published articles are newest first', () => {
  assert.deepEqual(
    publishedArticles([entry(1), entry(2, true), entry(3, false, '2026-12-09')]).map(
      (item) => item.id,
    ),
    ['3', '1'],
  );
});
test('missing publication decision fails closed', () => {
  const post = entry(1);
  delete post.data.draft;
  assert.deepEqual(publishedArticles([post]), []);
});
test('titles do not affect article URLs', () => {
  assert.equal(articlePath(123), '/article/123');
});
test('duplicate or invalid numbers stop the build', () => {
  for (const entries of [[entry(1), entry(1)], [entry(0)], [entry(1.2)]]) {
    assert.throws(() => publishedArticles(entries));
  }
});
test('changing the article number without the filename is rejected', () => {
  assert.throws(() => publishedArticles([{ ...entry(1), id: '2' }]));
});
test('archive dates use Japan time', () => {
  assert.equal(dateLabel('2026-12-31T16:00:00Z'), '2027-01-01');
});
