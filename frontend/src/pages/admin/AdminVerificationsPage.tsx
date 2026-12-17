import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, ShieldCheck, ExternalLink,
  CheckCircle2, AlertTriangle,
  X, Sparkles,
} from 'lucide-react';
import {
  getAdminVerifications, updateVerificationItem,
  type VerificationItem,
} from '../../data/adminStore';

export default function AdminVerificationsPage() {
  const [verifications, setVerifications] = useState<VerificationItem[]>(() => getAdminVerifications());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');

  // Selected item for review modal
  const [selectedItem, setSelectedItem] = useState<VerificationItem | null>(null);
  const [checklist, setChecklist] = useState<VerificationItem['checklist']>({
    officialDomain: true,
    schemeActive: true,
    rulesConfirmed: true,
    benefitsConfirmed: true,
    docsConfirmed: true,
    datesConfirmed: true,
    internallyArchived: true,
  });
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const filteredItems = verifications.filter(item => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (riskFilter !== 'all' && item.riskLevel !== riskFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return item.schemeName.toLowerCase().includes(q) || item.sourceUrl.toLowerCase().includes(q);
    }
    return true;
  });

  const handleOpenReview = (item: VerificationItem) => {
    setSelectedItem(item);
    setChecklist(item.checklist);
    setReviewerNotes(item.reviewerNotes || '');
  };

  const handleMarkVerified = () => {
    if (!selectedItem) return;
    const updated = updateVerificationItem(
      {
        ...selectedItem,
        status: 'Verified',
        checklist,
        reviewerNotes,
        lastVerifiedDate: '30 Aug 2026',
      },
      'Marked as verified against official gazette source'
    );
    setVerifications(updated);
    setSelectedItem(null);
    showToast(`Source for "${selectedItem.schemeName}" marked as Verified & Published.`);
  };

  const handleRequestSecondReview = () => {
    if (!selectedItem) return;
    const updated = updateVerificationItem(
      { ...selectedItem, status: 'Pending Review', checklist, reviewerNotes },
      'Submitted for legal team second review'
    );
    setVerifications(updated);
    setSelectedItem(null);
    showToast(`Second review requested for "${selectedItem.schemeName}".`);
  };

  return (
    <div className="space-y-6">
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
              Official Source Verification Queue
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-saffron/15 text-saffron-dark font-extrabold text-[10px] border border-saffron/30">
              Audit Workflow
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            Inspect official gazette notifications, verify website migrations, and ensure 100% rule groundedness.
          </p>
        </div>
      </div>

      {/* ─── SIMULATED SOURCE CHANGE ALERT ─── */}
      <div className="p-4 bg-amber-50 rounded-3xl border border-amber-200 flex items-start gap-3 text-xs">
        <AlertTriangle size={18} className="text-amber-800 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <span className="font-extrabold text-amber-900 block">
            Automated Source Change Detection (Prototype Simulation)
          </span>
          <p className="text-amber-900/80 text-[11px] leading-relaxed">
            The crawler detected an updated application URL structure on the National Livestock Mission (NLM) portal. Re-audit and verification checklist sign-off required.
          </p>
        </div>
      </div>

      {/* ─── FILTERS BAR ─── */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search scheme name or source URL..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Source Changed">Source Changed</option>
          </select>

          <select
            value={riskFilter}
            onChange={e => setRiskFilter(e.target.value)}
            className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
          >
            <option value="all">All Risk Levels</option>
            <option value="Low">Low Risk</option>
            <option value="Medium">Medium Risk</option>
            <option value="High">High Risk</option>
          </select>
        </div>
      </div>

      {/* ─── VERIFICATION QUEUE TABLE ─── */}
      <div className="bg-white rounded-3xl border border-forest/8 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-forest/8 flex items-center justify-between bg-cream/30">
          <span className="text-xs font-black uppercase text-muted tracking-wider">
            {filteredItems.length} Verification Items in Queue
          </span>
          <span className="text-xs font-bold text-teal flex items-center gap-1">
            <ShieldCheck size={14} />
            <span>NIC Certified Verification Standards</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream/60 border-b border-forest/5 text-muted uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="py-3 px-4 sm:px-6">Scheme &amp; Source URL</th>
                <th className="py-3 px-4">Source Type</th>
                <th className="py-3 px-4">Reviewer</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Risk</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/5">
              {filteredItems.map(item => (
                <tr key={item.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-4 px-4 sm:px-6">
                    <div className="font-extrabold text-sm text-primary-text">{item.schemeName}</div>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-forest hover:underline font-mono text-[11px] flex items-center gap-1 mt-0.5 truncate max-w-sm"
                    >
                      <span>{item.sourceUrl}</span>
                      <ExternalLink size={10} />
                    </a>
                  </td>

                  <td className="py-4 px-4">
                    <span className="px-2 py-0.5 rounded bg-cream font-bold text-primary-text text-[10px]">
                      {item.sourceType}
                    </span>
                  </td>

                  <td className="py-4 px-4 font-semibold text-primary-text">
                    {item.assignedReviewer}
                  </td>

                  <td className="py-4 px-4 font-medium text-muted">
                    {item.verificationDeadline}
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        item.riskLevel === 'High'
                          ? 'bg-red-100 text-red-800'
                          : item.riskLevel === 'Medium'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {item.riskLevel} Risk
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        item.status === 'Verified'
                          ? 'bg-green-100 text-green-800'
                          : item.status === 'Source Changed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.status === 'Verified' ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
                      <span>{item.status}</span>
                    </span>
                  </td>

                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleOpenReview(item)}
                      className="px-3 py-1.5 rounded-xl bg-forest text-white hover:bg-forest-light font-bold text-xs shadow-sm transition-all"
                    >
                      Audit &amp; Verify
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── AUDIT & VERIFY MODAL WITH 7-POINT CHECKLIST ─── */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-forest/10 space-y-5 text-xs overflow-y-auto z-10"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-forest/8">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-forest text-white flex items-center justify-center font-bold">
                    <ShieldCheck size={18} />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-primary-text">Gazette Verification Audit</h3>
                    <p className="text-muted text-[11px]">{selectedItem.schemeName}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedItem(null)} className="text-muted hover:text-primary-text">
                  <X size={16} />
                </button>
              </div>

              {/* Source Comparison */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3.5 bg-cream/70 rounded-2xl border border-forest/8 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted block">Existing Verified Text</span>
                  <p className="font-medium text-primary-text leading-snug">{selectedItem.existingSnippet}</p>
                </div>
                <div className="p-3.5 bg-teal/5 rounded-2xl border border-teal/20 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-teal block">Proposed / Detected Text</span>
                  <p className="font-medium text-primary-text leading-snug">{selectedItem.proposedSnippet}</p>
                </div>
              </div>

              {/* 7-Point Verification Checklist */}
              <div className="space-y-2">
                <h4 className="font-black text-primary-text uppercase tracking-wider text-[11px]">
                  Official Verification Checklist
                </h4>

                <div className="space-y-2">
                  {[
                    { key: 'officialDomain', label: '1. Verified official government domain (.gov.in / .nic.in / .org.in)' },
                    { key: 'schemeActive', label: '2. Confirmed scheme is currently operational and accepting beneficiaries' },
                    { key: 'rulesConfirmed', label: '3. Eligibility rules and turnover constraints match gazette text' },
                    { key: 'benefitsConfirmed', label: '4. Capital subsidy ceiling & financial assistance percentage verified' },
                    { key: 'docsConfirmed', label: '5. Mandatory document readiness checklist confirmed' },
                    { key: 'datesConfirmed', label: '6. Operational opening and review deadlines confirmed' },
                    { key: 'internallyArchived', label: '7. Official gazette PDF circular archived in local document repository' },
                  ].map(chk => (
                    <label
                      key={chk.key}
                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-cream/60 border border-forest/8 hover:bg-cream cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checklist[chk.key as keyof typeof checklist]}
                        onChange={e =>
                          setChecklist(prev => ({ ...prev, [chk.key]: e.target.checked }))
                        }
                        className="rounded text-forest focus:ring-forest"
                      />
                      <span className="font-semibold text-primary-text text-[11px]">{chk.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Reviewer Comments */}
              <div>
                <label className="font-bold text-primary-text block mb-1">Reviewer Audit Comments</label>
                <input
                  type="text"
                  value={reviewerNotes}
                  onChange={e => setReviewerNotes(e.target.value)}
                  placeholder="e.g. Verified against MoFPI Gazette Notification dated 12 July 2026."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none"
                />
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-forest/8">
                <button
                  type="button"
                  onClick={handleRequestSecondReview}
                  className="py-2.5 bg-amber-100 border border-amber-300 text-amber-900 rounded-xl font-bold hover:bg-amber-200"
                >
                  Save as Pending Review
                </button>
                <button
                  type="button"
                  onClick={handleMarkVerified}
                  className="py-2.5 bg-forest text-white rounded-xl font-bold hover:bg-forest-light flex items-center justify-center gap-1.5 shadow-md shadow-forest/20"
                >
                  <Sparkles size={14} />
                  <span>Mark Verified &amp; Publish</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
