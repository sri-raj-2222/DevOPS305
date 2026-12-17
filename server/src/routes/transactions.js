import { Router } from 'express';
import { z } from 'zod';
import { extractTransactionsWithAI } from '../services/geminiService.js';
import crypto from 'crypto';

const router = Router();

const extractSchema = z.object({
  transcript: z.string().min(1, 'Transcript cannot be empty').max(1000, 'Transcript exceeds limit'),
  language: z.enum(['en', 'te', 'hi', 'kn', 'mr']).optional().default('te'),
});

router.post('/extract', async (req, res) => {
  const requestId = crypto.randomUUID();

  try {
    const { transcript, language } = extractSchema.parse(req.body);

    const aiExtracted = await extractTransactionsWithAI(transcript, language);

    return res.json({
      transactions: aiExtracted,
      source: aiExtracted ? 'gemini_ai' : 'local_rule_engine',
      requestId,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid extraction request format.',
        details: error.errors,
        code: 'VALIDATION_ERROR',
        requestId,
      });
    }

    console.error(`[Extraction Route Error] [${requestId}]:`, error?.message || error);
    return res.status(500).json({
      error: "Extraction failed.",
      code: 'EXTRACTION_ERROR',
      requestId,
    });
  }
});

export default router;
