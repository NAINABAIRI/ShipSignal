import mongoose from 'mongoose';
export async function connectDatabase(uri) {
  if (!uri) throw new Error('MONGODB_URI is missing. Copy server/.env.example to server/.env.');
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.log('MongoDB connected');
}
