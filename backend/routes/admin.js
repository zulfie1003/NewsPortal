import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import News from '../models/News.js';
import ContactMessage from '../models/ContactMessage.js';
import { requireAdmin } from '../auth.js';

const router = Router();
const uploadDirectory = path.join(process.cwd(), 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });
const acceptedTypes = new Map([
  ['image/jpeg', '.jpg'], ['image/png', '.png'], ['image/webp', '.webp'], ['image/gif', '.gif'],
]);
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (req, file, callback) => callback(null, `${crypto.randomUUID()}${acceptedTypes.get(file.mimetype) || ''}`),
  }),
  limits: { fileSize: 50 * 1024 * 1024, files: 1, fields: 10 },
  fileFilter: (req, file, callback) => callback(null, acceptedTypes.has(file.mimetype)),
});

router.use(requireAdmin);
const safe = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const clean = (value) => typeof value === 'string' ? value.trim() : '';
const isImageUrl = (value) => !value || value.startsWith('/uploads/') || /^https?:\/\//i.test(value);
const asArray = (value) => Array.isArray(value) ? value.map(clean).filter(Boolean) : clean(value).split('\n').map((item) => item.trim()).filter(Boolean);
const isSocialVideoUrl = (value) => {
  if (!value) return true;
  try {
    const host = new URL(value).hostname.toLowerCase().replace(/^www\./, '');
    return host === 'youtu.be' || host === 'fb.watch' || host.endsWith('.youtube.com') || host === 'youtube.com' || host.endsWith('.instagram.com') || host === 'instagram.com' || host.endsWith('.facebook.com') || host === 'facebook.com';
  } catch { return false; }
};

function articleData(body) {
  const title = clean(body.title);
  const slug = clean(body.slug).toLowerCase();
  const featuredImage = clean(body.featuredImage);
  const video = clean(body.video);
  const gallery = asArray(body.gallery);
  if (!title || !slug || !clean(body.content)) throw Object.assign(new Error('Title, slug, and article content are required.'), { status: 400 });
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Object.assign(new Error('Slug may only contain lowercase letters, numbers, and hyphens.'), { status: 400 });
  if (![featuredImage, ...gallery].every(isImageUrl)) throw Object.assign(new Error('Image links must be http(s) URLs or uploaded image files.'), { status: 400 });
  if (!isSocialVideoUrl(video)) throw Object.assign(new Error('Video links must be from YouTube, Instagram, or Facebook.'), { status: 400 });
  const status = body.status === 'published' ? 'published' : 'draft';
  const format = ['article', 'image', 'video', 'short', 'live'].includes(body.format) ? body.format : 'article';
  const language = body.language === 'en' ? 'en' : 'hi';
  return {
    title, slug, featuredImage, video, gallery, status, format, language,
    summary: clean(body.summary), content: clean(body.content), category: clean(body.category), country: clean(body.country),
    state: clean(body.state), district: clean(body.district), location: clean(body.location), author: clean(body.author),
    sourceUrl: clean(body.sourceUrl), tags: asArray(body.tags), isBreaking: Boolean(body.isBreaking),
    isTrending: Boolean(body.isTrending), isFeatured: Boolean(body.isFeatured),
    ...(status === 'published' ? { publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date() } : { publishedAt: null }),
  };
}

router.get('/dashboard', safe(async (req, res) => {
  const [totalArticles, publishedArticles, draftArticles, recentArticles] = await Promise.all([
    News.countDocuments(), News.countDocuments({ status: 'published' }), News.countDocuments({ status: 'draft' }),
    News.find().select('title slug status publishedAt').sort({ updatedAt: -1 }).limit(5).lean(),
  ]);
  res.json({ totalArticles, publishedArticles, draftArticles, recentArticles });
}));

router.get('/articles', safe(async (req, res) => {
  res.json(await News.find().sort({ updatedAt: -1 }).select('title slug status category updatedAt publishedAt featuredImage').limit(100).lean());
}));

router.get('/messages', safe(async (req, res) => {
  res.json(await ContactMessage.find().sort({ createdAt: -1 }).limit(100).lean());
}));

router.get('/articles/:id', safe(async (req, res) => {
  const article = await News.findById(req.params.id).lean();
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  return res.json(article);
}));

router.post('/articles', safe(async (req, res) => {
  const article = await News.create(articleData(req.body));
  res.status(201).json(article);
}));

router.put('/articles/:id', safe(async (req, res) => {
  const article = await News.findByIdAndUpdate(req.params.id, articleData(req.body), { runValidators: true, returnDocument: 'after' });
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  return res.json(article);
}));

router.delete('/articles/:id', safe(async (req, res) => {
  const article = await News.findByIdAndDelete(req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  return res.status(204).end();
}));

router.post('/media', upload.single('file'), safe(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Upload a JPG, PNG, WebP, or GIF image up to 50 MB.' });
  return res.status(201).json({ url: `/uploads/${req.file.filename}`, type: req.file.mimetype, size: req.file.size });
}));

export default router;
