import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middlewares/errorHandler';
import v1Router from './routes/v1/index';

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(
    helmet({
      frameguard: false, // Required for AI Studio preview iframe
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
    })
  );

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
      let isSameHost = false;
      try {
        if (host && new URL(origin).host === host) isSameHost = true;
      } catch {
        isSameHost = false;
      }
      if (isSameHost || env.allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
      }
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.get('/sitemap.xml', (_req, res) => {
    const base = env.APP_URL || 'http://localhost:3000';
    const routes = [
      '/',
      '/destinations',
      '/destinations/anjuna-goa',
      '/destinations/bir-himachal',
      '/destinations/dharamkot-dharamshala',
      '/destinations/varkala-kerala',
      '/colive',
      '/cowork',
      '/team-retreats',
      '/events',
      '/the-post',
      '/membership',
      '/deals',
      '/trail',
      '/about',
      '/faqs',
      '/contact',
      '/legal',
      '/brand',
      '/styleguide',
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
      .map((r) => `  <url><loc>${base}${r}</loc></url>`)
      .join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  app.use('/api/v1', v1Router);

  app.use('/api', (_req, res) => {
    res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'API route not found.' },
    });
  });

  app.use(errorHandler);
  return app;
}
