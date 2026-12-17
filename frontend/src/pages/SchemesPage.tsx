import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Landmark, Search, ShieldCheck,
  ExternalLink, CheckCircle2, AlertCircle, Info,
  Sparkles, ArrowRight, UserCheck,
} from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import SchemeDetailModal from '../components/SchemeDetailModal';
import SchemeComparisonDrawer from '../components/SchemeComparisonDrawer';
import MissingDocsWidget from '../components/MissingDocsWidget';
import { detailedSchemes, type DetailedScheme } from '../data/schemesData';
import type { Language } from '../types';

import { tr } from '../utils/translations';

export default function SchemesPage() {
  const navigate = useNavigate();
  const outletCtx = useOutletContext<{ language?: Language }>();
  const lang: Language = outletCtx?.language || (localStorage.getItem('arthsaarthi_lang') as Language) || 'te';
  const modalLang: 'en' | 'te' = lang === 'en' ? 'en' : 'te';

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [govTypeFilter, setGovTypeFilter] = useState<'all' | 'central' | 'state'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [benefitTypeFilter, setBenefitTypeFilter] = useState<string>('all');
  const [eligibilityFilter, setEligibilityFilter] = useState<'all' | 'likely' | 'missing-info' | 'not-eligible'>('all');

  // Modals & Comparison State
  const [selectedScheme, setSelectedScheme] = useState<DetailedScheme | null>(null);
  const [comparedIds, setComparedIds] = useState<string[]>([]);

  // Toggle Compare Scheme
  const toggleCompare = (schemeId: string) => {
    setComparedIds(prev => {
      if (prev.includes(schemeId)) {
        return prev.filter(id => id !== schemeId);
      }
      if (prev.length >= 2) {
        // Replace oldest or keep max 2
        return [prev[1], schemeId];
      }
      return [...prev, schemeId];
    });
  };

  // Filtered schemes list
  const filteredSchemes = useMemo(() => {
    return detailedSchemes.filter(s => {
      // Gov Type
      if (govTypeFilter !== 'all' && s.type !== govTypeFilter) return false;
      // Category
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      // Benefit Type
      if (benefitTypeFilter !== 'all' && s.benefitType !== benefitTypeFilter) return false;
      // Eligibility Status
      if (eligibilityFilter !== 'all' && s.eligibilityStatus !== eligibilityFilter) return false;
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = s.name.toLowerCase().includes(q) || s.nameLocal.toLowerCase().includes(q);
        const matchMinistry = s.ministry.toLowerCase().includes(q) || s.ministryLocal.toLowerCase().includes(q);
        const matchBenefit = s.benefitSummary.toLowerCase().includes(q) || s.benefitSummaryLocal.toLowerCase().includes(q);
        const matchWhy = s.whyMatched.toLowerCase().includes(q);
        if (!matchName && !matchMinistry && !matchBenefit && !matchWhy) return false;
      }
      return true;
    });
  }, [govTypeFilter, categoryFilter, benefitTypeFilter, eligibilityFilter, searchQuery]);

  // Compared schemes objects
  const comparedSchemes = useMemo(() => {
    return detailedSchemes.filter(s => comparedIds.includes(s.id));
  }, [comparedIds]);

  const categories = ['all', 'Food Processing', 'Dairy', 'Micro-enterprise', 'Women', 'Agriculture'];
  const benefitTypes = ['all', 'Credit / Loan', 'Capital Subsidy', 'Direct Incentive'];

  const getStatusBadge = (status: DetailedScheme['eligibilityStatus']) => {
    switch (status) {
      case 'likely':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 border border-green-300 text-green-800 text-xs font-bold">
            <CheckCircle2 size={12} />
            <span>{tr(lang, 'Likely eligible', 'అర్హత ఉండే అవకాశం ఉంది', 'संभावित पात्र')}</span>
          </span>
        );
      case 'missing-info':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 border border-amber-300 text-amber-800 text-xs font-bold">
            <AlertCircle size={12} />
            <span>{tr(lang, 'Possibly eligible — info missing', 'సమాచారం అసంపూర్ణం', 'जानकारी अधूरी है')}</span>
          </span>
        );
      case 'not-eligible':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 border border-gray-300 text-gray-700 text-xs font-semibold">
            <Info size={12} />
            <span>{tr(lang, 'Not currently eligible', 'ప్రస్తుతం అర్హత లేదు', 'वर्तमान में पात्र नहीं')}</span>
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-28">
      {/* ─── PAGE HEADER ─── */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text">
                {tr(lang, 'Schemes matched to your business', 'మీ వ్యాపారానికి సరిపోలిన పథకాలు', 'आपके व्यवसाय के लिए उपयुक्त सरकारी योजनाएं')}
              </h1>
            </div>
            <p className="text-sm text-muted">
              {tr(
                lang,
                'Matches use your location, business profile and available documents.',
                'మీ లొకేషన్, వ్యాపార ప్రొఫైల్ మరియు అందుబాటులో ఉన్న పత్రాల ఆధారంగా నిబంధనలతో సరిపోల్చబడింది.',
                'आपके स्थान, व्यावसायिक प्रोफाइल और उपलब्ध दस्तावेजों के आधार पर तैयार किया गया है।'
              )}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            {/* Profile completeness badge */}
            <div className="flex items-center gap-2 px-3.5 py-2 bg-saffron/15 border border-saffron/30 rounded-2xl">
              <span className="text-xs font-semibold text-muted">{tr(lang, 'Profile:', 'ప్రొఫైల్:', 'प्रोफ़ाइल:')}</span>
              <span className="text-xs font-black text-saffron">78% {tr(lang, 'Complete', 'పూర్తి', 'पूर्ण')}</span>
            </div>

            {/* Update Profile Button */}
            <button
              onClick={() => navigate('/onboarding')}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-cream border border-forest/15 rounded-2xl text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors"
            >
              <UserCheck size={14} />
              <span>{tr(lang, 'Update Profile', 'ప్రొఫైల్ అప్‌డేట్ చేయండి', 'प्रोफ़ाइल अपडेट करें')}</span>
            </button>
          </div>
        </div>

        {/* Explainability Trust Strip */}
        <div className="mt-4 p-3 bg-teal/5 border border-teal/15 rounded-2xl flex items-center justify-between gap-3 text-xs text-primary-text">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-teal shrink-0" />
            <span className="font-semibold">
              Rule-Engine Verification: Every match cites official ministry criteria. Zero AI hallucinations.
            </span>
          </div>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-white font-bold text-[10px] text-teal border border-teal/20">
            Deterministic Evaluation
          </span>
        </div>
      </div>

      {/* ─── FILTERS & SEARCH CONTROL PANEL ─── */}
      <div className="bg-white rounded-3xl p-5 border border-forest/8 shadow-sm space-y-4">
        {/* Row 1: Search & Gov Type Tabs */}
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search bar */}
          <div className="relative flex-1 w-full">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search scheme name, ministry, or subsidy..."
              className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-cream border border-forest/10 text-xs sm:text-sm font-medium text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary-text text-xs"
              >
                Clear
              </button>
            )}
          </div>

          {/* Central / State Pills */}
          <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
            {(['all', 'central', 'state'] as const).map(t => (
              <button
                key={t}
                onClick={() => setGovTypeFilter(t)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  govTypeFilter === t
                    ? 'bg-forest text-white shadow-sm'
                    : 'bg-cream text-muted hover:text-primary-text'
                }`}
              >
                {t === 'all' ? 'All Governments' : t === 'central' ? 'Central Schemes (కేంద్ర)' : 'State Schemes (AP రాష్ట్రం)'}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: Secondary Dropdowns (Category, Benefit Type, Eligibility Status) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-forest/5 text-xs">
          {/* Business Category */}
          <div>
            <label className="text-[11px] font-bold text-muted block mb-1">Business Category</label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-semibold text-primary-text focus:outline-none"
            >
              {categories.map(c => (
                <option key={c} value={c}>
                  {c === 'all' ? 'All Business Categories' : c}
                </option>
              ))}
            </select>
          </div>

          {/* Benefit Type */}
          <div>
            <label className="text-[11px] font-bold text-muted block mb-1">Benefit Type</label>
            <select
              value={benefitTypeFilter}
              onChange={e => setBenefitTypeFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-semibold text-primary-text focus:outline-none"
            >
              {benefitTypes.map(b => (
                <option key={b} value={b}>
                  {b === 'all' ? 'All Benefit Types' : b}
                </option>
              ))}
            </select>
          </div>

          {/* Eligibility Status */}
          <div>
            <label className="text-[11px] font-bold text-muted block mb-1">Eligibility Status</label>
            <select
              value={eligibilityFilter}
              onChange={e => setEligibilityFilter(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-semibold text-primary-text focus:outline-none"
            >
              <option value="all">All Eligibility Statuses</option>
              <option value="likely">Likely eligible</option>
              <option value="missing-info">Possibly eligible — information missing</option>
              <option value="not-eligible">Not currently eligible</option>
            </select>
          </div>
        </div>

        {/* Filter Summary info */}
        <div className="flex items-center justify-between text-xs text-muted pt-1">
          <span>Showing {filteredSchemes.length} schemes matching your criteria</span>
          {(govTypeFilter !== 'all' || categoryFilter !== 'all' || benefitTypeFilter !== 'all' || eligibilityFilter !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setGovTypeFilter('all');
                setCategoryFilter('all');
                setBenefitTypeFilter('all');
                setEligibilityFilter('all');
                setSearchQuery('');
              }}
              className="text-forest font-bold hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* ─── MAIN CONTENT GRID: SCHEME CARDS + MISSING DOCS WIDGET ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left 2 cols: Scheme Cards List */}
        <div className="lg:col-span-2 space-y-4">
          {filteredSchemes.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center text-muted border border-forest/8">
              <Landmark size={40} className="mx-auto mb-3 opacity-30" />
              <h3 className="font-bold text-primary-text">No schemes found</h3>
              <p className="text-xs mt-1">Try resetting your filters or search keywords.</p>
            </div>
          ) : (
            filteredSchemes.map((scheme, idx) => (
              <motion.div
                key={scheme.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm hover:shadow-md transition-all space-y-4 relative"
              >
                {/* Card Top: Labels & Status & Compare checkbox */}
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        scheme.type === 'central'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {scheme.type === 'central' ? 'Central' : 'State (AP)'}
                    </span>

                    {getStatusBadge(scheme.eligibilityStatus)}

                    <span className="px-2 py-0.5 rounded bg-cream text-[10px] font-semibold text-muted">
                      Demo dataset
                    </span>
                  </div>

                  {/* Compare checkbox */}
                  <label className="flex items-center gap-1.5 text-xs font-bold text-primary-text cursor-pointer select-none bg-cream px-2.5 py-1 rounded-xl border border-forest/10 hover:bg-forest/5">
                    <input
                      type="checkbox"
                      checked={comparedIds.includes(scheme.id)}
                      onChange={() => toggleCompare(scheme.id)}
                      className="rounded text-forest focus:ring-forest w-3.5 h-3.5"
                    />
                    <span>Compare</span>
                  </label>
                </div>

                {/* Scheme Title & Ministry */}
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-primary-text leading-snug">
                    {lang === 'te' ? scheme.nameLocal : scheme.name}
                  </h3>
                  <p className="text-xs text-muted font-medium mt-0.5">
                    {lang === 'te' ? scheme.ministryLocal : scheme.ministry}
                  </p>
                </div>

                {/* Benefit Summary */}
                <div className="p-3 bg-cream/70 rounded-2xl border border-forest/8 space-y-1">
                  <span className="text-[10px] font-extrabold uppercase text-forest tracking-wider block">
                    Benefit Summary:
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-primary-text">
                    {lang === 'te' ? scheme.benefitSummaryLocal : scheme.benefitSummary}
                  </p>
                </div>

                {/* Why It Matched (Explainable Rule) */}
                <div className="p-3 bg-teal/5 rounded-2xl border border-teal/15 space-y-1">
                  <div className="flex items-center gap-1.5 text-teal font-extrabold text-xs">
                    <ShieldCheck size={14} />
                    <span>Why it matched your profile:</span>
                  </div>
                  <p className="text-xs text-muted font-medium">
                    {lang === 'te' ? scheme.whyMatchedLocal : scheme.whyMatched}
                  </p>
                </div>

                {/* Bottom Row: Documents Readiness, Official Portal, and Details CTA */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-forest/5 text-xs">
                  <div className="flex items-center gap-3 text-muted">
                    <span className="font-semibold">
                      Docs: <strong className="text-primary-text">{scheme.docsReadyCount}/{scheme.docsTotalCount} ready</strong>
                    </span>
                    <span>•</span>
                    <a
                      href={scheme.officialSourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-forest hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>{scheme.officialSourceDomain}</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSelectedScheme(scheme)}
                    className="px-4 py-2.5 bg-forest text-white rounded-xl font-bold shadow-sm hover:bg-forest-light transition-colors flex items-center gap-1.5"
                  >
                    <span>View Details</span>
                    <ArrowRight size={13} />
                  </motion.button>
                </div>
              </motion.div>
            ))
          )}

          {/* Statutory Rule Note */}
          <div className="p-4 bg-cream rounded-2xl border border-forest/10 text-xs text-muted flex items-start gap-2">
            <Info size={16} className="text-forest shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              “Eligibility is evaluated by defined rules. Final approval belongs to the responsible institution.”
            </p>
          </div>
        </div>

        {/* Right 1 col: Missing Documents Widget & Quick Tips */}
        <div className="space-y-5 sticky top-20">
          <MissingDocsWidget language={modalLang} />

          {/* Tips Card */}
          <div className="bg-gradient-to-br from-forest/10 via-teal/5 to-cream rounded-3xl p-5 border border-forest/10 space-y-2.5 text-xs">
            <div className="flex items-center gap-1.5 text-forest font-bold">
              <Sparkles size={14} />
              <span>How Scheme Matching Works</span>
            </div>
            <p className="text-muted leading-relaxed">
              Our rule matrix checks your district ODOP classification, micro-business revenue vintage, and uploaded identity documents against published gazette rules.
            </p>
            <div className="pt-1">
              <span className="font-bold text-primary-text block mb-1">Guaranteed Transparency:</span>
              <ul className="space-y-1 text-[11px] text-muted">
                <li>✓ No automated black-box decisions</li>
                <li>✓ Exact criteria checklists shown for each scheme</li>
                <li>✓ Direct official government portal sources provided</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ─── MODALS & DRAWERS ─── */}
      <SchemeDetailModal
        scheme={selectedScheme}
        onClose={() => setSelectedScheme(null)}
        language={modalLang}
      />

      <SchemeComparisonDrawer
        schemes={comparedSchemes}
        onRemove={id => toggleCompare(id)}
        onClear={() => setComparedIds([])}
        onSelectDetail={s => setSelectedScheme(s)}
        language={modalLang}
      />
    </div>
  );
}
