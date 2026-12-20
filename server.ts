import type { Request, Response, NextFunction } from 'express';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

// Security headers suitable for AI Studio iframe preview and production HTTPS
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

// In-memory rate limiter for booking requests: max 1 request per 60 seconds per client IP + device key
const BOOKING_COOLDOWN_MS = 60_000;
const bookingCooldowns = new Map<string, number>();

function cleanupExpiredCooldowns(now: number): void {
  if (bookingCooldowns.size > 5000) {
    for (const [key, expiresAt] of bookingCooldowns.entries()) {
      if (expiresAt <= now) {
        bookingCooldowns.delete(key);
      }
    }
  }
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    service: 'mijmary-rose-beauty-studio',
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/booking/rate-check', (req: Request, res: Response) => {
  const now = Date.now();
  cleanupExpiredCooldowns(now);

  const clientIp = req.ip || 'unknown';
  const rawDeviceId = typeof req.body?.deviceKey === 'string' ? req.body.deviceKey.slice(0, 64) : 'default';
  const safeDeviceId = rawDeviceId.replace(/[^a-zA-Z0-9_-]/g, '');
  const bucketKey = `${clientIp}:${safeDeviceId}`;

  const lastTimestamp = bookingCooldowns.get(bucketKey);
  if (lastTimestamp && lastTimestamp > now) {
    const retryAfterSeconds = Math.ceil((lastTimestamp - now) / 1000);
    res.status(429).json({
      allowed: false,
      retryAfterSeconds,
      message: `Please wait ${retryAfterSeconds}s before preparing another booking request.`,
    });
    return;
  }

  bookingCooldowns.set(bucketKey, now + BOOKING_COOLDOWN_MS);
  res.json({
    allowed: true,
    retryAfterSeconds: 0,
    cooldownSeconds: 60,
  });
});

async function startServer(): Promise<void> {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, __dirname.endsWith('dist') ? '.' : 'dist');
    app.use(
      express.static(distPath, {
        maxAge: '7d',
        index: false,
      }),
    );
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(503).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MijMary Rose server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
