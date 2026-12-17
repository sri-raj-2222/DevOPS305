import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ArrowRight,
} from 'lucide-react';
import type { DetailedScheme } from '../data/schemesData';

interface Props {
  schemes: DetailedScheme[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onSelectDetail: (scheme: DetailedScheme) => void;
  language?: 'en' | 'te';
}

export default function SchemeComparisonDrawer({
  schemes,
  onRemove,
  onClear,
  onSelectDetail,
  language = 'te',
}: Props) {
  if (schemes.length === 0) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-4 max-w-5xl mx-auto">
        <motion.div
          initial={{ y: 150, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 150, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="bg-white rounded-3xl p-5 shadow-2xl border-2 border-forest/20 shadow-black/20 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-forest/8 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-teal/10 text-teal flex items-center justify-center font-bold text-xs">
                VS
              </span>
              <div>
                <h3 className="font-extrabold text-sm text-primary-text">
                  {language === 'te' ? 'పథకాల పోలిక (Scheme Comparison)' : 'Scheme Comparison'}
                </h3>
                <p className="text-[11px] text-muted">
                  {schemes.length === 1
                    ? (language === 'te' ? 'పోల్చడానికి మరొక పథకాన్ని ఎంచుకోండి' : 'Select 1 more scheme to compare side-by-side')
                    : (language === 'te' ? '2 పథకాలు పోల్చబడుతున్నాయి' : 'Comparing 2 selected schemes side-by-side')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onClear}
                className="text-xs text-muted hover:text-primary-text px-2.5 py-1 rounded-lg bg-cream font-bold"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Comparison Grid */}
          <div className={`grid gap-3 ${schemes.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
            {schemes.map(s => (
              <div
                key={s.id}
                className="p-3.5 rounded-2xl bg-cream/50 border border-forest/10 space-y-2.5 relative text-xs"
              >
                {/* Remove button */}
                <button
                  onClick={() => onRemove(s.id)}
                  className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-white border border-forest/10 flex items-center justify-center text-muted hover:text-primary-text"
                  aria-label="Remove from comparison"
                >
                  <X size={12} />
                </button>

                <div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded text-[9px] font-extrabold uppercase mb-1 ${
                      s.type === 'central'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-purple-100 text-purple-800'
                    }`}
                  >
                    {s.type === 'central' ? 'Central' : 'State (AP)'}
                  </span>
                  <h4 className="font-extrabold text-sm text-primary-text pr-6">
                    {language === 'te' ? s.nameLocal : s.name}
                  </h4>
                </div>

                {/* Attribute rows */}
                <div className="space-y-1.5 pt-1 border-t border-forest/5">
                  <div className="flex items-center justify-between">
                    <span className="text-muted font-medium">Benefit:</span>
                    <span className="font-extrabold text-forest">{s.benefitAmount}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-muted font-medium">Status:</span>
                    <span
                      className={`font-bold px-1.5 py-0.5 rounded text-[10px] ${
                        s.eligibilityStatus === 'likely'
                          ? 'bg-green-100 text-green-800'
                          : s.eligibilityStatus === 'missing-info'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {s.eligibilityStatus === 'likely'
                        ? 'Likely eligible'
                        : s.eligibilityStatus === 'missing-info'
                        ? 'Info missing'
                        : 'Not eligible'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-muted font-medium">Documents:</span>
                    <span className="font-bold text-primary-text">
                      {s.docsReadyCount} of {s.docsTotalCount} ready
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-muted font-medium">Suitability:</span>
                    <span className="font-bold text-teal">{s.suitabilityScore} Suitability</span>
                  </div>

                  <div className="pt-1 text-[11px] text-muted">
                    <span className="font-bold text-primary-text block mb-0.5">Next Action:</span>
                    <span className="line-clamp-2">{language === 'te' ? s.nextStepLocal : s.nextStep}</span>
                  </div>
                </div>

                <button
                  onClick={() => onSelectDetail(s)}
                  className="w-full mt-2 py-2 bg-white border border-forest/15 rounded-xl text-xs font-bold text-forest hover:bg-forest/5 transition-colors flex items-center justify-center gap-1"
                >
                  <span>Full Rule Audit</span>
                  <ArrowRight size={12} />
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
