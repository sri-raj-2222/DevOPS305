import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Check, AlertCircle, ExternalLink, ShieldCheck,
  HelpCircle, CheckCircle2, Upload, Info,
} from 'lucide-react';
import type { DetailedScheme } from '../data/schemesData';
import { useNavigate } from 'react-router-dom';

interface Props {
  scheme: DetailedScheme | null;
  onClose: () => void;
  language?: 'en' | 'te';
}

export default function SchemeDetailModal({ scheme, onClose, language = 'te' }: Props) {
  const navigate = useNavigate();

  if (!scheme) return null;

  const statusConfig = {
    likely: {
      label: language === 'te' ? 'అర్హత ఉంది (Likely Eligible)' : 'Likely Eligible',
      color: 'bg-green-100 text-green-800 border-green-300',
      icon: CheckCircle2,
    },
    'missing-info': {
      label: language === 'te' ? 'సమాచారం పెండింగ్ (Missing Info)' : 'Possibly Eligible — Information Missing',
      color: 'bg-amber-100 text-amber-800 border-amber-300',
      icon: AlertCircle,
    },
    'not-eligible': {
      label: language === 'te' ? 'ప్రస్తుతం వర్తించదు' : 'Not Currently Eligible',
      color: 'bg-gray-100 text-gray-700 border-gray-300',
      icon: Info,
    },
  };

  const status = statusConfig[scheme.eligibilityStatus];
  const StatusIcon = status.icon;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative w-full max-w-2xl bg-white rounded-3xl p-5 sm:p-7 shadow-2xl border border-forest/10 max-h-[92vh] overflow-y-auto space-y-5"
        >
          {/* Header */}
          <div className="flex items-start justify-between pb-4 border-b border-forest/8 gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    scheme.type === 'central'
                      ? 'bg-blue-100 text-blue-800 border border-blue-200'
                      : 'bg-purple-100 text-purple-800 border border-purple-200'
                  }`}
                >
                  {scheme.type === 'central' ? 'Central Scheme' : 'State Scheme (AP)'}
                </span>

                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1 ${status.color}`}>
                  <StatusIcon size={12} />
                  <span>{status.label}</span>
                </span>

                <span className="px-2 py-0.5 rounded bg-cream border border-forest/10 text-[10px] font-semibold text-muted">
                  Demo dataset
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text leading-tight">
                {language === 'te' ? scheme.nameLocal : scheme.name}
              </h2>
              <p className="text-xs text-muted font-medium">
                {language === 'te' ? scheme.ministryLocal : scheme.ministry}
              </p>
            </div>

            <button
              onClick={onClose}
              aria-label="Close scheme details"
              className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-muted hover:text-primary-text shrink-0"
            >
              <X size={16} />
            </button>
          </div>

          {/* Benefit Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-forest/10 via-teal/10 to-cream border border-forest/15 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-forest tracking-wider">
                Benefit & Assistance
              </span>
              <span className="text-sm font-black text-forest">{scheme.benefitAmount}</span>
            </div>
            <p className="text-sm font-bold text-primary-text">
              {language === 'te' ? scheme.benefitSummaryLocal : scheme.benefitSummary}
            </p>
          </div>

          {/* Rule-Engine Explainability Checklist */}
          <div className="p-4 rounded-2xl bg-cream/70 border border-forest/10 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-primary-text flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-teal" />
                <span>Rule-Based Eligibility Evaluation</span>
              </h3>
              <span className="text-[11px] font-bold text-teal">100% Deterministic</span>
            </div>

            <div className="space-y-2 text-xs">
              {scheme.criteriaSatisfied.map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-green-800 bg-green-50/70 p-2 rounded-xl border border-green-200">
                  <Check size={14} className="text-green-600 shrink-0 mt-0.5 font-bold" />
                  <span className="font-semibold">{item}</span>
                </div>
              ))}

              {scheme.criteriaMissing.map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-amber-800 bg-amber-50/70 p-2 rounded-xl border border-amber-200">
                  <HelpCircle size={14} className="text-amber-600 shrink-0 mt-0.5" />
                  <span className="font-semibold">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Required Documents Status */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-bold text-primary-text">
              <span>Required Documents ({scheme.docsReadyCount} of {scheme.docsTotalCount} Ready)</span>
              <span className="text-muted text-[11px]">Match Score: {scheme.matchScore}%</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {scheme.requiredDocs.map((doc, idx) => (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                    doc.status === 'available'
                      ? 'bg-green-50/60 border-green-200 text-green-800'
                      : 'bg-red-50/60 border-red-200 text-red-800'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {doc.status === 'available' ? (
                      <CheckCircle2 size={14} className="text-green-600 shrink-0" />
                    ) : (
                      <AlertCircle size={14} className="text-red-500 shrink-0" />
                    )}
                    <span>{doc.name}</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/70">
                    {doc.status === 'available' ? 'Ready' : 'Missing'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Application Steps */}
          <div className="space-y-2.5">
            <h3 className="font-extrabold text-sm text-primary-text">Official Application Process</h3>
            <div className="space-y-2">
              {scheme.applicationSteps.map(st => (
                <div key={st.step} className="flex items-start gap-3 p-2.5 rounded-xl bg-cream/40 border border-forest/5 text-xs">
                  <span className="w-5 h-5 rounded-full bg-forest text-white flex items-center justify-center font-bold text-[10px] shrink-0">
                    {st.step}
                  </span>
                  <div>
                    <p className="font-bold text-primary-text">{st.title}</p>
                    <p className="text-muted text-[11px] mt-0.5">{st.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Official Source & Verification Area */}
          <div className="p-3.5 bg-forest/5 border border-forest/10 rounded-2xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-muted">Official Portal:</span>
              <a
                href={scheme.officialSourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-forest font-bold hover:underline flex items-center gap-1"
              >
                <span>{scheme.officialSourceDomain}</span>
                <ExternalLink size={12} />
              </a>
            </div>
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span>Verification Matrix:</span>
              <span className="font-semibold text-teal">{scheme.verificationStatus}</span>
            </div>
          </div>

          {/* Statutory Disclaimer Box */}
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 flex items-start gap-2">
            <Info size={16} className="text-amber-600 shrink-0 mt-0.5" />
            <p className="font-semibold leading-relaxed">
              “Eligibility is evaluated by defined rules. Final approval belongs to the responsible institution.”
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 pt-2">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-2xl bg-cream border border-forest/15 text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors"
            >
              Close
            </button>
            <button
              onClick={() => {
                onClose();
                navigate('/passport');
              }}
              className="flex-1 py-3 rounded-2xl bg-forest text-white text-xs font-bold shadow-lg shadow-forest/20 hover:bg-forest-light transition-all flex items-center justify-center gap-1.5"
            >
              <Upload size={14} />
              <span>Complete Missing Documents</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
