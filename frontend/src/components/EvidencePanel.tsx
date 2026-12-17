import { motion } from 'framer-motion';
import { FileCheck, FileX, Upload, ChevronRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import SectionHeader from './SectionHeader';
import type { Document } from '../types';

interface Props {
  documents: Document[];
  lang?: 'en' | 'te' | 'hi';
}

export default function EvidencePanel({ documents, lang = 'en' }: Props) {
  const available = documents.filter(d => d.status === 'available');
  const missing = documents.filter(d => d.status !== 'available');

  return (
    <div>
      <SectionHeader title="Document Vault" subtitle={`${available.length} of ${documents.length} documents ready`} />
      <div className="space-y-2.5">
        {documents.map((doc, i) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-xl p-3.5 border border-forest/8 flex items-center justify-between group hover:shadow-sm transition-shadow"
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                doc.status === 'available' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
              }`}>
                {doc.status === 'available' ? <FileCheck size={18} /> : <FileX size={18} />}
              </div>
              <div>
                <p className="text-sm font-semibold text-primary-text">{lang === 'te' ? doc.nameLocal : doc.name}</p>
                {doc.uploadDate && <p className="text-xs text-muted">Uploaded {doc.uploadDate}</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={doc.status} />
              {doc.status !== 'available' && (
                <button className="w-8 h-8 rounded-lg bg-forest/5 flex items-center justify-center text-forest hover:bg-forest/10 transition-colors">
                  <Upload size={14} />
                </button>
              )}
              <ChevronRight size={16} className="text-muted" />
            </div>
          </motion.div>
        ))}
      </div>
      {missing.length > 0 && (
        <div className="mt-3 p-3 bg-saffron/5 border border-saffron/20 rounded-xl">
          <p className="text-xs text-saffron font-semibold">⚠ {missing.length} document(s) needed to unlock more schemes</p>
        </div>
      )}
    </div>
  );
}

