import { Router } from 'express';
import { z } from 'zod';
import { translateText } from '../services/geminiService.js';
import crypto from 'crypto';

const router = Router();

const translateSchema = z.object({
  text: z.string().min(1, 'Text cannot be empty').max(3000, 'Text exceeds limit'),
  sourceLanguage: z.string().max(10).optional().default('auto'),
  targetLanguage: z.enum(['en', 'te', 'hi', 'kn', 'mr']).default('te'),
});

router.post('/', async (req, res) => {
  const requestId = crypto.randomUUID();

  try {
    const validatedData = translateSchema.parse(req.body);

    const result = await translateText(validatedData);

    return res.json({
      ...result,
      requestId,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid translate request format.',
        details: error.errors,
        code: 'VALIDATION_ERROR',
        requestId,
      });
    }

    console.error(`[Translate Route Error] [${requestId}]:`, error?.message || error);
    return res.status(500).json({
      error: "Translation service encountered an error.",
      code: 'TRANSLATION_ERROR',
      requestId,
    });
  }
});

export default router;
