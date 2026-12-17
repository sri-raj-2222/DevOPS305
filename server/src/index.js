import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import healthRouter from './routes/health.js';
import chatRouter from './routes/chat.js';
import translateRouter from './routes/translate.js';
import transactionsRouter from './routes/transactions.js';

const app = express();

// Security: CORS configuration
const allowedOrigins = [
  config.frontendOrigin,
  'http://localhost:5173',
  'http://localhost:5178',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5178',
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or same-origin)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Permissive in local dev
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(rateLimiter);

// Development logging (sanitized, zero PII)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[API] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// API Routes
app.use('/api/health', healthRouter);
app.use('/api/chat', chatRouter);
app.use('/api/translate', translateRouter);
app.use('/api/transactions', transactionsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    code: 'NOT_FOUND',
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Unhandled Error]:', err?.message || err);
  res.status(500).json({
    error: 'Internal Server Error',
    code: 'INTERNAL_ERROR',
  });
});

const port = config.port;
app.listen(port, () => {
  console.log(`══════════════════════════════════════════════════════════════`);
  console.log(`🚀 ArthSaarthi AI Backend Service active on port ${port}`);
  console.log(`   Health: http://localhost:${port}/api/health`);
  console.log(`   Model:  ${config.geminiModel}`);
  console.log(`   API Key Configured: ${config.geminiApiKey ? 'YES (Active)' : 'NO (Grounded Mode)'}`);
  console.log(`══════════════════════════════════════════════════════════════`);
});
