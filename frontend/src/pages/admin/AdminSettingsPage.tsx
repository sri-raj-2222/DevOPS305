import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Settings, Globe, Shield, RefreshCw, AlertTriangle,
  CheckCircle2, Clock, Lock, Save, X, Trash2,
} from 'lucide-react';
import { resetAdminDemoData } from '../../data/adminStore';

export default function AdminSettingsPage() {
  const [reviewFrequency, setReviewFrequency] = useState('90');
  const [requireTwoFactorReview, setRequireTwoFactorReview] = useState(true);
  const [strictGovDomainOnly, setStrictGovDomainOnly] = useState(true);
  const [showResetModal, setShowResetModal] = useState(false);
  const [confirmResetText, setConfirmResetText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [languages, setLanguages] = useState({
    te: true,
    en: true,
    hi: true,
    kn: true,
    mr: true,
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSaveSettings = () => {
    showToast('Platform settings saved successfully.');
  };

  const handleResetData = () => {
    resetAdminDemoData();
    setShowResetModal(false);
    setConfirmResetText('');
    showToast('All administrative prototype data reset to initial competition state.');
    setTimeout(() => window.location.reload(), 1000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* ─── TOAST ─── */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 p-4 bg-forest text-white rounded-2xl shadow-2xl border border-forest-light flex items-center gap-3 text-xs font-bold"
          >
            <CheckCircle2 size={16} />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── HEADER ─── */}
      <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-primary-text tracking-tight">
              Administration System Settings
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-saffron/15 text-saffron-dark font-extrabold text-[10px] border border-saffron/30">
              Core Engine
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            Configure gazette audit cycles, multi-lingual parameters, and prototype reset controls.
          </p>
        </div>

        <button
          onClick={handleSaveSettings}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-forest text-white rounded-2xl font-bold text-xs hover:bg-forest-light transition-all shadow-md shadow-forest/20"
        >
          <Save size={14} />
          <span>Save Preferences</span>
        </button>
      </div>

      {/* ─── SETTINGS CARDS ─── */}
      <div className="space-y-5 text-xs">
        {/* 1. Gazette Audit Frequency */}
        <div className="bg-white rounded-3xl p-6 border border-forest/8 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-forest/8">
            <Clock size={18} className="text-forest" />
            <h3 className="font-extrabold text-sm text-primary-text">Gazette Audit &amp; Review Cycle</h3>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-primary-text block mb-1">Mandatory Gazette Audit Cycle</label>
              <select
                value={reviewFrequency}
                onChange={e => setReviewFrequency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold focus:outline-none"
              >
                <option value="30">Monthly Re-Audit (30 Days)</option>
                <option value="90">Quarterly Re-Audit (90 Days - Recommended)</option>
                <option value="180">Bi-Annual Re-Audit (180 Days)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-primary-text block mb-1">Session Security Timeout</label>
              <input
                type="text"
                disabled
                value="30 minutes of inactivity (NIC Standard)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-cream/50 border border-forest/10 font-semibold text-muted"
              >
              </input>
            </div>
          </div>
        </div>

        {/* 2. Verification Security Rules */}
        <div className="bg-white rounded-3xl p-6 border border-forest/8 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-forest/8">
            <Shield size={18} className="text-teal" />
            <h3 className="font-extrabold text-sm text-primary-text">Verification Integrity Constraints</h3>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-cream/70 border border-forest/8 cursor-pointer">
              <div>
                <span className="font-bold text-primary-text block">Strict Official Domain Enforcement</span>
                <span className="text-[11px] text-muted">Requires schemes to link only to validated .gov.in, .nic.in or verified public portals.</span>
              </div>
              <input
                type="checkbox"
                checked={strictGovDomainOnly}
                onChange={e => setStrictGovDomainOnly(e.target.checked)}
                className="rounded text-forest focus:ring-forest w-4 h-4"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-2xl bg-cream/70 border border-forest/8 cursor-pointer">
              <div>
                <span className="font-bold text-primary-text block">Cryptographic Audit Ledger Enforcement</span>
                <span className="text-[11px] text-muted">All administrator modifications to rules, eligibility ceilings, and documents are immutably signed.</span>
              </div>
              <input
                type="checkbox"
                checked={requireTwoFactorReview}
                onChange={e => setRequireTwoFactorReview(e.target.checked)}
                className="rounded text-forest focus:ring-forest w-4 h-4"
              />
            </label>
          </div>
        </div>

        {/* 3. Regional Languages */}
        <div className="bg-white rounded-3xl p-6 border border-forest/8 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-forest/8">
            <Globe size={18} className="text-forest" />
            <h3 className="font-extrabold text-sm text-primary-text">Supported Regional Languages</h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { code: 'te', name: 'Telugu (తెలుగు)', active: languages.te },
              { code: 'en', name: 'English', active: languages.en },
              { code: 'hi', name: 'Hindi (हिंदी)', active: languages.hi },
              { code: 'kn', name: 'Kannada (ಕನ್ನಡ)', active: languages.kn },
              { code: 'mr', name: 'Marathi (मराठी)', active: languages.mr },
            ].map(l => (
              <label
                key={l.code}
                className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-colors ${
                  l.active ? 'bg-forest/10 border-forest/30 font-bold text-forest' : 'bg-cream border-forest/10 text-muted'
                }`}
              >
                <span>{l.name}</span>
                <input
                  type="checkbox"
                  checked={l.active}
                  onChange={e => setLanguages(prev => ({ ...prev, [l.code]: e.target.checked }))}
                  className="rounded text-forest focus:ring-forest"
                />
              </label>
            ))}
          </div>
        </div>

        {/* 4. Reset Demo Data (Danger Zone) */}
        <div className="bg-white rounded-3xl p-6 border border-error/20 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-error/10">
            <AlertTriangle size={18} className="text-error" />
            <h3 className="font-extrabold text-sm text-error">Prototype Data Reset</h3>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <span className="font-bold text-primary-text block">Factory Reset LocalStorage Mock Data</span>
              <p className="text-muted text-[11px]">
                Restores all 38 schemes, 6 pilot beneficiaries, verification checklists, and audit logs to original competition state.
              </p>
            </div>

            <button
              onClick={() => setShowResetModal(true)}
              className="px-4 py-2.5 bg-error/10 text-error hover:bg-error hover:text-white rounded-2xl font-bold text-xs transition-colors shrink-0 flex items-center gap-1.5"
            >
              <Trash2 size={14} />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── RESET CONFIRMATION MODAL ─── */}
      <AnimatePresence>
        {showResetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowResetModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-forest/10 space-y-4 text-xs z-10"
            >
              <div className="flex items-center gap-2 text-error">
                <AlertTriangle size={20} />
                <h3 className="font-black text-base">Reset Admin Prototype Data?</h3>
              </div>

              <p className="text-muted text-[11px] leading-relaxed">
                This will clear all custom created schemes, verification updates, and test audit logs, restoring default competition fixtures.
              </p>

              <div>
                <label className="font-bold text-primary-text block mb-1">
                  Type <span className="font-mono text-error font-extrabold">RESET</span> to confirm:
                </label>
                <input
                  type="text"
                  value={confirmResetText}
                  onChange={e => setConfirmResetText(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-cream border border-forest/10 text-primary-text font-mono font-bold focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="py-2.5 bg-cream border rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={confirmResetText !== 'RESET'}
                  onClick={handleResetData}
                  className="py-2.5 bg-error text-white rounded-xl font-bold hover:bg-red-700 disabled:opacity-40"
                >
                  Confirm Reset
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
