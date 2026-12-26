import crypto from 'node:crypto';
import fs from 'node:fs';
import { promises as fsPromises } from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import News from '../models/News.js';
import ContactMessage from '../models/ContactMessage.js';
import SiteSettings from '../models/SiteSettings.js';
import { siteDefaults } from '../config/siteDefaults.js';
import { requireAdmin } from '../auth.js';
import { requestOriginIsAllowed } from '../config/origin.js';

const router = Router();
// In production this can point at a persistent disk (for example, Render's
// /var/data/uploads). Locally and in Docker it continues to use ./uploads.
const uploadDirectory = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });
const acceptedTypes = new Map([
  ['image/jpeg', '.jpg'], ['image/png', '.png'], ['image/webp', '.webp'], ['image/gif', '.gif'],
]);
const maxUploadBytes = 10 * 1024 * 1024;
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxUploadBytes, files: 1, fields: 10 },
  fileFilter: (req, file, callback) => callback(null, acceptedTypes.has(file.mimetype)),
});

function requireSameOrigin(req, res, next) {
  if (requestOriginIsAllowed(req)) return next();
  return res.status(403).json({ error: 'Cross-site requests are not allowed.' });
}

function validId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid resource identifier.' });
  return next();
}

function imageExtension(buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return '.jpg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  if (buffer.subarray(0, 6).toString('ascii') === 'GIF87a' || buffer.subarray(0, 6).toString('ascii') === 'GIF89a') return '.gif';
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return '.webp';
  return null;
}

router.use(requireSameOrigin, requireAdmin, (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
const safe = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
const clean = (value) => typeof value === 'string' ? value.trim() : '';
const slugFrom = (value) => clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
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
  const slug = clean(body.slug).toLowerCase() || slugFrom(title) || `news-${Date.now()}`;
  const featuredImage = clean(body.featuredImage);
  const video = clean(body.video);
  const gallery = asArray(body.gallery);
  const format = ['article', 'image', 'video', 'short', 'live'].includes(body.format) ? body.format : 'article';
  const content = clean(body.content) || (['video', 'short', 'live'].includes(format) ? clean(body.summary) || title : '');
  if (!title || !slug || !content) throw Object.assign(new Error('Title and article content are required.'), { status: 400 });
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw Object.assign(new Error('Slug may only contain lowercase letters, numbers, and hyphens.'), { status: 400 });
  if (![featuredImage, ...gallery].every(isImageUrl)) throw Object.assign(new Error('Image links must be http(s) URLs or uploaded image files.'), { status: 400 });
  if (!isSocialVideoUrl(video)) throw Object.assign(new Error('Video links must be from YouTube, Instagram, or Facebook.'), { status: 400 });
  const status = body.status === 'published' ? 'published' : 'draft';
  const language = body.language === 'en' ? 'en' : 'hi';
  return {
    title, slug, featuredImage, video, gallery, status, format, language,
    summary: clean(body.summary), content, category: clean(body.category), country: clean(body.country),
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

const profile = (value) => ({
  name: clean(value?.name), role: clean(value?.role), bio: clean(value?.bio), image: clean(value?.image),
});
const externalUrl = (value) => {
  const url = clean(value);
  if (!url) return '';
  try { return ['http:', 'https:'].includes(new URL(url).protocol) ? url : null; } catch { return null; }
};

router.get('/settings', safe(async (req, res) => {
  const settings = await SiteSettings.findOne({ key: 'site' }).lean();
  res.json(settings || siteDefaults);
}));

router.put('/settings', safe(async (req, res) => {
  const founder = profile(req.body?.founder);
  const coFounder = profile(req.body?.coFounder);
  const mission = clean(req.body?.mission);
  const vision = clean(req.body?.vision);
  const social = Object.fromEntries(['instagram', 'facebook', 'youtube', 'x'].map((key) => [key, externalUrl(req.body?.social?.[key])]));
  const whatsapp = clean(req.body?.social?.whatsapp).replace(/\D/g, '');
  if (![founder.image, coFounder.image].every(isImageUrl)) throw Object.assign(new Error('Profile photos must be http(s) URLs or uploaded image files.'), { status: 400 });
  if (Object.values(social).some((url) => url === null)) throw Object.assign(new Error('Social media links must be valid http(s) URLs.'), { status: 400 });
  if (clean(req.body?.social?.whatsapp) && (whatsapp.length < 8 || whatsapp.length > 15)) throw Object.assign(new Error('Enter a WhatsApp number with country code.'), { status: 400 });
  const settings = await SiteSettings.findOneAndUpdate({ key: 'site' }, { founder, coFounder, mission, vision, social: { ...social, whatsapp } }, { upsert: true, new: true, runValidators: true }).lean();
  res.json(settings);
}));

router.get('/articles/:id', validId, safe(async (req, res) => {
  const article = await News.findById(req.params.id).lean();
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  return res.json(article);
}));

router.post('/articles', safe(async (req, res) => {
  const article = await News.create(articleData(req.body));
  res.status(201).json(article);
}));

router.put('/articles/:id', validId, safe(async (req, res) => {
  const article = await News.findByIdAndUpdate(req.params.id, articleData(req.body), { runValidators: true, returnDocument: 'after' });
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  return res.json(article);
}));

router.delete('/articles/:id', validId, safe(async (req, res) => {
  const article = await News.findByIdAndDelete(req.params.id);
  if (!article) return res.status(404).json({ error: 'Article not found.' });
  return res.status(204).end();
}));

router.post('/media', upload.single('file'), safe(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Upload a JPG, PNG, WebP, or GIF image up to 10 MB.' });
  const extension = imageExtension(req.file.buffer);
  if (!extension || extension !== acceptedTypes.get(req.file.mimetype)) return res.status(400).json({ error: 'The file contents do not match the declared image type.' });
  const filename = `${crypto.randomUUID()}${extension}`;
  await fsPromises.writeFile(path.join(uploadDirectory, filename), req.file.buffer, { flag: 'wx' });
  return res.status(201).json({ url: `/uploads/${filename}`, type: req.file.mimetype, size: req.file.size });
}));

export default router;
