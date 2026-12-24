import 'dotenv/config';
import mongoose from 'mongoose';
import Release from './models/Release.js';
import { connectDatabase } from './config/database.js';
import { sampleReleases } from './fixtures.js';
try {
  await connectDatabase(process.env.MONGODB_URI);
  if (await Release.countDocuments()) console.log('Seed skipped: database already contains releases.');
  else {
    for (const data of sampleReleases) await Release.create(data);
    console.log('Added sample releases.');
  }
} catch (error) {
  console.error('Seed failed:', error.message); process.exitCode = 1;
} finally { await mongoose.disconnect(); }
