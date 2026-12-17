import { motion } from 'framer-motion';
import { ArrowRight, Clock, Building2 } from 'lucide-react';
import StatusBadge from './StatusBadge';
import SpeakerButton from './SpeakerButton';
import type { GovernmentScheme } from '../types';

interface Props {
  scheme: GovernmentScheme;
  lang?: 'en' | 'te' | 'hi';
}

export default function SchemeCard({ scheme, lang = 'en' }: Props) {
  const name = lang === 'te' ? scheme.nameLocal : scheme.name;
  const benefits = lang === 'te' ? scheme.benefitsLocal : scheme.benefits;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-white rounded-2xl p-5 border border-forest/8 shadow-sm hover:shadow-md transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-forest/10 flex items-center justify-center">
            <Building2 size={18} className="text-forest" />
          </div>
          <div>
            <p className="text-xs text-muted font-medium">{scheme.ministry}</p>
          </div>
        </div>
        <StatusBadge status={scheme.status} />
      </div>
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-bold text-primary-text text-base group-hover:text-forest transition-colors flex-1">{name}</h3>
        <SpeakerButton
          text={`${name}. ${benefits}`}
          language={lang as any}
          size="sm"
        />
      </div>
      <p className="text-sm text-muted mb-3 line-clamp-2">{benefits}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-forest bg-forest/10 px-2 py-1 rounded-lg">
            {scheme.matchScore}% Match
          </span>
          {scheme.deadline && (
            <span className="text-xs text-muted flex items-center gap-1">
              <Clock size={12} /> {scheme.deadline}
            </span>
          )}
        </div>
        <ArrowRight size={16} className="text-muted group-hover:text-forest group-hover:translate-x-1 transition-all" />
      </div>
    </motion.div>
  );
}

