import mongoose from 'mongoose';

export function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not configured. Add it to backend/.env.');
  return mongoose.connect(uri);
}
