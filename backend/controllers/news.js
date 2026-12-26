import mongoose from 'mongoose';
import News from '../models/News.js';
const live = () => ({ status: 'published', publishedAt: { $lte: new Date() } });
export async function list(req, res) {
  const q = live();
  for (const k of ['category', 'state', 'district', 'country'])
    if (typeof req.query[k] === 'string') q[k] = req.query[k];
  const language = ['hi', 'en'].includes(req.query.language) ? req.query.language : '';
  // Older articles predate the language field and are treated as Hindi for compatibility.
  if (language) q.language = language === 'hi' ? { $in: ['hi', null] } : 'en';
  if (['article', 'image', 'video', 'short', 'live'].includes(req.query.format)) q.format = req.query.format;
  if (req.query.media === 'image') q.featuredImage = { $exists: true, $ne: '' };
  if (req.query.media === 'video') q.video = { $exists: true, $ne: '' };
  if (req.query.world) q.country = { $ne: 'India' };
  if (req.query.cursor) {
    const [time, id] = String(req.query.cursor).split('_');
    const date = new Date(Number(time));
    if (isNaN(date) || !mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'Invalid cursor' });
    q.$or = [{ publishedAt: { $lt: date } }, { publishedAt: date, _id: { $lt: id } }];
  }
  let rows = await News.find(q).select('-content').sort({ publishedAt: -1, _id: -1 }).limit(9).lean();
  // Do not leave the website empty while the editorial team is building its second-language archive.
  if (language && rows.length === 0) {
    delete q.language;
    rows = await News.find(q).select('-content').sort({ publishedAt: -1, _id: -1 }).limit(9).lean();
  }
  const items = rows.slice(0, 8), last = items.at(-1);
  res.json({ items, nextCursor: rows.length > 8 ? `${last.publishedAt.getTime()}_${last._id}` : null });
}
export const flagged = (flag) => async (req, res) => {
  const q = { ...live(), [flag]: true };
  const language = ['hi', 'en'].includes(req.query.language) ? req.query.language : '';
  if (language) q.language = language === 'hi' ? { $in: ['hi', null] } : 'en';
  let rows = await News.find(q).select('-content').sort({ publishedAt: -1 }).limit(8).lean();
  if (language && rows.length === 0) {
    delete q.language;
    rows = await News.find(q).select('-content').sort({ publishedAt: -1 }).limit(8).lean();
  }
  res.json(rows);
};
export async function detail(req, res) {
  const item = await News.findOneAndUpdate({ ...live(), slug: req.params.slug }, { $inc: { views: 1 } }, { returnDocument: 'after' }).lean();
  item ? res.json(item) : res.status(404).json({ error: 'Article not found' });
}
