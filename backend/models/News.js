import mongoose from 'mongoose';
const s = String;
const schema = new mongoose.Schema({ title: { type: s, required: true }, slug: { type: s, required: true, unique: true },
  summary: s, content: s, featuredImage: s, gallery: [s], video: s, category: s, country: s, state: s, district: s,
  location: s, tags: [s], author: s, sourceUrl: s, views: { type: Number, default: 0 }, isBreaking: Boolean,
  isTrending: Boolean, isFeatured: Boolean, isDemo: Boolean,
  format: { type: s, enum: ['article', 'image', 'video', 'short', 'live'], default: 'article' },
  language: { type: s, enum: ['hi', 'en'], default: 'hi' },
  status: { type: s, enum: ['draft', 'published', 'scheduled'], default: 'draft' }, publishedAt: Date }, { timestamps: true });
for (const f of ['category', 'state', 'district', 'country', 'isBreaking', 'isTrending', 'isFeatured'])
  schema.index({ [f]: 1, status: 1, publishedAt: -1 });
schema.index({ status: 1, publishedAt: -1, _id: -1 });
schema.index({ format: 1, status: 1, publishedAt: -1 });
schema.index({ language: 1, status: 1, publishedAt: -1 });
export default mongoose.model('News', schema);
