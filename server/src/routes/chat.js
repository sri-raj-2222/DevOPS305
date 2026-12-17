import { Router } from 'express';
import { z } from 'zod';
import { generateChatResponse } from '../services/geminiService.js';
import crypto from 'crypto';

const router = Router();

const chatRequestSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(1500, 'Message exceeds 1500 characters limit'),
  conversationHistory: z.array(
    z.object({
      role: z.enum(['user', 'assistant', 'system', 'model']),
      content: z.string().max(2000),
      timestamp: z.string().optional(),
    })
  ).max(20, 'History cannot exceed 20 turns').optional().default([]),
  preferredLanguage: z.enum(['te', 'en', 'hi', 'kn', 'mr']).optional().default('te'),
  userProfile: z.record(z.any()).optional().default({}),
  businessSummary: z.record(z.any()).optional().default({}),
  recentTransactions: z.array(z.record(z.any())).optional().default([]),
  schemeMatches: z.array(z.record(z.any())).optional().default([]),
  documentReadiness: z.record(z.any()).optional().default({}),
  currentPage: z.string().max(100).optional().default('/advisor'),
});

router.post('/', async (req, res) => {
  const requestId = crypto.randomUUID();

  try {
    const validatedData = chatRequestSchema.parse(req.body);

    const response = await generateChatResponse(validatedData);

    return res.json({
      ...response,
      requestId,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        error: 'Invalid chat request format.',
        details: error.errors.map(e => `${e.path.join('.')}: ${e.message}`),
        code: 'VALIDATION_ERROR',
        requestId,
      });
    }

    console.error(`[Chat Route Error] [${requestId}]:`, error?.message || error);
    return res.status(500).json({
      error: "I couldn't contact the AI service. Please check the connection or try again.",
      code: 'AI_SERVICE_ERROR',
      requestId,
    });
  }
});

export default router;
