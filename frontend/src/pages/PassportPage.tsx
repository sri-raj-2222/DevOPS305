import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award, FileText, CheckCircle2,
  AlertCircle, Download, Printer, Share2, ArrowLeft,
  QrCode, MapPin, Building2, Users,
  Sparkles, Info,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  mockFinancials, mockDocuments,
  monthlyRevenueData,
} from '../data/mockData';
import type { Language } from '../types';

import { tr } from '../utils/translations';

const formatCurrency = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

interface SimulationRecord {
  loanAmount: number;
  interestRate: number;
  tenure: number;
  expectedRevenueChange: number;
  stressScenarioPercent: number;
  approximateEmi: number;
  totalRepayment: number;
  totalInterest: number;
  remainingEstimatedMonthlyCash: number;
  stressedRemainingCash: number;
  emiProfitRatio: number;
  resultStatus: 'Comfortable' | 'Caution' | 'High Risk';
  savedAt: string;
}

export default function PassportPage() {
  const navigate = useNavigate();
  const outletCtx = useOutletContext<{ language?: Language }>();
  const lang: Language = outletCtx?.language || (localStorage.getItem('arthsaarthi_lang') as Language) || 'te';

  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [pdfTooltip, setPdfTooltip] = useState(false);

  // Read active simulation from localStorage (or fallback default)
  const activeSimulation: SimulationRecord = (() => {
    try {
      const stored = localStorage.getItem('arthsaarthi_active_simulation');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // fallback
    }
    return {
      loanAmount: 100000,
      interestRate: 12,
      tenure: 24,
      expectedRevenueChange: 8000,
      stressScenarioPercent: 0,
      approximateEmi: 4707,
      totalRepayment: 112976,
      totalInterest: 12976,
      remainingEstimatedMonthlyCash: 15443,
      stressedRemainingCash: 15443,
      emiProfitRatio: 27,
      resultStatus: 'Comfortable',
      savedAt: new Date().toISOString(),
    };
  })();

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    setPdfTooltip(true);
    setTimeout(() => {
      setPdfTooltip(false);
      window.print();
    }, 1200);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* ─── ACTION TOOLBAR (HIDDEN IN PRINT) ─── */}
      <div className="print:hidden bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-cream border border-forest/10 text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors"
        >
          <ArrowLeft size={15} />
          <span>{tr(lang, 'Return to Dashboard', 'డ్యాష్‌బోర్డ్‌కి తిరిగి వెళ్లండి', 'डैशबोर्ड पर वापस जाएं')}</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Share Button */}
          <button
            onClick={() => setShareModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-cream border border-forest/10 text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors"
          >
            <Share2 size={14} />
            <span>{tr(lang, 'Share', 'భాగస్వామ్యం చేయండి', 'साझा करें')}</span>
          </button>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-cream border border-forest/10 text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors"
          >
            <Printer size={14} />
            <span>{tr(lang, 'Print Report', 'ప్రింట్ చేయండి', 'प्रिंट करें')}</span>
          </button>

          {/* Download PDF Button with Tooltip */}
          <div className="relative">
            <button
              onClick={handleDownloadPdf}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-forest text-white text-xs font-bold shadow-md shadow-forest/20 hover:bg-forest-light transition-all"
            >
              <Download size={14} />
              <span>{tr(lang, 'Download PDF', 'PDF డౌన్‌లోడ్ చేయండి', 'PDF डाउनलोड करें')}</span>
            </button>

            {/* Tooltip Notification */}
            <AnimatePresence>
              {pdfTooltip && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="absolute right-0 top-12 w-56 p-2.5 bg-forest-dark text-white rounded-xl shadow-xl text-[11px] z-50 text-center font-semibold"
                >
                  Tip: Choose <strong>"Save as PDF"</strong> as destination in the print dialog.
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          PRESENTATION-GRADE BUSINESS HEALTH PASSPORT CARD
          (Target for Presentation Slide & High Quality Printing)
          ══════════════════════════════════════════════════════ */}
      <div className="bg-white rounded-3xl border-2 border-forest/15 shadow-xl overflow-hidden print:border-0 print:shadow-none print:m-0 print:p-0">
        {/* ─── PASSPORT HEADER WITH WATERMARK ─── */}
        <div className="bg-gradient-to-r from-forest via-forest-light to-teal p-6 sm:p-8 text-white relative overflow-hidden">
          {/* Watermark Pattern */}
          <div className="absolute right-0 top-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />

          {/* Top Banner Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/15 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center font-black text-xl text-white shadow-inner">
                V
              </div>
              <div>
                <span className="text-white/70 text-[10px] font-extrabold uppercase tracking-widest block">
                  Official Verification Document
                </span>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                  ArthSaarthi Business Health Passport
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="px-3 py-1 bg-saffron/20 border border-saffron/40 text-saffron-light rounded-full text-[11px] font-extrabold tracking-wide">
                Prototype — User-generated business record
              </span>
            </div>
          </div>

          {/* Profile & Metadata Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 relative z-10 text-xs">
            {/* Column 1: Entrepreneur Profile */}
            <div className="space-y-1">
              <span className="text-white/60 font-bold uppercase text-[10px] tracking-wider block">
                Entrepreneur Details
              </span>
              <h2 className="text-lg font-black text-white">Lakshmi Devi</h2>
              <p className="text-white/80 font-semibold flex items-center gap-1">
                <Building2 size={13} className="text-saffron" /> Lakshmi Dairy Farm
              </p>
              <p className="text-white/70 flex items-center gap-1">
                <MapPin size={13} /> Rajahmundry, East Godavari, AP
              </p>
            </div>

            {/* Column 2: Business Vintage & Structure */}
            <div className="space-y-1">
              <span className="text-white/60 font-bold uppercase text-[10px] tracking-wider block">
                Enterprise Classification
              </span>
              <p className="text-sm font-bold text-white">Allied Micro-Enterprise (Dairy)</p>
              <p className="text-white/70">Operating Vintage: <strong>3+ Years</strong></p>
              <p className="text-white/70 flex items-center gap-1">
                <Users size={13} /> Workforce: <strong>2 Workers (incl. proprietor)</strong>
              </p>
            </div>

            {/* Column 3: Report Validity & QR Verification */}
            <div className="flex sm:flex-col sm:items-end justify-between sm:justify-center gap-3">
              <div className="sm:text-right space-y-0.5">
                <span className="text-white/60 font-bold uppercase text-[10px] tracking-wider block">
                  Reporting Period
                </span>
                <p className="font-bold text-white">Mar 2026 – Aug 2026 (6 Mos)</p>
                <p className="text-white/60 text-[10px]">Generated: August 30, 2026</p>
              </div>

              {/* QR Verification Placeholder */}
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/20">
                <QrCode size={26} className="text-white" />
                <div className="text-[9px] text-white/80 leading-tight">
                  <span className="font-bold block text-white">#VM-2026-AP-0883</span>
                  <span>Digital Audit Hash</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── PASSPORT BODY ─── */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Section 1: Key Verified Financial Indicators (KPIs) */}
          <div className="space-y-3">
            <h3 className="text-xs font-black text-muted uppercase tracking-wider">
              1. Verified Financial Health Summary
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-4 rounded-2xl bg-forest/5 border border-forest/10">
                <span className="text-muted text-[11px] font-bold block">Monthly Revenue</span>
                <p className="text-xl sm:text-2xl font-black text-forest mt-0.5">{formatCurrency(mockFinancials.monthlyRevenue)}</p>
                <span className="text-[10px] text-green-700 font-semibold">+8.4% monthly trend</span>
              </div>

              <div className="p-4 rounded-2xl bg-red-50/60 border border-red-200">
                <span className="text-muted text-[11px] font-bold block">Monthly Expenses</span>
                <p className="text-xl sm:text-2xl font-black text-red-600 mt-0.5">{formatCurrency(mockFinancials.monthlyExpenses)}</p>
                <span className="text-[10px] text-muted font-medium">Feed, labour & power</span>
              </div>

              <div className="p-4 rounded-2xl bg-teal/5 border border-teal/15">
                <span className="text-muted text-[11px] font-bold block">Estimated Profit</span>
                <p className="text-xl sm:text-2xl font-black text-teal mt-0.5">{formatCurrency(mockFinancials.estimatedProfit)}</p>
                <span className="text-[10px] text-teal font-semibold">Net monthly surplus</span>
              </div>

              <div className="p-4 rounded-2xl bg-saffron/10 border border-saffron/20">
                <span className="text-muted text-[11px] font-bold block">Record Consistency</span>
                <p className="text-xl sm:text-2xl font-black text-saffron-dark mt-0.5">{mockFinancials.recordConsistency}%</p>
                <span className="text-[10px] text-saffron-dark font-semibold">High Digital Discipline</span>
              </div>
            </div>
          </div>

          {/* Section 2: Six-Month Cashflow Trend & Credit Score Factors */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Six Month Chart */}
            <div className="lg:col-span-7 p-5 rounded-3xl bg-cream/50 border border-forest/10 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-xs text-primary-text uppercase tracking-wider">
                    2. Six-Month Cash-Flow Trajectory
                  </h4>
                  <p className="text-[11px] text-muted">Steady growth in verified khata ledgers</p>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <span className="text-forest">● Revenue</span>
                  <span className="text-red-500">● Expenses</span>
                </div>
              </div>

              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyRevenueData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="passRevGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#166534" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#166534" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#647067' }} />
                    <YAxis tick={{ fontSize: 10, fill: '#647067' }} tickFormatter={v => `₹${v/1000}k`} />
                    <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
                    <Area type="monotone" dataKey="revenue" stroke="#166534" strokeWidth={2} fill="url(#passRevGrad)" name="Revenue" />
                    <Area type="monotone" dataKey="expenses" stroke="#DC2626" strokeWidth={1.5} fill="none" name="Expenses" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Score Factors & Liability Summary */}
            <div className="lg:col-span-5 p-5 rounded-3xl bg-cream/50 border border-forest/10 space-y-3 text-xs">
              <h4 className="font-extrabold text-xs text-primary-text uppercase tracking-wider">
                3. Credit Readiness & Liabilities
              </h4>

              <div className="space-y-2">
                <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-forest/5">
                  <span className="text-muted font-medium">Existing Active Liabilities:</span>
                  <span className="font-bold text-primary-text">₹2,000 / month EMI</span>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-forest/5">
                  <span className="text-muted font-medium">Repayment Track Record:</span>
                  <span className="font-bold text-green-700">90 / 100 (0 Defaults)</span>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-forest/5">
                  <span className="text-muted font-medium">Emergency Savings Buffer:</span>
                  <span className="font-bold text-teal">₹52,400 (3.0x OpEx)</span>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-forest/5">
                  <span className="text-muted font-medium">Health Rating:</span>
                  <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-extrabold text-[10px]">
                    Silver Tier (Good)
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Document Readiness & Scheme Readiness */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Document Readiness */}
            <div className="p-5 rounded-3xl bg-cream/50 border border-forest/10 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs text-primary-text uppercase tracking-wider flex items-center gap-1.5">
                  <FileText size={14} className="text-teal" />
                  <span>4. Document Vault Readiness</span>
                </h4>
                <span className="font-extrabold text-teal">3 of 5 Verified</span>
              </div>

              <div className="space-y-1.5">
                {mockDocuments.map(doc => (
                  <div
                    key={doc.id}
                    className={`p-2 rounded-xl border flex items-center justify-between ${
                      doc.status === 'available'
                        ? 'bg-green-50/70 border-green-200 text-green-900'
                        : 'bg-amber-50/70 border-amber-200 text-amber-900'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {doc.status === 'available' ? (
                        <CheckCircle2 size={13} className="text-green-600 shrink-0" />
                      ) : (
                        <AlertCircle size={13} className="text-amber-600 shrink-0" />
                      )}
                      <span className="font-semibold">{doc.name}</span>
                    </div>
                    <span className="text-[10px] font-extrabold uppercase">
                      {doc.status === 'available' ? 'Verified' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Scheme Eligibility Readiness */}
            <div className="p-5 rounded-3xl bg-cream/50 border border-forest/10 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs text-primary-text uppercase tracking-wider flex items-center gap-1.5">
                  <Award size={14} className="text-saffron" />
                  <span>5. Matched Government Schemes</span>
                </h4>
                <span className="font-extrabold text-saffron-dark">3 High Matches</span>
              </div>

              <div className="space-y-1.5">
                {[
                  { name: 'PM MUDRA Yojana (Shishu / Kishore)', match: '96%', type: 'Central' },
                  { name: 'AP YSR Cheyutha Dairy Incentive', match: '98%', type: 'State (AP)' },
                  { name: 'PMFME Food Processing Subsidy (35%)', match: '92%', type: 'Central' },
                ].map(sch => (
                  <div key={sch.name} className="p-2 bg-white rounded-xl border border-forest/5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-primary-text block">{sch.name}</span>
                      <span className="text-[10px] text-muted">{sch.type}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 font-extrabold text-[10px]">
                      {sch.match}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 4: Included Loan-Simulation Result */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-forest/10 via-teal/5 to-cream border border-forest/15 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-forest" />
                <h4 className="font-black text-sm text-primary-text">
                  6. Included Loan Repayment Simulation
                </h4>
              </div>
              <span
                className={`px-3 py-1 rounded-full font-black text-xs uppercase tracking-wider ${
                  activeSimulation.resultStatus === 'Comfortable'
                    ? 'bg-green-100 text-green-800'
                    : activeSimulation.resultStatus === 'Caution'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-red-100 text-red-800'
                }`}
              >
                Simulation Result: {activeSimulation.resultStatus}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="bg-white p-3 rounded-2xl border border-forest/8">
                <span className="text-muted text-[10px] font-bold block">Simulated Loan</span>
                <p className="font-extrabold text-sm text-primary-text mt-0.5">{formatCurrency(activeSimulation.loanAmount)}</p>
                <span className="text-[10px] text-muted">@{activeSimulation.interestRate}% for {activeSimulation.tenure} mo</span>
              </div>

              <div className="bg-white p-3 rounded-2xl border border-forest/8">
                <span className="text-muted text-[10px] font-bold block">Approximate EMI</span>
                <p className="font-extrabold text-sm text-forest mt-0.5">{formatCurrency(activeSimulation.approximateEmi)} / mo</p>
                <span className="text-[10px] text-muted">{activeSimulation.emiProfitRatio}% of base profit</span>
              </div>

              <div className="bg-white p-3 rounded-2xl border border-forest/8">
                <span className="text-muted text-[10px] font-bold block">Remaining Cash Surplus</span>
                <p className="font-extrabold text-sm text-teal mt-0.5">{formatCurrency(activeSimulation.remainingEstimatedMonthlyCash)}</p>
                <span className="text-[10px] text-teal font-semibold">Healthy post-EMI buffer</span>
              </div>

              <div className="bg-white p-3 rounded-2xl border border-forest/8">
                <span className="text-muted text-[10px] font-bold block">Total Repayment</span>
                <p className="font-extrabold text-sm text-primary-text mt-0.5">{formatCurrency(activeSimulation.totalRepayment)}</p>
                <span className="text-[10px] text-muted">Incl. {formatCurrency(activeSimulation.totalInterest)} int</span>
              </div>
            </div>
          </div>

          {/* Section 5: Recommended Next Actions */}
          <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 space-y-2 text-xs">
            <h4 className="font-black text-xs text-primary-text uppercase tracking-wider">
              7. Strategic Growth Priorities
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="p-2.5 bg-white rounded-xl border border-forest/5">
                <strong className="text-forest block mb-0.5">1. Complete Udyam Registration</strong>
                <span className="text-[11px] text-muted">Unlocks PMFME 35% capital subsidy and boosts score +15 pts.</span>
              </div>
              <div className="p-2.5 bg-white rounded-xl border border-forest/5">
                <strong className="text-teal block mb-0.5">2. Apply for MUDRA Shishu Loan</strong>
                <span className="text-[11px] text-muted">0% collateral micro-credit up to ₹50,000 for cow purchase.</span>
              </div>
              <div className="p-2.5 bg-white rounded-xl border border-forest/5">
                <strong className="text-saffron block mb-0.5">3. Maintain 85%+ Khata Discipline</strong>
                <span className="text-[11px] text-muted">Daily digital recording ensures institutional bank-readiness.</span>
              </div>
            </div>
          </div>

          {/* Statutory Legal Disclaimer Notice */}
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl text-[11px] text-muted space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-gray-800">
              <Info size={14} className="text-gray-600 shrink-0" />
              <span>Statutory Transparency Disclaimer:</span>
            </div>
            <p className="leading-relaxed">
              “This is not an audited financial statement, official credit score or bank-issued document. This Business Health Passport is a self-generated planning and evidence dossier compiled from daily user khata entries and verified digital identity documents for developmental assessment.”
            </p>
          </div>
        </div>
      </div>

      {/* ─── SHARE MODAL ─── */}
      <AnimatePresence>
        {shareModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShareModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-forest/10 space-y-4 text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-forest/10 text-forest flex items-center justify-center mx-auto">
                <Share2 size={24} />
              </div>
              <h3 className="font-extrabold text-base text-primary-text">Share Business Passport</h3>
              <p className="text-xs text-muted">
                Share Lakshmi's verified digital health record with bank loan officers or cooperative advisors.
              </p>

              <div className="flex items-center gap-2 p-2 bg-cream rounded-2xl border border-forest/10">
                <input
                  type="text"
                  readOnly
                  value={window.location.href}
                  className="flex-1 bg-transparent text-xs text-muted px-2 focus:outline-none truncate"
                />
                <button
                  onClick={handleCopyShareLink}
                  className="px-3 py-1.5 bg-forest text-white rounded-xl text-xs font-bold shrink-0 hover:bg-forest-light transition-colors"
                >
                  {copiedLink ? 'Copied!' : 'Copy'}
                </button>
              </div>

              <button
                onClick={() => setShareModalOpen(false)}
                className="w-full py-2.5 bg-cream text-muted font-bold text-xs rounded-xl hover:text-primary-text"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
