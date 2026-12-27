import { Router } from 'express';
import News from '../models/News.js';

const router = Router();
const publicPages = ['', '/latest', '/india', '/world', '/uttar-pradesh', '/about', '/contact', '/live-tv'];

const xml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

function siteUrl(req) {
  const configured = process.env.SITE_URL || process.env.FRONTEND_ORIGIN;
  if (configured) {
    try { return new URL(configured).origin; } catch { /* Use request fallback locally. */ }
  }
  return `${req.protocol}://${req.get('host')}`;
}

export function sitemapXml(baseUrl, articles) {
  const urls = [
    ...publicPages.map((path) => ({ loc: `${baseUrl}${path}`, priority: path ? '0.7' : '1.0' })),
    ...articles.map((article) => ({
      loc: `${baseUrl}/news/${encodeURIComponent(article.slug)}`,
      lastmod: (article.updatedAt || article.publishedAt)?.toISOString(),
      priority: '0.8',
    })),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((entry) => `  <url><loc>${xml(entry.loc)}</loc>${entry.lastmod ? `<lastmod>${xml(entry.lastmod)}</lastmod>` : ''}<changefreq>daily</changefreq><priority>${entry.priority}</priority></url>`).join('\n')}\n</urlset>`;
}

router.get('/robots.txt', (req, res) => {
  const baseUrl = siteUrl(req);
  res.type('text/plain').set('Cache-Control', 'public, max-age=3600').send(`User-agent: *\nAllow: /\nDisallow: /wp-admin/\nSitemap: ${baseUrl}/sitemap.xml\n`);
});

router.get('/sitemap.xml', async (req, res, next) => {
  try {
    const articles = await News.find({ status: 'published', publishedAt: { $lte: new Date() }, isDemo: { $ne: true } })
      .select('slug publishedAt updatedAt').sort({ publishedAt: -1 }).limit(50000).lean();
    res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(sitemapXml(siteUrl(req), articles));
  } catch (error) { next(error); }
});

export default router;
