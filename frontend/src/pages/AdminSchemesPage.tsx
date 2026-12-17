import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck, Search, ExternalLink,
  Edit3, CheckCircle2, Clock, FileText,
  ArrowLeft, Check, X, Upload,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { detailedSchemes, type DetailedScheme } from '../data/schemesData';

interface AdminSchemeItem extends DetailedScheme {
  lastReviewedDate: string;
  ruleVersion: string;
  adminStatus: 'Verified & Active' | 'Pending Review' | 'Draft Revision';
  rulesetComplexity: 'Low' | 'Medium' | 'High';
}

const initialAdminSchemes: AdminSchemeItem[] = [
  {
    ...detailedSchemes[0], // PMFME
    lastReviewedDate: '24 Aug 2026',
    ruleVersion: 'v2.4.1',
    adminStatus: 'Verified & Active',
    rulesetComplexity: 'High',
  },
  {
    ...detailedSchemes[1], // PMMY
    lastReviewedDate: '26 Aug 2026',
    ruleVersion: 'v3.1.0',
    adminStatus: 'Verified & Active',
    rulesetComplexity: 'Medium',
  },
  {
    ...detailedSchemes[2], // Stand-Up India
    lastReviewedDate: '19 Aug 2026',
    ruleVersion: 'v1.8.2',
    adminStatus: 'Pending Review',
    rulesetComplexity: 'High',
  },
  {
    ...detailedSchemes[3], // AP YSR Cheyutha
    lastReviewedDate: '28 Aug 2026',
    ruleVersion: 'v2.0.4',
    adminStatus: 'Verified & Active',
    rulesetComplexity: 'Medium',
  },
  {
    ...detailedSchemes[4], // NLM
    lastReviewedDate: '15 Aug 2026',
    ruleVersion: 'v1.4.0',
    adminStatus: 'Pending Review',
    rulesetComplexity: 'High',
  },
  {
    ...detailedSchemes[5], // PM Kisan
    lastReviewedDate: '29 Aug 2026',
    ruleVersion: 'v4.0.1',
    adminStatus: 'Verified & Active',
    rulesetComplexity: 'Low',
  },
];

export default function AdminSchemesPage() {
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState<AdminSchemeItem[]>(initialAdminSchemes);
  const [searchQuery, setSearchQuery] = useState('');
  const [govFilter, setGovFilter] = useState<'all' | 'central' | 'state'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Selected scheme for rule builder drawer
  const [selectedScheme, setSelectedScheme] = useState<AdminSchemeItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Filtered schemes
  const filteredSchemes = useMemo(() => {
    return schemes.filter(s => {
      if (govFilter !== 'all' && s.type !== govFilter) return false;
      if (statusFilter !== 'all' && s.adminStatus !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = s.name.toLowerCase().includes(q) || s.nameLocal.toLowerCase().includes(q);
        const matchMin = s.ministry.toLowerCase().includes(q);
        if (!matchName && !matchMin) return false;
      }
      return true;
    });
  }, [schemes, govFilter, statusFilter, searchQuery]);

  // Handle Simulated Rule Updates
  const handleSaveDraft = () => {
    if (!selectedScheme) return;
    showToast(`Draft ruleset for "${selectedScheme.name}" saved securely.`);
  };

  const handleRequestReview = () => {
    if (!selectedScheme) return;
    setSchemes(prev =>
      prev.map(s => (s.id === selectedScheme.id ? { ...s, adminStatus: 'Pending Review' } : s))
    );
    showToast(`Gazette re-audit requested for "${selectedScheme.name}".`);
    setSelectedScheme(null);
  };

  const handlePublish = () => {
    if (!selectedScheme) return;
    setSchemes(prev =>
      prev.map(s =>
        s.id === selectedScheme.id
          ? {
              ...s,
              adminStatus: 'Verified & Active',
              ruleVersion: `v${(parseFloat(s.ruleVersion.replace('v', '')) + 0.1).toFixed(1)}.0`,
              lastReviewedDate: 'Today (30 Aug 2026)',
            }
          : s
      )
    );
    showToast(`Rule update for "${selectedScheme.name}" published to live scheme matching engine!`);
    setSelectedScheme(null);
  };

  return (
    <div className="min-h-screen bg-[#F4F6F5] text-primary-text font-sans p-4 sm:p-6 lg:p-8">
      {/* ─── TOAST NOTIFICATION ─── */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 p-4 bg-forest text-white rounded-2xl shadow-2xl border border-forest-light flex items-center gap-3 text-xs font-bold"
          >
            <CheckCircle2 size={16} className="text-white shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-6">
        {/* ─── ADMIN HEADER ─── */}
        <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center font-black text-base shadow-sm">
                ⚙️
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-primary-text">
                Scheme Verification & Rule Engine Management
              </h1>
              <span className="px-3 py-1 bg-saffron/15 text-saffron-dark font-extrabold text-[11px] rounded-full border border-saffron/30">
                Authorized Administrator Prototype
              </span>
            </div>
            <p className="text-xs sm:text-sm text-muted">
              Gazette synchronization, deterministic criteria builder, and official portal audit trail.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-cream border border-forest/10 rounded-2xl text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Return to User Dashboard</span>
            </button>
          </div>
        </div>

        {/* ─── SUMMARY KPI METRICS ─── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
            <span className="text-[11px] font-bold text-muted uppercase block">Total Active</span>
            <p className="text-2xl font-black text-forest mt-0.5">{schemes.length} Schemes</p>
            <span className="text-[10px] text-green-700 font-semibold">100% Rule-Based</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
            <span className="text-[11px] font-bold text-muted uppercase block">Pending Review</span>
            <p className="text-2xl font-black text-amber-600 mt-0.5">
              {schemes.filter(s => s.adminStatus === 'Pending Review').length} Schemes
            </p>
            <span className="text-[10px] text-amber-700 font-semibold">Gazette Re-Audit</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
            <span className="text-[11px] font-bold text-muted uppercase block">Expired Schemes</span>
            <p className="text-2xl font-black text-muted mt-0.5">0 Expired</p>
            <span className="text-[10px] text-muted font-semibold">No lapsed policies</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
            <span className="text-[11px] font-bold text-muted uppercase block">Active Ruleset</span>
            <p className="text-2xl font-black text-teal mt-0.5">v2.4.2</p>
            <span className="text-[10px] text-teal font-semibold">Aug 2026 Engine</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm col-span-2 lg:col-span-1">
            <span className="text-[11px] font-bold text-muted uppercase block">Source Verification</span>
            <p className="text-2xl font-black text-green-700 mt-0.5">100%</p>
            <span className="text-[10px] text-green-700 font-semibold">Gazette Cited</span>
          </div>
        </div>

        {/* ─── FILTERS & SEARCH ─── */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="relative flex-1 w-full">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search scheme name or ministry..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Gov Type */}
            <select
              value={govFilter}
              onChange={e => setGovFilter(e.target.value as any)}
              className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
            >
              <option value="all">All Governments</option>
              <option value="central">Central Ministry</option>
              <option value="state">State (Andhra Pradesh)</option>
            </select>

            {/* Status */}
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Verified & Active">Verified & Active</option>
              <option value="Pending Review">Pending Review</option>
            </select>
          </div>
        </div>

        {/* ─── SCHEMES MANAGEMENT TABLE ─── */}
        <div className="bg-white rounded-3xl border border-forest/8 shadow-sm overflow-hidden">
          <div className="p-4 sm:px-6 border-b border-forest/8 flex items-center justify-between bg-cream/30">
            <span className="text-xs font-black uppercase text-muted tracking-wider">
              Managing {filteredSchemes.length} Registered Schemes
            </span>
            <span className="text-xs font-bold text-teal flex items-center gap-1">
              <ShieldCheck size={14} />
              <span>Gazette Audit Verified</span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream/60 border-b border-forest/5 text-muted uppercase text-[10px] font-black tracking-wider">
                <tr>
                  <th className="py-3 px-4 sm:px-6">Scheme Name & Ministry</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Official Source</th>
                  <th className="py-3 px-4">Last Reviewed</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/5">
                {filteredSchemes.map(s => (
                  <tr key={s.id} className="hover:bg-cream/40 transition-colors">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="font-extrabold text-sm text-primary-text">{s.name}</div>
                      <div className="text-[11px] text-muted">{s.ministry}</div>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                          s.type === 'central'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {s.type === 'central' ? 'Central' : 'State (AP)'}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <a
                        href={s.officialSourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-forest hover:underline font-semibold flex items-center gap-1"
                      >
                        <span>{s.officialSourceDomain}</span>
                        <ExternalLink size={11} />
                      </a>
                    </td>

                    <td className="py-4 px-4 font-medium text-muted">
                      {s.lastReviewedDate}
                    </td>

                    <td className="py-4 px-4 font-mono font-bold text-primary-text">
                      {s.ruleVersion}
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          s.adminStatus === 'Verified & Active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {s.adminStatus === 'Verified & Active' ? (
                          <CheckCircle2 size={11} className="text-green-700" />
                        ) : (
                          <Clock size={11} className="text-amber-700" />
                        )}
                        <span>{s.adminStatus}</span>
                      </span>
                    </td>

                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => setSelectedScheme(s)}
                        className="px-3.5 py-1.5 rounded-xl bg-forest/10 text-forest hover:bg-forest hover:text-white font-bold text-xs transition-colors inline-flex items-center gap-1"
                      >
                        <Edit3 size={12} />
                        <span>Edit Rules</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ─── VISUAL RULE BUILDER DETAIL DRAWER ─── */}
      <AnimatePresence>
        {selectedScheme && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedScheme(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-full max-w-xl h-full bg-white shadow-2xl border-l border-forest/10 p-6 flex flex-col justify-between overflow-y-auto space-y-6"
            >
              {/* Drawer Top */}
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-forest/8">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-teal/10 text-teal flex items-center justify-center font-black text-sm">
                      ⚖️
                    </span>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-muted tracking-wider block">
                        Visual Rule Builder
                      </span>
                      <h3 className="font-extrabold text-base text-primary-text">
                        {selectedScheme.name}
                      </h3>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedScheme(null)}
                    className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-muted hover:text-primary-text"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Scheme Gazette Metadata */}
                <div className="p-3.5 bg-cream/70 rounded-2xl border border-forest/8 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted">Ministry:</span>
                    <span className="font-bold text-primary-text">{selectedScheme.ministry}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Rule Version:</span>
                    <span className="font-mono font-bold text-teal">{selectedScheme.ruleVersion}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Gazette Domain:</span>
                    <a
                      href={selectedScheme.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-forest underline font-bold"
                    >
                      {selectedScheme.officialSourceDomain}
                    </a>
                  </div>
                </div>

                {/* Visual Rule Matrix */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-muted uppercase tracking-wider">
                    Eligibility Rule Nodes
                  </h4>

                  {/* Rule Node 1: Industry Category */}
                  <div className="p-3.5 bg-white rounded-2xl border-2 border-forest/15 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-forest flex items-center gap-1.5">
                        <Check size={14} className="text-forest" />
                        <span>Rule 1: Enterprise Category</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-extrabold">
                        Required
                      </span>
                    </div>
                    <div className="p-2 bg-cream font-mono text-[11px] rounded-xl text-primary-text">
                      <code>businessType IN ['Dairy', 'Food Processing', 'Allied Agriculture']</code>
                    </div>
                  </div>

                  {/* Rule Node 2: Geographic Scope */}
                  <div className="p-3.5 bg-white rounded-2xl border-2 border-forest/15 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-teal flex items-center gap-1.5">
                        <Check size={14} className="text-teal" />
                        <span>Rule 2: Geographic Scope</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-extrabold">
                        Required
                      </span>
                    </div>
                    <div className="p-2 bg-cream font-mono text-[11px] rounded-xl text-primary-text">
                      <code>state == 'Andhra Pradesh' &amp;&amp; odopDistrict == 'East Godavari'</code>
                    </div>
                  </div>

                  {/* Rule Node 3: Turnover Constraint */}
                  <div className="p-3.5 bg-white rounded-2xl border-2 border-forest/15 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-saffron-dark flex items-center gap-1.5">
                        <Check size={14} className="text-saffron-dark" />
                        <span>Rule 3: Turnover Ceiling</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-extrabold">
                        Required
                      </span>
                    </div>
                    <div className="p-2 bg-cream font-mono text-[11px] rounded-xl text-primary-text">
                      <code>annualTurnover &lt;= 5000000 &amp;&amp; vintageMonths &gt;= 12</code>
                    </div>
                  </div>

                  {/* Rule Node 4: Required Document Matrix */}
                  <div className="p-3.5 bg-white rounded-2xl border-2 border-forest/15 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-primary-text flex items-center gap-1.5">
                        <FileText size={14} />
                        <span>Rule 4: Mandatory Document Vault</span>
                      </span>
                      <span className="text-[10px] font-bold text-muted">
                        {selectedScheme.requiredDocs.length} Documents
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedScheme.requiredDocs.map(doc => (
                        <span
                          key={doc.name}
                          className="px-2.5 py-1 bg-cream rounded-xl font-semibold text-[11px] border border-forest/10"
                        >
                          {doc.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Drawer Bottom Actions */}
              <div className="pt-4 border-t border-forest/10 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleSaveDraft}
                    className="py-2.5 bg-cream border border-forest/15 text-primary-text font-bold text-xs rounded-xl hover:bg-forest/5 transition-colors"
                  >
                    Save Draft
                  </button>
                  <button
                    onClick={handleRequestReview}
                    className="py-2.5 bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs rounded-xl hover:bg-amber-200 transition-colors"
                  >
                    Request Review
                  </button>
                </div>

                <button
                  onClick={handlePublish}
                  className="w-full py-3 bg-forest text-white font-bold text-xs rounded-xl hover:bg-forest-light transition-all shadow-md shadow-forest/20 flex items-center justify-center gap-1.5"
                >
                  <Upload size={14} />
                  <span>Publish Version to Live Matching Engine</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
