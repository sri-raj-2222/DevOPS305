import { useState, useEffect, useRef, useCallback } from 'react';

interface UseTextToSpeechOptions {
  defaultLanguage?: string; // 'te-IN' | 'en-IN' | 'hi-IN' | 'kn-IN' | 'mr-IN'
  rate?: number; // 0.8 to 1.2
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: string) => void;
}

export function useTextToSpeech({
  defaultLanguage = 'te-IN',
  rate = 0.95,
  pitch = 1.0,
  onStart,
  onEnd,
  onError,
}: UseTextToSpeechOptions = {}) {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [currentText, setCurrentText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check support and load voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);

      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
      };

      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    } else {
      setIsSupported(false);
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (_) {}
      }
    };
  }, []);

  // Map 2-letter language code to standard locale
  const getLocale = useCallback((lang?: string): string => {
    if (!lang) return defaultLanguage;
    switch (lang.toLowerCase()) {
      case 'te':
      case 'te-in':
        return 'te-IN';
      case 'hi':
      case 'hi-in':
        return 'hi-IN';
      case 'kn':
      case 'kn-in':
        return 'kn-IN';
      case 'mr':
      case 'mr-in':
        return 'mr-IN';
      case 'en':
      case 'en-in':
      default:
        return 'en-IN';
    }
  }, [defaultLanguage]);

  // Find best matching voice for locale
  const findVoice = useCallback((targetLocale: string, voiceList: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null => {
    if (!voiceList.length) return null;

    // 1. Exact match (e.g. 'te-IN')
    const exact = voiceList.find(v => v.lang.toLowerCase() === targetLocale.toLowerCase());
    if (exact) return exact;

    // 2. Language prefix match (e.g. 'te')
    const prefix = targetLocale.split('-')[0].toLowerCase();
    const langMatch = voiceList.find(v => v.lang.toLowerCase().startsWith(prefix));
    if (langMatch) return langMatch;

    // 3. Indian English fallback for Indian accents
    const indianEnglish = voiceList.find(v => v.lang.toLowerCase() === 'en-in');
    if (indianEnglish) return indianEnglish;

    // 4. Default / first voice
    return voiceList.find(v => v.default) || voiceList[0] || null;
  }, []);

  const speak = useCallback((text: string, langCode?: string) => {
    if (!text.trim()) return;

    if (!('speechSynthesis' in window)) {
      const err = 'Text-to-speech is not supported on this browser.';
      setError(err);
      onError?.(err);
      return;
    }

    try {
      // Cancel any ongoing speech first
      window.speechSynthesis.cancel();
      setIsPaused(false);
      setError(null);

      const targetLocale = getLocale(langCode);
      const cleanText = text
        .replace(/[*#_`]/g, '') // remove markdown symbols for cleaner pronunciation
        .replace(/₹/g, ' rupees ')
        .trim();

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.lang = targetLocale;

      // Select voice
      const currentVoiceList = voices.length ? voices : window.speechSynthesis.getVoices();
      const matchedVoice = findVoice(targetLocale, currentVoiceList);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
        setCurrentText(text);
        onStart?.();
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setCurrentText(null);
        onEnd?.();
      };

      utterance.onerror = (e: any) => {
        if (e.error === 'canceled' || e.error === 'interrupted') {
          // Expected when another speech cancels current one
          setIsSpeaking(false);
          setIsPaused(false);
          return;
        }
        setIsSpeaking(false);
        setIsPaused(false);
        setCurrentText(null);
        const errMsg = `Speech synthesis error: ${e.error || 'Unknown error'}`;
        setError(errMsg);
        onError?.(errMsg);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (err: any) {
      setIsSpeaking(false);
      setIsPaused(false);
      setCurrentText(null);
      const errMsg = err?.message || 'Failed to synthesize speech.';
      setError(errMsg);
      onError?.(errMsg);
    }
  }, [findVoice, getLocale, onError, onEnd, onStart, pitch, rate, voices]);

  const pause = useCallback(() => {
    if (window.speechSynthesis && isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isPaused, isSpeaking]);

  const resume = useCallback(() => {
    if (window.speechSynthesis && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  }, [isPaused]);

  const stop = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
      setCurrentText(null);
    }
  }, []);

  return {
    isSupported,
    isSpeaking,
    isPaused,
    currentText,
    error,
    speak,
    pause,
    resume,
    stop,
  };
}
