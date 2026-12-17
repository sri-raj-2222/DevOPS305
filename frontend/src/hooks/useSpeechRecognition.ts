import { useState, useEffect, useRef, useCallback } from 'react';
import { getNetworkMode } from '../data/networkStore';

// Browser SpeechRecognition interface types
interface IWindow extends Window {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
}

export type RecognitionState =
  | 'idle'
  | 'requesting'
  | 'listening'
  | 'processing'
  | 'completed'
  | 'error'
  | 'unsupported';

export type PermissionStatus = 'prompt' | 'granted' | 'denied' | 'unsupported';

interface UseSpeechRecognitionOptions {
  language?: string; // 'en-IN' | 'te-IN' | 'hi-IN' | 'kn-IN' | 'mr-IN' | 'en' | 'te'
  onResult?: (finalTranscript: string, isFinal: boolean) => void;
  onError?: (errorMessage: string, errorCode: string) => void;
  onEnd?: () => void;
}

export function useSpeechRecognition({
  language = 'te-IN',
  onResult,
  onError,
  onEnd,
}: UseSpeechRecognitionOptions = {}) {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [finalTranscript, setFinalTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>('prompt');
  const [state, setState] = useState<RecognitionState>('idle');

  const recognitionRef = useRef<any>(null);
  const activeLangRef = useRef<string>(language);
  const shouldListenRef = useRef<boolean>(false);

  // Map 2-letter lang code to Indian BCP-47 locale
  const getLocale = useCallback((lang: string): string => {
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
  }, []);

  activeLangRef.current = getLocale(language);

  // Check support on mount
  useEffect(() => {
    const win = window as unknown as IWindow;
    const SpeechRecognitionAPI = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setIsSupported(false);
      setPermissionStatus('unsupported');
      setState('unsupported');
      return;
    }

    setIsSupported(true);

    // Check navigator permissions if available
    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: 'microphone' as PermissionName })
        .then(permission => {
          setPermissionStatus(permission.state as PermissionStatus);
          permission.onchange = () => {
            setPermissionStatus(permission.state as PermissionStatus);
          };
        })
        .catch(() => {
          // Permissions API might not support microphone query in all browsers
        });
    }
  }, []);

  // Initialize and start recognition
  const startListening = useCallback(() => {
    const win = window as unknown as IWindow;
    const SpeechRecognitionAPI = win.SpeechRecognition || win.webkitSpeechRecognition;

    // Check secure context
    if (window.isSecureContext === false && window.location.hostname !== 'localhost') {
      const err = 'Speech recognition requires a secure context (HTTPS or localhost).';
      setError(err);
      setErrorCode('not-secure');
      setState('error');
      onError?.(err, 'not-secure');
      return;
    }

    // Check network condition
    const networkMode = getNetworkMode();
    if (networkMode === 'offline' || !navigator.onLine) {
      const err = 'Browser speech recognition requires an active internet connection. Please use manual entry while offline.';
      setError(err);
      setErrorCode('network-offline');
      setState('error');
      onError?.(err, 'network-offline');
      return;
    }

    if (!SpeechRecognitionAPI) {
      const err = 'Speech recognition is not supported in this browser. Please use Google Chrome or type manually.';
      setError(err);
      setErrorCode('not-supported');
      setState('unsupported');
      onError?.(err, 'not-supported');
      return;
    }

    // Stop any existing instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (_) {}
    }

    setError(null);
    setErrorCode(null);
    setInterimTranscript('');
    setFinalTranscript('');
    setState('requesting');
    shouldListenRef.current = true;

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = false; // Stop cleanly after an utterance
      recognition.interimResults = true; // Display words live as they are spoken
      recognition.maxAlternatives = 1;
      recognition.lang = activeLangRef.current;

      recognition.onstart = () => {
        setIsListening(true);
        setState('listening');
        setPermissionStatus('granted');
      };

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcriptPiece;
          } else {
            interim += transcriptPiece;
          }
        }

        if (interim) {
          setInterimTranscript(interim);
          setState('listening');
        }

        if (final) {
          setFinalTranscript(prev => (prev ? `${prev} ${final}`.trim() : final.trim()));
          setInterimTranscript('');
          setState('processing');
          onResult?.(final.trim(), true);
        }
      };

      recognition.onerror = (event: any) => {
        setIsListening(false);
        shouldListenRef.current = false;
        const code = event.error;
        let message = 'An error occurred during speech recognition.';

        switch (code) {
          case 'not-allowed':
          case 'permission-denied':
            message = 'Microphone permission was denied. Please allow microphone access in your browser settings.';
            setPermissionStatus('denied');
            break;
          case 'audio-capture':
            message = 'No microphone was found. Please ensure a microphone is connected and enabled.';
            break;
          case 'no-speech':
            message = 'No speech was detected. Please check your microphone volume and try again.';
            break;
          case 'network':
            message = 'Network error occurred during speech recognition. Please verify your connection.';
            break;
          case 'aborted':
            message = 'Speech recognition was stopped.';
            break;
          default:
            message = `Speech recognition error: ${code || 'Unknown'}`;
        }

        setError(message);
        setErrorCode(code);
        setState('error');
        onError?.(message, code);
      };

      recognition.onend = () => {
        setIsListening(false);
        shouldListenRef.current = false;
        setState(prev => (prev === 'error' || prev === 'unsupported' ? prev : 'completed'));
        onEnd?.();
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err: any) {
      setIsListening(false);
      shouldListenRef.current = false;
      const errMsg = err?.message || 'Failed to start speech recognition.';
      setError(errMsg);
      setErrorCode('start-failed');
      setState('error');
      onError?.(errMsg, 'start-failed');
    }
  }, [getLocale, onError, onEnd, onResult]);

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {
        try {
          recognitionRef.current.abort();
        } catch (__) {}
      }
    }
    setIsListening(false);
    setState('completed');
  }, []);

  const resetTranscript = useCallback(() => {
    setInterimTranscript('');
    setFinalTranscript('');
    setError(null);
    setErrorCode(null);
    setState('idle');
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
      }
    };
  }, []);

  const combinedTranscript = (finalTranscript + (interimTranscript ? ` ${interimTranscript}` : '')).trim();

  return {
    isSupported,
    isListening,
    interimTranscript,
    finalTranscript,
    transcript: combinedTranscript,
    startListening,
    stopListening,
    resetTranscript,
    error,
    errorCode,
    permissionStatus,
    state,
    locale: activeLangRef.current,
  };
}
