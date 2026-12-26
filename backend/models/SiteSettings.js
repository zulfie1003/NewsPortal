import mongoose from 'mongoose';

const person = new mongoose.Schema({
  name: { type: String, trim: true, maxlength: 100, default: '' },
  role: { type: String, trim: true, maxlength: 100, default: '' },
  bio: { type: String, trim: true, maxlength: 1000, default: '' },
  image: { type: String, trim: true, maxlength: 2000, default: '' },
}, { _id: false });

const schema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'site' },
  founder: { type: person, default: () => ({}) },
  coFounder: { type: person, default: () => ({}) },
  mission: { type: String, trim: true, maxlength: 1500, default: '' },
  vision: { type: String, trim: true, maxlength: 1500, default: '' },
  social: {
    instagram: { type: String, trim: true, maxlength: 2000, default: '' },
    facebook: { type: String, trim: true, maxlength: 2000, default: '' },
    youtube: { type: String, trim: true, maxlength: 2000, default: '' },
    x: { type: String, trim: true, maxlength: 2000, default: '' },
    whatsapp: { type: String, trim: true, maxlength: 30, default: '' },
  },
}, { timestamps: true });

export default mongoose.model('SiteSettings', schema);
