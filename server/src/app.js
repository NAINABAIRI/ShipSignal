import express from 'express';
import cors from 'cors';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { releaseRouter } from './routes/releases.js';
import { HttpError } from './utils/validation.js';

export function createApp({ repository, mode = 'mongodb', isHealthy = () => true }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
  app.use(express.json({ limit: '64kb' }));
  app.get('/api/health', (req, res) => {
    const healthy = isHealthy();
    res.status(healthy ? 200 : 503).json({ status: healthy ? 'ok' : 'unavailable', database: mode });
  });
  app.use('/api/releases', releaseRouter(repository));
  app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));
  const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
  if (existsSync(dist)) {
    app.use(express.static(dist));
    app.get('/{*path}', (req, res) => res.sendFile('index.html', { root: dist }));
  }
  app.use((req, res) => res.status(404).json({ message: 'Not found.' }));
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON.' });
    if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Request is too large.' });
    if (err.name === 'ValidationError') return res.status(400).json({ message: 'Data failed validation.' });
    if (err.name === 'VersionError') return res.status(409).json({ message: 'Release changed elsewhere. Refresh and try again.' });
    console.error(err);
    return res.status(500).json({ message: 'Something went wrong. Please try again.' });
  });
  return app;
}
