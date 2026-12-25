import mongoose from 'mongoose';

export function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error('MONGO_URI is not configured. Add it to backend/.env.');
  mongoose.connection.on('connected', () => { globalThis.mongoReadyState = 1; });
  mongoose.connection.on('disconnected', () => { globalThis.mongoReadyState = 0; });
  mongoose.connection.on('error', () => { globalThis.mongoReadyState = 0; });
  return mongoose.connect(uri);
}

export function disconnectDB() {
  return mongoose.disconnect();
}
