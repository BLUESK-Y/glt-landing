import path from 'node:path';
import { fileURLToPath } from 'node:url';

import compression from 'compression';
import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';

import { connectDB } from './config/db.js';
import { errorHandler, notFound } from './middleware/errors.js';
import routes from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT ?? 5000;
const isProd = process.env.NODE_ENV === 'production';

const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(compression());
app.use(express.json({ limit: '64kb' }));
app.use(morgan(isProd ? 'combined' : 'dev'));

/*
 * CORS guards the API only. Static files must never be gated by it: the
 * browser sends an Origin header for module scripts and stylesheets even
 * same-origin, and rejecting those would break the page itself.
 *
 * A disallowed origin resolves false rather than throwing — the response then
 * simply carries no CORS headers, which is what blocks the caller. Throwing
 * would turn a cross-origin probe into a 500.
 */
const corsOptions = {
  origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
};

app.use('/api', cors(corsOptions), routes);

// In production the API also serves the built client.
const clientDist = path.resolve(__dirname, '../../client/dist');
if (isProd) {
  app.use(express.static(clientDist, { maxAge: '1h' }));
  app.get(/^(?!\/api).*/, (req, res) => {
    // The shell names the hashed bundles, so it must never be cached.
    res.set('Cache-Control', 'no-cache');
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

await connectDB();

app.listen(PORT, () => {
  console.log(`[server] http://localhost:${PORT} (${isProd ? 'production' : 'development'})`);
});
