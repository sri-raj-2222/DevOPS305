/**
 * Frontend Service for interacting with server-side Gemini API endpoints.
 * Never calls Gemini directly from React and never exposes API keys in the client.
 */

export interface ChatCalculation {
  label: string;
  value: string;
  detail?: string;
}

export interface ChatStructuredResponse {
  answer: string;
  answerLanguage: string;
  summary: string;
  calculations: ChatCalculation[];
  assumptions: string[];
  evidenceUsed: string[];
  suggestedActions: string[];
  warnings: string[];
  followUpQuestions: string[];
  requestId?: string;
  timestamp?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contentLocal?: string;
  timestamp: string;
  calculations?: ChatCalculation[];
  assumptions?: string[];
  evidenceUsed?: string[];
  suggestedActions?: string[];
  warnings?: string[];
  followUpQuestions?: string[];
  isSafeResponse?: boolean;
  // Local translated versions cache { 'te': '...', 'hi': '...', 'en': '...' }
  translations?: Record<string, string>;
  activeTranslationLang?: string;
}

// In-memory translation cache across turns
const translationCache = new Map<string, string>();

/**
 * Send message to server-side Gemini API with AbortController support
 */
export async function sendChatMessage(
  params: {
    message: string;
    conversationHistory: { role: string; content: string; timestamp?: string }[];
    preferredLanguage: string;
    userProfile?: Record<string, any>;
    businessSummary?: Record<string, any>;
    recentTransactions?: any[];
    schemeMatches?: any[];
    documentReadiness?: Record<string, any>;
    currentPage?: string;
  },
  signal?: AbortSignal
): Promise<ChatStructuredResponse> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
      signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with status ${response.status}`);
    }

    const data: ChatStructuredResponse = await response.json();
    return data;
  } catch (error: any) {
    if (error.name === 'AbortError') {
      throw error;
    }
    console.error('[Chat Service Error]:', error);
    throw new Error(error.message || "I couldn't contact the AI service. Please check the connection or try again.");
  }
}

/**
 * Translate an assistant response via server-side Gemini API
 */
export async function translateChatMessage(
  messageId: string,
  text: string,
  targetLanguage: 'en' | 'te' | 'hi'
): Promise<string> {
  const cacheKey = `${messageId}_${targetLanguage}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!;
  }

  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        targetLanguage,
      }),
    });

    if (!response.ok) {
      throw new Error(`Translation failed with status ${response.status}`);
    }

    const data = await response.json();
    const translatedText = data.translatedText || text;
    translationCache.set(cacheKey, translatedText);
    return translatedText;
  } catch (err) {
    console.error('[Translation Service Error]:', err);
    return text; // Graceful fallback to original text without crashing
  }
}

/**
 * Server-side AI transaction extraction
 */
export async function extractTransactionsFromAPI(
  transcript: string,
  language: string = 'te'
): Promise<any[] | null> {
  try {
    const response = await fetch('/api/transactions/extract', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ transcript, language }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data.transactions || null;
  } catch {
    return null;
  }
}
