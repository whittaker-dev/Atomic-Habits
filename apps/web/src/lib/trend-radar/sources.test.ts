import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { NewsItem } from './rss';
import { mergeNews } from './sources';

function news(url: string, publishedAt: string, source: string): NewsItem {
  return { id: url, title: url, url, summary: '', image: null, publishedAt, source };
}

test('gộp tin: bỏ bài trùng đường dẫn, mới nhất trước', () => {
  const merged = mergeNews(
    [
      {
        items: [
          news('a', '2026-12-01T08:00:00Z', 'GenK'),
          news('b', '2026-12-02T08:00:00Z', 'GenK'),
        ],
        error: null,
      },
      {
        items: [
          news('c', '2026-12-01T12:00:00Z', 'VnExpress'),
          news('a', '2026-12-01T08:00:00Z', 'VnExpress'),
        ],
        error: null,
      },
    ],
    'tin công nghệ',
  );
  assert.deepEqual(
    merged.items.map((i) => i.url),
    ['b', 'c', 'a'],
  );
  assert.equal(merged.error, null);
});

test('gộp tin: một nguồn hỏng thì vẫn hiện nguồn còn lại; tất cả hỏng mới báo lỗi', () => {
  const ok = { items: [news('a', '2026-12-01T08:00:00Z', 'GenK')], error: null };
  const broken = { items: [], error: 'Không tải được tin Tinh tế lúc này.' };
  assert.equal(mergeNews([ok, broken], 'tin công nghệ').error, null);
  assert.equal(
    mergeNews([broken, broken], 'tin công nghệ').error,
    'Không tải được tin công nghệ lúc này.',
  );
});
