import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, ExternalLink,
  Edit3, Trash2, CheckCircle2, Clock,
  AlertTriangle, Copy, ShieldCheck,
  Check, X, SlidersHorizontal, Download,
  Play, Sparkles, AlertCircle,
} from 'lucide-react';
import {
  getAdminSchemes, deleteOrArchiveScheme, restoreScheme,
  addOrUpdateScheme, type AdminScheme,
} from '../../data/adminStore';

export default function AdminSchemesPage() {
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState<AdminScheme[]>(() => getAdminSchemes());
  const [searchQuery, setSearchQuery] = useState('');
  const [govFilter, setGovFilter] = useState<'all' | 'central' | 'state'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [selectedSchemeIds, setSelectedSchemeIds] = useState<string[]>([]);

  // Modals & Drawers
  const [ruleDrawerScheme, setRuleDrawerScheme] = useState<AdminScheme | null>(null);
  const [deleteModalScheme, setDeleteModalScheme] = useState<AdminScheme | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [confirmTypedName, setConfirmTypedName] = useState('');
  const [confirmCheckbox, setConfirmCheckbox] = useState(false);

  // Undo Toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [undoSchemeId, setUndoSchemeId] = useState<string | null>(null);

  // Rule Test Simulator state
  const [selectedTestUser, setSelectedTestUser] = useState<'lakshmi' | 'ramesh' | 'sunita'>('lakshmi');

  const showToast = (msg: string, undoId?: string) => {
    setToastMessage(msg);
    setUndoSchemeId(undoId || null);
    setTimeout(() => {
      setToastMessage(null);
      setUndoSchemeId(null);
    }, 6000);
  };

  // Filtered & Sorted schemes
  const filteredSchemes = useMemo(() => {
    return schemes.filter(s => {
      if (govFilter !== 'all' && s.type !== govFilter) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && !s.categories.some(c => c.toLowerCase().includes(categoryFilter.toLowerCase()))) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = s.name.toLowerCase().includes(q) || s.shortName.toLowerCase().includes(q) || s.nameLocal.toLowerCase().includes(q);
        const matchMin = s.ministry.toLowerCase().includes(q);
        if (!matchName && !matchMin) return false;
      }
      return true;
    });
  }, [schemes, govFilter, statusFilter, categoryFilter, searchQuery]);

  // Bulk Selection Handlers
  const toggleSelectAll = () => {
    if (selectedSchemeIds.length === filteredSchemes.length) {
      setSelectedSchemeIds([]);
    } else {
      setSelectedSchemeIds(filteredSchemes.map(s => s.id));
    }
  };

  const toggleSelectScheme = (id: string) => {
    setSelectedSchemeIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Action Handlers
  const handleDuplicate = (scheme: AdminScheme) => {
    const duplicated: AdminScheme = {
      ...scheme,
      id: `${scheme.id}_copy_${Date.now().toString().slice(-4)}`,
      name: `${scheme.name} (Copy)`,
      shortName: `${scheme.shortName} (Copy)`,
      status: 'Draft',
      ruleVersion: 'v1.0.0-draft',
      lastReviewedDate: 'Draft (Today)',
    };
    const updated = addOrUpdateScheme(duplicated, 'Duplicated from existing scheme');
    setSchemes(updated);
    showToast(`Duplicated scheme "${duplicated.shortName}" as Draft.`);
  };

  const handlePublish = (scheme: AdminScheme) => {
    const updatedScheme: AdminScheme = {
      ...scheme,
      status: 'Active',
      verificationStatus: 'Verified',
      ruleVersion: `v${(parseFloat(scheme.ruleVersion.replace('v', '')) + 0.1).toFixed(1)}.0`,
      lastReviewedDate: 'Today (30 Aug 2026)',
    };
    const updated = addOrUpdateScheme(updatedScheme, 'Direct publish action by Super Administrator');
    setSchemes(updated);
    showToast(`Published "${scheme.shortName}" to live client-matching engine.`);
    setRuleDrawerScheme(null);
  };

  const handleSendForReview = (scheme: AdminScheme) => {
    const updatedScheme: AdminScheme = { ...scheme, status: 'Under Review', verificationStatus: 'Pending Review' };
    const updated = addOrUpdateScheme(updatedScheme, 'Submitted for gazette verification audit');
    setSchemes(updated);
    showToast(`"${scheme.shortName}" sent for compliance review.`);
  };

  const handleSafeDelete = () => {
    if (!deleteModalScheme) return;
    const schemeId = deleteModalScheme.id;
    const schemeName = deleteModalScheme.shortName;

    const updated = deleteOrArchiveScheme(schemeId, deleteReason || 'Administrative archival');
    setSchemes(updated);
    setDeleteModalScheme(null);
    setDeleteReason('');
    setConfirmTypedName('');
    setConfirmCheckbox(false);

    showToast(`Archived scheme "${schemeName}".`, schemeId);
  };

  const handleUndoDelete = () => {
    if (!undoSchemeId) return;
    const updated = restoreScheme(undoSchemeId);
    setSchemes(updated);
    setUndoSchemeId(null);
    setToastMessage(`Restored scheme successfully.`);
  };

  const handleExportCSV = () => {
    const headers = ['ID,Scheme Name,Ministry,Level,Status,Version,Score,Official Source'];
    const rows = filteredSchemes.map(s =>
      `"${s.id}","${s.name}","${s.ministry}","${s.type}","${s.status}","${s.ruleVersion}",${s.verificationScore},"${s.officialSourceUrl}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `udyamvaani_schemes_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Exported ${filteredSchemes.length} schemes as CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* ─── TOAST NOTIFICATION WITH UNDO ─── */}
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
            {undoSchemeId && (
              <button
                onClick={handleUndoDelete}
                className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-extrabold text-[11px] underline underline-offset-2 ml-1 transition-colors"
              >
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── HEADER & PRIMARY ACTION ─── */}
      <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-primary-text tracking-tight">
              Government Scheme Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-saffron/15 text-saffron-dark font-extrabold text-[10px] border border-saffron/30">
              Demo Dataset
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            Manage deterministic rules, gazette citations, and beneficiary eligibility constraints.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-cream border border-forest/10 rounded-2xl text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => navigate('/admin/schemes/new')}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-forest text-white rounded-2xl font-bold text-xs hover:bg-forest-light transition-all shadow-md shadow-forest/20"
          >
            <Plus size={15} />
            <span>Add New Scheme</span>
          </button>
        </div>
      </div>

      {/* ─── SEARCH & MULTI-FILTERS BAR ─── */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search scheme name, ministry, or Telugu local name..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold text-xs text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto text-xs">
            {/* Government Level */}
            <select
              value={govFilter}
              onChange={e => setGovFilter(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
            >
              <option value="all">All Governments</option>
              <option value="central">Central Ministry</option>
              <option value="state">State (AP)</option>
            </select>

            {/* Status */}
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Under Review">Under Review</option>
              <option value="Draft">Draft</option>
              <option value="Archived">Archived</option>
            </select>

            {/* Category */}
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-cream border border-forest/10 font-bold text-primary-text focus:outline-none"
            >
              <option value="all">All Sectors</option>
              <option value="Dairy">Dairy</option>
              <option value="Food Processing">Food Processing</option>
              <option value="Agri">Agriculture</option>
              <option value="Livestock">Livestock</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Strip (if selected) */}
        {selectedSchemeIds.length > 0 && (
          <div className="p-3 bg-forest/10 rounded-2xl border border-forest/20 flex items-center justify-between gap-3 text-xs font-bold text-forest">
            <span>{selectedSchemeIds.length} schemes selected</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setSchemes(prev => prev.map(s => selectedSchemeIds.includes(s.id) ? { ...s, status: 'Active' } : s));
                  showToast(`Published ${selectedSchemeIds.length} selected schemes.`);
                  setSelectedSchemeIds([]);
                }}
                className="px-3 py-1 bg-forest text-white rounded-xl text-[11px]"
              >
                Bulk Publish
              </button>
              <button
                onClick={() => setSelectedSchemeIds([])}
                className="px-3 py-1 bg-cream text-primary-text rounded-xl text-[11px]"
              >
                Deselect
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ─── SCHEMES TABLE VIEW ─── */}
      <div className="bg-white rounded-3xl border border-forest/8 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-forest/8 flex items-center justify-between bg-cream/30">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={selectedSchemeIds.length === filteredSchemes.length && filteredSchemes.length > 0}
              onChange={toggleSelectAll}
              className="rounded text-forest focus:ring-forest"
            />
            <span className="text-xs font-black uppercase text-muted tracking-wider">
              Showing {filteredSchemes.length} of {schemes.length} Schemes
            </span>
          </div>
          <span className="text-xs font-bold text-teal flex items-center gap-1">
            <ShieldCheck size={14} />
            <span>Gazette Verified Engine</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-cream/60 border-b border-forest/5 text-muted uppercase text-[10px] font-black tracking-wider">
              <tr>
                <th className="py-3 px-4 w-8" />
                <th className="py-3 px-4 sm:px-6">Scheme Name &amp; Ministry</th>
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Official Gazette Source</th>
                <th className="py-3 px-4">Last Reviewed</th>
                <th className="py-3 px-4">Version</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/5">
              {filteredSchemes.map(scheme => (
                <tr key={scheme.id} className="hover:bg-cream/40 transition-colors">
                  <td className="py-4 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={selectedSchemeIds.includes(scheme.id)}
                      onChange={() => toggleSelectScheme(scheme.id)}
                      className="rounded text-forest focus:ring-forest"
                    />
                  </td>

                  <td className="py-4 px-4 sm:px-6">
                    <div className="font-extrabold text-sm text-primary-text flex items-center gap-1.5">
                      <span>{scheme.shortName}</span>
                      <span className="px-1.5 py-0.2 rounded bg-cream text-[9px] font-bold text-muted border border-forest/10">
                        Demo Dataset
                      </span>
                    </div>
                    <div className="text-[11px] text-muted truncate max-w-xs">{scheme.name}</div>
                    <div className="text-[10px] text-forest font-semibold">{scheme.ministry}</div>
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        scheme.type === 'central' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {scheme.type === 'central' ? 'Central' : 'State (AP)'}
                    </span>
                  </td>

                  <td className="py-4 px-4">
                    <a
                      href={scheme.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-forest hover:underline font-semibold flex items-center gap-1"
                    >
                      <span>{scheme.officialSourceDomain}</span>
                      <ExternalLink size={11} />
                    </a>
                  </td>

                  <td className="py-4 px-4 font-medium text-muted">
                    {scheme.lastReviewedDate}
                  </td>

                  <td className="py-4 px-4 font-mono font-bold text-primary-text">
                    {scheme.ruleVersion}
                  </td>

                  <td className="py-4 px-4">
                    <span className="font-extrabold text-teal">{scheme.verificationScore}%</span>
                  </td>

                  <td className="py-4 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        scheme.status === 'Active'
                          ? 'bg-green-100 text-green-800'
                          : scheme.status === 'Under Review'
                          ? 'bg-amber-100 text-amber-800'
                          : scheme.status === 'Draft'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {scheme.status === 'Active' ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                      <span>{scheme.status}</span>
                    </span>
                  </td>

                  {/* Actions Dropdown & Quick Buttons */}
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setRuleDrawerScheme(scheme)}
                        className="px-2.5 py-1 rounded-xl bg-forest/10 text-forest hover:bg-forest hover:text-white font-bold text-xs transition-colors inline-flex items-center gap-1"
                        title="Inspect & Test Rule Nodes"
                      >
                        <SlidersHorizontal size={12} />
                        <span>Rules</span>
                      </button>

                      <button
                        onClick={() => navigate('/admin/schemes/new', { state: { editScheme: scheme } })}
                        className="p-1.5 rounded-lg text-muted hover:text-primary-text hover:bg-cream"
                        title="Edit Scheme Details"
                      >
                        <Edit3 size={14} />
                      </button>

                      <button
                        onClick={() => handleDuplicate(scheme)}
                        className="p-1.5 rounded-lg text-muted hover:text-primary-text hover:bg-cream"
                        title="Duplicate Scheme"
                      >
                        <Copy size={14} />
                      </button>

                      <button
                        onClick={() => setDeleteModalScheme(scheme)}
                        className="p-1.5 rounded-lg text-error hover:bg-error/10"
                        title="Archive or Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ─── PART 3: VISUAL RULE BUILDER & TEST SIMULATOR DRAWER ─── */}
      <AnimatePresence>
        {ruleDrawerScheme && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRuleDrawerScheme(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: 500, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 500, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="relative w-full max-w-2xl h-full bg-white shadow-2xl border-l border-forest/10 p-6 sm:p-7 flex flex-col justify-between overflow-y-auto space-y-6"
            >
              <div className="space-y-5">
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-forest/8">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-2xl bg-teal/10 text-teal flex items-center justify-center font-black text-sm">
                      ⚖️
                    </span>
                    <div>
                      <span className="text-[10px] font-black uppercase text-muted tracking-wider block">
                        Visual Rule Builder &amp; Test Simulator
                      </span>
                      <h3 className="font-extrabold text-base text-primary-text">
                        {ruleDrawerScheme.name}
                      </h3>
                    </div>
                  </div>

                  <button
                    onClick={() => setRuleDrawerScheme(null)}
                    className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-muted hover:text-primary-text"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Scheme Metadata */}
                <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted block text-[10px] uppercase font-bold">Rule Engine Version</span>
                    <span className="font-mono font-bold text-teal">{ruleDrawerScheme.ruleVersion}</span>
                  </div>
                  <div>
                    <span className="text-muted block text-[10px] uppercase font-bold">Verification Score</span>
                    <span className="font-bold text-forest">{ruleDrawerScheme.verificationScore}% Compliance</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-muted block text-[10px] uppercase font-bold">Gazette Authority</span>
                    <span className="font-bold text-primary-text">{ruleDrawerScheme.ministry}</span>
                  </div>
                </div>

                {/* Visual Rule Matrix (Grouped Conditions) */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-primary-text uppercase tracking-wider">
                      Eligibility Logic Matrix (Grouped Conditions)
                    </h4>
                    <span className="px-2 py-0.5 rounded bg-forest/10 text-forest text-[10px] font-black">
                      MATCH: ALL of Group 1 + ANY of Group 2
                    </span>
                  </div>

                  {/* Group 1: ALL Required Conditions */}
                  <div className="p-4 rounded-2xl bg-white border-2 border-forest/20 space-y-3 text-xs shadow-xs">
                    <div className="flex items-center justify-between border-b border-forest/10 pb-2">
                      <span className="font-extrabold text-forest flex items-center gap-1.5 text-xs">
                        <Check size={14} className="text-forest" />
                        <span>Condition Group 1 (ALL Must Match)</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-green-100 text-green-800 text-[10px] font-bold">
                        Mandatory
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="p-2.5 bg-cream rounded-xl font-mono text-[11px] text-primary-text flex justify-between items-center">
                        <code>enterpriseSector IN ['Dairy', 'Food Processing', 'Allied Agriculture']</code>
                        <span className="text-[10px] font-sans font-bold text-muted">Rule 1.1</span>
                      </div>
                      <div className="p-2.5 bg-cream rounded-xl font-mono text-[11px] text-primary-text flex justify-between items-center">
                        <code>state == 'Andhra Pradesh' &amp;&amp; odopDistrict == 'East Godavari'</code>
                        <span className="text-[10px] font-sans font-bold text-muted">Rule 1.2</span>
                      </div>
                      <div className="p-2.5 bg-cream rounded-xl font-mono text-[11px] text-primary-text flex justify-between items-center">
                        <code>annualTurnover &lt;= 5000000 &amp;&amp; applicantAge &gt;= 18</code>
                        <span className="text-[10px] font-sans font-bold text-muted">Rule 1.3</span>
                      </div>
                    </div>
                  </div>

                  {/* Group 2: ANY Beneficial Conditions */}
                  <div className="p-4 rounded-2xl bg-white border-2 border-teal/20 space-y-3 text-xs shadow-xs">
                    <div className="flex items-center justify-between border-b border-teal/10 pb-2">
                      <span className="font-extrabold text-teal flex items-center gap-1.5 text-xs">
                        <Check size={14} className="text-teal" />
                        <span>Condition Group 2 (ANY May Match)</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-teal/10 text-teal text-[10px] font-bold">
                        Priority Subsidy
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="p-2.5 bg-cream rounded-xl font-mono text-[11px] text-primary-text flex justify-between items-center">
                        <code>applicantGender == 'Female' || isSHGMember == true</code>
                        <span className="text-[10px] font-sans font-bold text-muted">+10% Subsidy</span>
                      </div>
                      <div className="p-2.5 bg-cream rounded-xl font-mono text-[11px] text-primary-text flex justify-between items-center">
                        <code>hasFSSAIRegistration == true</code>
                        <span className="text-[10px] font-sans font-bold text-muted">Direct Grant</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ─── TEST THIS RULE SIMULATOR ─── */}
                <div className="p-4 rounded-2xl bg-forest/5 border border-forest/15 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <Play size={14} className="text-forest" />
                      <h4 className="text-xs font-black text-primary-text uppercase tracking-wider">
                        Live Rule Test Simulator
                      </h4>
                    </div>
                    <span className="text-[10px] font-bold text-muted">Test sample profiles</span>
                  </div>

                  {/* Test Profile Picker */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setSelectedTestUser('lakshmi')}
                      className={`p-2 rounded-xl font-bold border transition-all ${
                        selectedTestUser === 'lakshmi'
                          ? 'bg-forest text-white border-forest'
                          : 'bg-white text-primary-text border-forest/10 hover:bg-cream'
                      }`}
                    >
                      Lakshmi Devi (Dairy)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTestUser('ramesh')}
                      className={`p-2 rounded-xl font-bold border transition-all ${
                        selectedTestUser === 'ramesh'
                          ? 'bg-forest text-white border-forest'
                          : 'bg-white text-primary-text border-forest/10 hover:bg-cream'
                      }`}
                    >
                      Ramesh Naidu (Retail)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTestUser('sunita')}
                      className={`p-2 rounded-xl font-bold border transition-all ${
                        selectedTestUser === 'sunita'
                          ? 'bg-forest text-white border-forest'
                          : 'bg-white text-primary-text border-forest/10 hover:bg-cream'
                      }`}
                    >
                      Sunita (Handloom)
                    </button>
                  </div>

                  {/* Simulation Evaluation Result */}
                  <div className="p-3 bg-white rounded-xl border border-forest/10 space-y-2 text-xs">
                    {selectedTestUser === 'lakshmi' && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-forest flex items-center gap-1">
                            <CheckCircle2 size={14} />
                            <span>Likely Eligible (94% Match)</span>
                          </span>
                          <span className="text-[10px] text-muted">All primary rules satisfied</span>
                        </div>
                        <ul className="text-[11px] text-muted space-y-0.5 list-disc pl-4">
                          <li className="text-green-700">✓ Enterprise sector: Dairy Farming (East Godavari ODOP)</li>
                          <li className="text-green-700">✓ Revenue: ₹46,800/mo (within ₹50 Lakh ceiling)</li>
                          <li className="text-amber-700">⚠️ Missing Doc: Udyam Registration &amp; FSSAI Basic</li>
                        </ul>
                      </div>
                    )}

                    {selectedTestUser === 'ramesh' && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-forest flex items-center gap-1">
                            <CheckCircle2 size={14} />
                            <span>Likely Eligible (88% Match)</span>
                          </span>
                          <span className="text-[10px] text-muted">All documents verified</span>
                        </div>
                        <ul className="text-[11px] text-muted space-y-0.5 list-disc pl-4">
                          <li className="text-green-700">✓ Feed Retail in Kakinada</li>
                          <li className="text-green-700">✓ All documents in digital vault</li>
                        </ul>
                      </div>
                    )}

                    {selectedTestUser === 'sunita' && (
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-error flex items-center gap-1">
                            <AlertCircle size={14} />
                            <span>Not Currently Eligible</span>
                          </span>
                          <span className="text-[10px] text-muted">Sector mismatch for PMFME Dairy</span>
                        </div>
                        <ul className="text-[11px] text-muted space-y-0.5 list-disc pl-4">
                          <li className="text-red-700">✗ Enterprise sector: Handloom &amp; Textiles (Requires Artisan Scheme)</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-4 border-t border-forest/10 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleSendForReview(ruleDrawerScheme)}
                    className="py-2.5 bg-cream border border-forest/15 text-primary-text font-bold text-xs rounded-xl hover:bg-forest/5 transition-colors"
                  >
                    Request Review
                  </button>
                  <button
                    onClick={() => handlePublish(ruleDrawerScheme)}
                    className="py-2.5 bg-forest text-white font-bold text-xs rounded-xl hover:bg-forest-light transition-all shadow-md shadow-forest/20 flex items-center justify-center gap-1.5"
                  >
                    <Sparkles size={14} />
                    <span>Publish Version</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── SAFE DELETION / ARCHIVAL DIALOG ─── */}
      <AnimatePresence>
        {deleteModalScheme && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDeleteModalScheme(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-forest/10 space-y-5 text-xs z-10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-forest/8">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-2xl bg-error/10 text-error flex items-center justify-center font-bold">
                    <AlertTriangle size={18} />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-primary-text">Safe Scheme Archival</h3>
                    <p className="text-muted text-[11px]">Simulated soft-deletion with audit logging</p>
                  </div>
                </div>
                <button onClick={() => setDeleteModalScheme(null)} className="text-muted hover:text-primary-text">
                  <X size={16} />
                </button>
              </div>

              {/* Warning box */}
              <div className="p-3.5 bg-error/5 rounded-2xl border border-error/20 space-y-1">
                <span className="font-extrabold text-error block">Potentially Affected Beneficiaries:</span>
                <p className="text-muted text-[11px] leading-relaxed">
                  Archiving <span className="font-bold text-primary-text">"{deleteModalScheme.shortName}"</span> will remove it from the matching recommendations of approximately <span className="font-black text-error">{deleteModalScheme.affectedUsersEstimate} registered entrepreneurs</span> and disable {deleteModalScheme.rulesCount} active rule nodes.
                </p>
              </div>

              {/* Reason Field */}
              <div>
                <label className="font-bold text-primary-text block mb-1">Reason for Archival (Required)</label>
                <input
                  type="text"
                  required
                  value={deleteReason}
                  onChange={e => setDeleteReason(e.target.value)}
                  placeholder="e.g. Superseded by Ministry Gazette circular 2026-08"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 text-primary-text font-semibold focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>

              {/* Typed Confirmation */}
              <div>
                <label className="font-bold text-primary-text block mb-1">
                  Type <span className="font-mono text-error font-extrabold">{deleteModalScheme.shortName}</span> to confirm:
                </label>
                <input
                  type="text"
                  value={confirmTypedName}
                  onChange={e => setConfirmTypedName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-cream border border-forest/10 text-primary-text font-mono font-bold focus:outline-none"
                />
              </div>

              {/* Confirmation Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmCheckbox}
                  onChange={e => setConfirmCheckbox(e.target.checked)}
                  className="rounded text-error focus:ring-error"
                />
                <span className="font-bold text-primary-text">
                  I understand this scheme will be archived from live beneficiary queries.
                </span>
              </label>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteModalScheme(null)}
                  className="py-2.5 bg-cream border border-forest/15 rounded-xl font-bold text-primary-text"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={confirmTypedName !== deleteModalScheme.shortName || !confirmCheckbox}
                  onClick={handleSafeDelete}
                  className="py-2.5 bg-error text-white rounded-xl font-bold hover:bg-red-700 disabled:opacity-40 transition-colors"
                >
                  Archive Scheme
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
