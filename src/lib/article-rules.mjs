export function publishedArticles(entries) {
  const ids = new Set();
  for (const entry of entries) {
    const id = entry.data.articleId;
    if (!Number.isSafeInteger(id) || id < 1 || ids.has(id)) {
      throw new Error(`記事番号は重複しない正の整数にしてください: ${id}`);
    }
    if (entry.id !== String(id)) {
      throw new Error(`記事番号とファイル名が一致しません: ${entry.id}.md / ${id}`);
    }
    ids.add(id);
  }
  return entries
    .filter(({ data }) => data.draft === false)
    .sort(
      (a, b) =>
        new Date(b.data.date).getTime() - new Date(a.data.date).getTime() ||
        b.data.articleId - a.data.articleId,
    );
}

export function articlePath(id) {
  return `/article/${id}`;
}

export function dateLabel(date) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date(date));
}
