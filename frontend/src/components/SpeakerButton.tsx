import { Volume2, VolumeX, Pause, Play, Square, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTextToSpeech } from '../hooks/useTextToSpeech';

interface Props {
  text: string;
  language?: 'en' | 'te' | 'hi' | 'kn' | 'mr';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export default function SpeakerButton({
  text,
  language = 'te',
  className = '',
  size = 'md',
  label,
}: Props) {
  const { isSupported, isSpeaking, isPaused, speak, stop, pause, resume } = useTextToSpeech({
    defaultLanguage: `${language}-IN`,
  });

  if (!isSupported) return null;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      stop();
    } else {
      speak(text, `${language}-IN`);
    }
  };

  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-8 h-8 text-sm',
    lg: 'w-10 h-10 text-base',
  };

  const iconSizes = {
    sm: 13,
    md: 15,
    lg: 18,
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={isSpeaking ? (language === 'te' ? 'ఆపండి' : 'Stop speaking') : (language === 'te' ? 'వినండి' : 'Listen')}
      className={`relative rounded-xl flex items-center justify-center transition-all ${sizeClasses[size]} ${
        isSpeaking
          ? 'bg-teal text-white shadow-md shadow-teal/30 animate-pulse'
          : 'bg-forest/10 text-forest hover:bg-forest hover:text-white'
      } ${className}`}
      aria-label={isSpeaking ? 'Stop text to speech' : 'Read aloud with text to speech'}
    >
      {isSpeaking ? (
        <VolumeX size={iconSizes[size]} />
      ) : (
        <Volume2 size={iconSizes[size]} />
      )}

      {isSpeaking && (
        <motion.span
          className="absolute inset-0 rounded-xl border-2 border-teal"
          animate={{ scale: [1, 1.3], opacity: [0.8, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      )}

      {label && <span className="ml-1.5 font-bold text-xs">{label}</span>}
    </button>
  );
}
