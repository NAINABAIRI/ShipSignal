import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { mongoRepository } from './services/mongoRepository.js';

try {
  await connectDatabase(process.env.MONGODB_URI);
  const app = createApp({ repository: mongoRepository, isHealthy: () => mongoose.connection.readyState === 1 });
  const server = app.listen(process.env.PORT || 5000, () => console.log('ShipSignal API ready'));
  const shutdown = () => server.close(async () => { await mongoose.disconnect(); process.exit(0); });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exitCode = 1;
}
