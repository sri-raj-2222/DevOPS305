import { Mic, MicOff, AlertTriangle, Check, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

interface Props {
  size?: 'sm' | 'md' | 'lg';
  language?: 'en' | 'te' | 'hi' | 'kn' | 'mr';
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onListeningChange?: (listening: boolean) => void;
  showStateLabel?: boolean;
  className?: string;
}

const sizeMap = { sm: 40, md: 52, lg: 68 };
const iconMap = { sm: 18, md: 22, lg: 28 };

export default function VoiceButton({
  size = 'md',
  language = 'te',
  onTranscript,
  onListeningChange,
  showStateLabel = false,
  className = '',
}: Props) {
  const {
    isSupported,
    isListening,
    startListening,
    stopListening,
    transcript,
    error,
    state,
  } = useSpeechRecognition({
    language: `${language}-IN`,
    onResult: (finalText) => {
      onTranscript?.(finalText, true);
    },
  });

  const dim = sizeMap[size];
  const iconDim = iconMap[size];

  const handleClick = () => {
    if (isListening) {
      stopListening();
      onListeningChange?.(false);
    } else {
      startListening();
      onListeningChange?.(true);
    }
  };

  const getStateColor = () => {
    switch (state) {
      case 'listening':
        return 'bg-teal text-white shadow-lg shadow-teal/40';
      case 'requesting':
      case 'processing':
        return 'bg-amber-500 text-white shadow-md';
      case 'completed':
        return 'bg-emerald-700 text-white';
      case 'error':
        return 'bg-error text-white';
      case 'unsupported':
        return 'bg-gray-400 text-white cursor-not-allowed';
      case 'idle':
      default:
        return 'bg-forest text-white hover:bg-forest-light shadow-md';
    }
  };

  const getStateLabel = () => {
    switch (state) {
      case 'listening':
        return language === 'te' ? 'వింటున్నాము... (మాట్లాడండి)' : 'Listening... (Speak now)';
      case 'requesting':
        return language === 'te' ? 'అనుమతి అడుగుతున్నాము...' : 'Requesting permission...';
      case 'processing':
        return language === 'te' ? 'ప్రాసెస్ చేస్తున్నాము...' : 'Processing audio...';
      case 'completed':
        return language === 'te' ? 'పూర్తయింది' : 'Completed';
      case 'error':
        return language === 'te' ? 'ఎర్రర్ వచ్చింది' : 'Microphone error';
      case 'unsupported':
        return language === 'te' ? 'సపోర్ట్ లేదు' : 'Voice unsupported';
      case 'idle':
      default:
        return language === 'te' ? 'మాట్లాడటానికి నొక్కండి' : 'Click to speak';
    }
  };

  return (
    <div className={`flex flex-col items-center gap-1.5 ${className}`}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={handleClick}
        style={{ width: dim, height: dim }}
        className={`relative rounded-full flex items-center justify-center transition-all duration-300 ${getStateColor()}`}
        aria-label={getStateLabel()}
        title={error || getStateLabel()}
      >
        {state === 'requesting' || state === 'processing' ? (
          <Loader2 size={iconDim} className="animate-spin" />
        ) : isListening ? (
          <MicOff size={iconDim} />
        ) : state === 'error' ? (
          <AlertTriangle size={iconDim} />
        ) : (
          <Mic size={iconDim} />
        )}

        {isListening && (
          <motion.span
            className="absolute inset-0 rounded-full border-2 border-teal"
            animate={{ scale: [1, 1.45], opacity: [0.7, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeOut' }}
          />
        )}
      </motion.button>

      {showStateLabel && (
        <span className="text-[11px] font-bold text-muted text-center transition-colors">
          {getStateLabel()}
        </span>
      )}
    </div>
  );
}
