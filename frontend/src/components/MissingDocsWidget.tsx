import { motion } from 'framer-motion';
import {
  CheckCircle2, AlertCircle, Upload,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  language?: 'en' | 'te';
}

export default function MissingDocsWidget({ language = 'te' }: Props) {
  const navigate = useNavigate();

  const documents = [
    { name: 'Aadhaar Card', status: 'ready', detail: 'Identity verified' },
    { name: 'PAN Card', status: 'ready', detail: 'Tax ID verified' },
    { name: 'Bank Passbook', status: 'ready', detail: '6 months records on file' },
    { name: 'Udyam Registration', status: 'missing', detail: 'Unlocks PMFME 35% subsidy & MUDRA Kishore', points: '+15 pts' },
    { name: 'Annual Income Certificate', status: 'missing', detail: 'Unlocks State Cheyutha direct transfers', points: '+7 pts' },
  ];

  const readyCount = documents.filter(d => d.status === 'ready').length;
  const progressPercent = Math.round((readyCount / documents.length) * 100);

  return (
    <div className="bg-white rounded-3xl p-5 border border-forest/8 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-extrabold text-sm text-primary-text">
            {language === 'te' ? 'పత్రాల సంసిద్ధత (Document Readiness)' : 'Document Vault Readiness'}
          </h3>
          <p className="text-xs text-muted">
            {readyCount} of {documents.length} documents uploaded
          </p>
        </div>

        {/* Progress Ring / Pill */}
        <div className="flex items-center gap-1.5 px-3 py-1 bg-saffron/15 border border-saffron/30 rounded-full text-saffron font-black text-xs">
          <Sparkles size={12} />
          <span>78% Ready</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-cream rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.8 }}
          className="h-full bg-gradient-to-r from-forest to-teal rounded-full"
        />
      </div>

      {/* Checklist */}
      <div className="space-y-2 text-xs">
        {documents.map((doc, idx) => (
          <div
            key={idx}
            className={`p-2.5 rounded-xl border flex items-center justify-between ${
              doc.status === 'ready'
                ? 'bg-green-50/50 border-green-200 text-green-900'
                : 'bg-amber-50/60 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {doc.status === 'ready' ? (
                <CheckCircle2 size={15} className="text-green-600 shrink-0" />
              ) : (
                <AlertCircle size={15} className="text-amber-600 shrink-0" />
              )}
              <div>
                <span className="font-bold block">{doc.name}</span>
                <span className="text-[10px] text-muted">{doc.detail}</span>
              </div>
            </div>

            {doc.status === 'missing' && (
              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold shrink-0">
                {doc.points}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Action CTA */}
      <button
        onClick={() => navigate('/passport')}
        className="w-full py-2.5 bg-forest text-white text-xs font-bold rounded-xl hover:bg-forest-light transition-colors flex items-center justify-center gap-1.5 shadow-md shadow-forest/15"
      >
        <Upload size={14} />
        <span>{language === 'te' ? 'తప్పిపోయిన పత్రాలు అప్‌లోడ్ చేయండి' : 'Upload Missing Documents'}</span>
      </button>
    </div>
  );
}
