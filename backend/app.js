import express from 'express';
import path from 'node:path';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import news from './routes/news.js';
import auth from './routes/auth.js';
import admin from './routes/admin.js';
import contact from './routes/contact.js';
import site from './routes/site.js';
const app = express();
app.disable('x-powered-by');
// Production may have nginx plus one TLS edge proxy. Keep this configurable for the actual topology.
const proxyHops = Number(process.env.TRUST_PROXY_HOPS || 1);
app.set('trust proxy', Number.isInteger(proxyHops) && proxyHops >= 0 ? proxyHops : 1);
app.use(helmet(), compression());
app.use(express.json({ limit: '20kb' }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads'), { maxAge: '7d' }));
app.use('/api', rateLimit({ windowMs: 60000, limit: 300 }));
app.get('/healthz', (req, res) => res.json({ status: 'ok' }));
app.get('/readyz', (req, res) => {
  const ready = globalThis.mongoReadyState === 1;
  res.status(ready ? 200 : 503).json({ status: ready ? 'ready' : 'not ready' });
});
app.use('/api/auth', auth);
app.use('/api/admin', admin);
app.use('/api/contact', contact);
app.use('/api/site', site);
app.use('/api/news', news);
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ error: 'An article with that slug already exists.' });
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Images must be 10 MB or smaller.' });
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid resource identifier.' });
  return res.status(err.status || 500).json({ error: err.status ? err.message : 'Server error' });
});
export default app;
