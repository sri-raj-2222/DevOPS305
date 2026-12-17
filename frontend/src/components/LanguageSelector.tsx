import { Globe } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Language } from '../types';

const languages: { code: Language; label: string; native: string }[] = [
  { code: 'te', label: 'Telugu', native: 'తెలుగు' },
  { code: 'en', label: 'English', native: 'English' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
];

interface Props {
  current: Language;
  onChange: (lang: Language) => void;
}

export default function LanguageSelector({ current, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const currentLang = languages.find(l => l.code === current);

  return (
    <div className="relative z-50">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-forest/10 text-sm font-medium text-primary-text hover:border-forest/30 transition-colors shadow-sm"
      >
        <Globe size={16} className="text-teal" />
        <span>{currentLang?.native}</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            {/* Click-away backdrop */}
            <div
              className="fixed inset-0 z-40 bg-transparent"
              onClick={() => setOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-full mt-1.5 bg-white rounded-2xl shadow-2xl border border-forest/15 overflow-hidden z-50 min-w-[150px] py-1"
            >
              {languages.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => {
                    onChange(lang.code);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-cream transition-colors flex items-center justify-between ${
                    current === lang.code ? 'bg-forest/5 text-forest font-bold' : 'text-primary-text'
                  }`}
                >
                  <span>{lang.native}</span>
                  {current === lang.code && <span className="w-2 h-2 rounded-full bg-forest" />}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
