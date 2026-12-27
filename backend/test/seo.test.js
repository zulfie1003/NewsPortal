import test from 'node:test';
import assert from 'node:assert/strict';
import { sitemapXml } from '../routes/seo.js';

test('sitemap contains canonical public pages and safely escaped published article URLs', () => {
  const output = sitemapXml('https://www.ctnews.example', [{
    slug: 'india-news-and-more', updatedAt: new Date('2026-12-26T12:00:00.000Z'),
  }]);
  assert.match(output, /<loc>https:\/\/www\.ctnews\.example<\/loc>/);
  assert.match(output, /<loc>https:\/\/www\.ctnews\.example\/news\/india-news-and-more<\/loc>/);
  assert.match(output, /<lastmod>2026-12-26T12:00:00.000Z<\/lastmod>/);
  assert.doesNotMatch(output, /wp-admin/);
});
