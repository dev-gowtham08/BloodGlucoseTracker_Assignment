import express from 'express';
import cors from 'cors';
import pg from 'pg';
import { pathToFileURL } from 'node:url';
import authCltr from './controllers/authController.js';
import readingCltr from './controllers/readingController.js';
import reportCltr from './controllers/reportController.js';
import { authenticate } from './middleware/auth.js';

export const app = express();
app.use(cors())

app.use(express.json());
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/auth/register', authCltr.register);
app.post('/auth/login', authCltr.login);
app.get('/auth/me', authenticate, authCltr.me);
app.get('/readings', authenticate, readingCltr.list);
app.post('/readings', authenticate, readingCltr.create);
app.put('/readings/:id', authenticate, readingCltr.update);
app.delete('/readings/:id', authenticate, readingCltr.remove);
app.get('/reports', authenticate, reportCltr.get);

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) return res.status(400).json({ error: 'Invalid JSON.' });
  console.error('Request failed:', err.message);
  return res.status(500).json({ error: 'An unexpected error occurred.' });
});

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await import('dotenv/config');
  if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
    console.error('DATABASE_URL and JWT_SECRET must be set in server/.env.');
    process.exit(1);
  }
  app.locals.pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  app.locals.jwtSecret = process.env.JWT_SECRET;
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Daily Glucose API is listening on port ${port}`);
  });
}
