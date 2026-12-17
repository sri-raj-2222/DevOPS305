import { Router } from 'express';
import { config } from '../config.js';

const router = Router();
const startTime = Date.now();

router.get('/', (req, res) => {
  return res.json({
    status: 'ok',
    service: 'ArthSaarthi AI Backend Service',
    version: '1.0.0',
    model: config.geminiModel,
    hasApiKey: Boolean(config.geminiApiKey),
    uptimeSeconds: Math.floor((Date.now() - startTime) / 1000),
    timestamp: new Date().toISOString(),
  });
});

export default router;
