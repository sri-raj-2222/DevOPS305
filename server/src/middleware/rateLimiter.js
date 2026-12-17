// In-memory sliding-window rate limiter for development & production safety

const requests = new Map();
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 60; // 60 requests per minute per IP

export function rateLimiter(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();

  const userRecord = requests.get(ip) || [];
  const validTimestamps = userRecord.filter(t => now - t < WINDOW_MS);

  if (validTimestamps.length >= MAX_REQUESTS) {
    return res.status(429).json({
      error: 'Too many requests. Please slow down and try again shortly.',
      code: 'RATE_LIMIT_EXCEEDED',
      retryAfterSeconds: Math.ceil((validTimestamps[0] + WINDOW_MS - now) / 1000),
    });
  }

  validTimestamps.push(now);
  requests.set(ip, validTimestamps);
  next();
}
