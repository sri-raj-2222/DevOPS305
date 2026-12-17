import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IndianRupee, Percent, Calendar, TrendingUp, AlertTriangle,
  CheckCircle2, ShieldCheck, BookmarkCheck,
  RotateCcw, Info, Calculator,
  ShieldAlert,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Legend,
} from 'recharts';
import { useNavigate, useOutletContext } from 'react-router-dom';
import type { Language } from '../types';
import { tr } from '../utils/translations';

const formatCurrency = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export default function SimulatorPage() {
  const navigate = useNavigate();
  const outletCtx = useOutletContext<{ language?: Language }>();
  const lang: Language = outletCtx?.language || (localStorage.getItem('arthsaarthi_lang') as Language) || 'te';

  // Simulator Inputs
  const [loanAmount, setLoanAmount] = useState<number>(100000);
  const [interestRate, setInterestRate] = useState<number>(12);
  const [tenure, setTenure] = useState<number>(24);
  const [revenueChange, setRevenueChange] = useState<number>(8000);
  const [stressPercent, setStressPercent] = useState<number>(0);

  // Saved notification state
  const [savedBanner, setSavedBanner] = useState(false);

  // Baseline business parameters from Lakshmi's verified khata records
  const baseRevenue = 46800;
  const baseExpenses = 29450;
  const baseProfit = 17350;
  const existingEmi = 2000;

  // Deterministic EMI & Cashflow calculations
  const {
    emi,
    totalPayable,
    totalInterest,
    emiProfitRatio,
    remainingCash,
    stressedRemainingCash,
    riskStatus,
    schedule,
    comparisonData,
  } = useMemo(() => {
    // Standard EMI formula: P * r * (1+r)^n / ((1+r)^n - 1)
    const r = interestRate / 12 / 100;
    const n = tenure;
    const calculatedEmi = r === 0 ? loanAmount / n : (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const calculatedTotal = calculatedEmi * n;
    const calculatedInterest = calculatedTotal - loanAmount;

    // Normal projection
    const projRev = baseRevenue + revenueChange;
    // Estimated additional maintenance for expansion (~35% of added revenue)
    const addedExpenses = revenueChange > 0 ? revenueChange * 0.35 : 0;
    const projExp = baseExpenses + addedExpenses;
    const projProf = projRev - projExp;
    const remCash = projProf - existingEmi - calculatedEmi;

    // Stressed projection (revenue falls by stressPercent)
    const strRev = projRev * (1 - stressPercent / 100);
    const strProf = strRev - projExp;
    const strRemCash = strProf - existingEmi - calculatedEmi;

    // EMI to Base Profit ratio
    const ratio = Math.round((calculatedEmi / baseProfit) * 100);

    // Risk Status Logic:
    // Comfortable: EMI <= 28% of profit AND stressed cash >= 4000
    // Caution: EMI 29-45% OR stressed cash between 1000 and 4000
    // High Risk: EMI > 45% OR stressed cash < 1000
    let risk: 'Comfortable' | 'Caution' | 'High Risk' = 'Comfortable';
    if (ratio > 45 || strRemCash < 1000) {
      risk = 'High Risk';
    } else if (ratio > 28 || strRemCash < 4500 || stressPercent >= 25) {
      risk = 'Caution';
    } else {
      risk = 'Comfortable';
    }

    // Repayment schedule data
    const sched = [];
    let balance = loanAmount;
    for (let i = 1; i <= n; i++) {
      const interestPayment = balance * r;
      const principalPayment = calculatedEmi - interestPayment;
      balance = Math.max(0, balance - principalPayment);
      if (i % 3 === 0 || i === 1 || i === n) {
        sched.push({
          month: `M${i}`,
          remainingBalance: Math.round(balance),
          principalPaid: Math.round(loanAmount - balance),
        });
      }
    }

    // Before vs After Comparison data
    const compData = [
      {
        name: 'Current Ledger',
        nameLocal: 'ప్రస్తుతం',
        nameHi: 'वर्तमान',
        Revenue: baseRevenue,
        Expenses: baseExpenses + existingEmi,
        Profit: baseProfit - existingEmi,
      },
      {
        name: 'Simulated Future',
        nameLocal: 'సిమ్యులేషన్ తర్వాత',
        nameHi: 'सिमुलेशन के बाद',
        Revenue: Math.round(projRev),
        Expenses: Math.round(projExp + existingEmi + calculatedEmi),
        Profit: Math.max(0, Math.round(remCash)),
      },
      {
        name: 'Under Stress (-' + stressPercent + '%)',
        nameLocal: 'ఒత్తిడిలో (-' + stressPercent + '%)',
        nameHi: 'तनाव में (-' + stressPercent + '%)',
        Revenue: Math.round(strRev),
        Expenses: Math.round(projExp + existingEmi + calculatedEmi),
        Profit: Math.round(strRemCash),
      },
    ];

    return {
      emi: Math.round(calculatedEmi),
      totalPayable: Math.round(calculatedTotal),
      totalInterest: Math.round(calculatedInterest),
      emiProfitRatio: ratio,
      projectedRevenue: Math.round(projRev),
      projectedProfit: Math.round(projProf),
      stressedRevenue: Math.round(strRev),
      stressedProfit: Math.round(strProf),
      remainingCash: Math.round(remCash),
      stressedRemainingCash: Math.round(strRemCash),
      riskStatus: risk,
      schedule: sched,
      comparisonData: compData,
    };
  }, [loanAmount, interestRate, tenure, revenueChange, stressPercent]);

  // Handle Include simulation in Passport
  const handleIncludeInPassport = () => {
    const simulationRecord = {
      loanAmount,
      interestRate,
      tenure,
      expectedRevenueChange: revenueChange,
      stressScenarioPercent: stressPercent,
      approximateEmi: emi,
      totalRepayment: totalPayable,
      totalInterest: totalInterest,
      remainingEstimatedMonthlyCash: remainingCash,
      stressedRemainingCash: stressedRemainingCash,
      emiProfitRatio,
      resultStatus: riskStatus,
      savedAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem('arthsaarthi_active_simulation', JSON.stringify(simulationRecord));
      setSavedBanner(true);
      setTimeout(() => setSavedBanner(false), 4500);
    } catch (err) {
      console.error('Failed to save simulation to passport', err);
    }
  };

  const handleReset = () => {
    setLoanAmount(100000);
    setInterestRate(12);
    setTenure(24);
    setRevenueChange(8000);
    setStressPercent(0);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* ─── SUCCESS TOAST BANNER ─── */}
      <AnimatePresence>
        {savedBanner && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-4 bg-green-600 text-white rounded-2xl shadow-xl flex items-center justify-between gap-3 text-sm font-bold"
          >
            <div className="flex items-center gap-2.5">
              <BookmarkCheck size={20} className="shrink-0" />
              <span>
                {tr(
                  lang,
                  'Simulation successfully included in your Business Health Passport!',
                  'ఈ సిమ్యులేషన్ విజయవంతంగా మీ బిజినెస్ హెల్త్ పాస్‌పోర్ట్‌లో చేర్చబడింది!',
                  'यह सिमुलेशन सफलतापूर्वक आपके बिजनेस हेल्थ पासपोर्ट में जोड़ दिया गया है!'
                )}
              </span>
            </div>
            <button
              onClick={() => navigate('/passport')}
              className="px-3 py-1.5 bg-white text-forest rounded-xl text-xs font-extrabold hover:bg-cream transition-colors shrink-0"
            >
              {tr(lang, 'View Passport →', 'పాస్‌పోర్ట్ చూడండి →', 'पासपोर्ट देखें →')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── PAGE HEADER ─── */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-xl bg-forest/10 text-forest flex items-center justify-center font-black">
                <Calculator size={18} />
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text">
                {tr(lang, 'What-If Business Loan Simulator', 'వ్యాపార లోన్ సిమ్యులేటర్', 'व्हाट-इफ बिजनेस लोन सिम्युलेटर')}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-teal/10 text-teal text-[10px] font-bold border border-teal/20">
                Deterministic
              </span>
            </div>
            <p className="text-sm text-muted">
              {tr(
                lang,
                'Stress-test borrowing capacity, simulate revenue shifts, and evaluate safety buffers before applying.',
                'మీ నిజమైన ఖాతా డేటా ఆధారంగా లోన్ EMI, లాభదాయకత మరియు నష్టపరిహార ఒత్తిడిని పరీక్షించండి.',
                'आवेदन करने से पहले ऋण क्षमता, मासिक ईएमआई और सुरक्षा बफ़र का परीक्षण करें।'
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cream border border-forest/10 text-xs font-bold text-muted hover:text-primary-text transition-colors"
            >
              <RotateCcw size={13} />
              <span>{tr(lang, 'Reset Defaults', 'రీసెట్ చేయండి', 'रीसेट करें')}</span>
            </button>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleIncludeInPassport}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-forest text-white rounded-2xl text-xs font-bold shadow-md shadow-forest/20 hover:bg-forest-light transition-all"
            >
              <BookmarkCheck size={14} />
              <span>{tr(lang, 'Include in Passport', 'పాస్‌పోర్ట్‌లో చేర్చండి', 'पासपोर्ट में शामिल करें')}</span>
            </motion.button>
          </div>
        </div>

        {/* Baseline Verification Strip */}
        <div className="mt-4 p-3 bg-cream/70 rounded-2xl border border-forest/8 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-primary-text">
            <ShieldCheck size={16} className="text-forest shrink-0" />
            <span className="font-bold">Lakshmi's Verified Baseline:</span>
            <span className="text-muted">Monthly Revenue: <strong>₹46,800</strong></span>
            <span>•</span>
            <span className="text-muted">Expenses: <strong>₹29,450</strong></span>
            <span>•</span>
            <span className="text-muted">Net Profit: <strong className="text-forest">₹17,350</strong></span>
            <span>•</span>
            <span className="text-muted">Existing EMI: <strong>₹2,000</strong></span>
          </div>

          <span className="text-[11px] font-bold text-teal bg-white px-2 py-0.5 rounded-lg border border-teal/20">
            6-Month Khata Record
          </span>
        </div>
      </div>

      {/* ─── MAIN 2-COLUMN SIMULATOR GRID ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ─── LEFT COLUMN (5 cols): Interactive Controls & Sliders ─── */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-5">
            <h3 className="font-extrabold text-sm text-primary-text uppercase tracking-wider flex items-center justify-between">
              <span>Simulation Inputs</span>
              <span className="text-xs font-bold text-forest">Interactive</span>
            </h3>

            {/* Input 1: Loan Amount */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-primary-text flex items-center gap-1.5">
                  <IndianRupee size={14} className="text-forest" />
                  <span>Loan Amount</span>
                </label>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-black text-forest">{formatCurrency(loanAmount)}</span>
                </div>
              </div>
              <input
                type="range"
                min={10000}
                max={500000}
                step={5000}
                value={loanAmount}
                onChange={e => setLoanAmount(Number(e.target.value))}
                className="w-full accent-forest cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-semibold text-muted">
                <span>₹10,000 (Micro)</span>
                <span>₹1,00,000 (Default)</span>
                <span>₹5,00,000 (MUDRA Kishore)</span>
              </div>
            </div>

            {/* Input 2: Annual Interest Rate */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-primary-text flex items-center gap-1.5">
                  <Percent size={14} className="text-teal" />
                  <span>Annual Interest Rate</span>
                </label>
                <span className="text-sm font-black text-teal">{interestRate}% p.a.</span>
              </div>
              <input
                type="range"
                min={6}
                max={24}
                step={0.5}
                value={interestRate}
                onChange={e => setInterestRate(Number(e.target.value))}
                className="w-full accent-teal cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-semibold text-muted">
                <span>6% (Subsidised)</span>
                <span>12% (Standard Bank)</span>
                <span>24% (NBFC/MFI)</span>
              </div>
            </div>

            {/* Input 3: Duration / Tenure */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-primary-text flex items-center gap-1.5">
                  <Calendar size={14} className="text-saffron" />
                  <span>Loan Duration (Tenure)</span>
                </label>
                <span className="text-sm font-black text-saffron">{tenure} Months ({tenure / 12} yrs)</span>
              </div>
              <input
                type="range"
                min={6}
                max={60}
                step={6}
                value={tenure}
                onChange={e => setTenure(Number(e.target.value))}
                className="w-full accent-saffron cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-semibold text-muted">
                <span>6 Months</span>
                <span>24 Months (2 Years)</span>
                <span>60 Months (5 Years)</span>
              </div>
            </div>

            {/* Input 4: Expected Monthly Revenue Change */}
            <div className="space-y-2 pt-2 border-t border-forest/5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-primary-text flex items-center gap-1.5">
                  <TrendingUp size={14} className="text-green-600" />
                  <span>Expected Monthly Revenue Change</span>
                </label>
                <span className={`text-sm font-black ${revenueChange >= 0 ? 'text-green-700' : 'text-red-600'}`}>
                  {revenueChange >= 0 ? '+' : ''}{formatCurrency(revenueChange)}
                </span>
              </div>
              <input
                type="range"
                min={-5000}
                max={25000}
                step={1000}
                value={revenueChange}
                onChange={e => setRevenueChange(Number(e.target.value))}
                className="w-full accent-green-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-semibold text-muted">
                <span>-₹5k (Slowdown)</span>
                <span>+₹8k (1 Extra Cow)</span>
                <span>+₹25k (Chiller expansion)</span>
              </div>
            </div>

            {/* Input 5: Revenue Stress Scenario Slider (0% to -40%) */}
            <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle size={14} className="text-amber-600" />
                  <span>Revenue Stress Scenario Shock</span>
                </label>
                <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 font-black text-xs">
                  {stressPercent === 0 ? '0% (Normal)' : `-${stressPercent}% Revenue Shock`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={5}
                value={stressPercent}
                onChange={e => setStressPercent(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <p className="text-[11px] text-amber-800 leading-snug">
                Simulates monsoon delay, dry season milk yield dips, or local mandi price contractions.
              </p>
            </div>
          </div>

          {/* Quick Presets / Schemes */}
          <div className="bg-white rounded-3xl p-5 border border-forest/8 shadow-sm space-y-3">
            <h4 className="font-extrabold text-xs text-muted uppercase tracking-wider">
              Quick Scheme Presets
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setLoanAmount(50000);
                  setInterestRate(9.5);
                  setTenure(24);
                  setRevenueChange(5000);
                }}
                className="p-3 rounded-2xl bg-cream/70 border border-forest/10 hover:border-forest/30 text-left transition-all"
              >
                <p className="font-bold text-xs text-primary-text">PM MUDRA Shishu</p>
                <p className="text-[11px] text-muted">₹50k @ 9.5% for 24 mo</p>
              </button>

              <button
                onClick={() => {
                  setLoanAmount(150000);
                  setInterestRate(11.5);
                  setTenure(36);
                  setRevenueChange(12000);
                }}
                className="p-3 rounded-2xl bg-cream/70 border border-forest/10 hover:border-forest/30 text-left transition-all"
              >
                <p className="font-bold text-xs text-primary-text">MUDRA Kishore</p>
                <p className="text-[11px] text-muted">₹1.5L @ 11.5% for 36 mo</p>
              </button>
            </div>
          </div>
        </div>

        {/* ─── RIGHT COLUMN (7 cols): Calculated KPI Cards, Cash-Flow Chart & Schedule ─── */}
        <div className="lg:col-span-7 space-y-5">
          {/* Main KPI Summary Card */}
          <div className="bg-gradient-to-br from-forest via-forest-light to-teal rounded-3xl p-6 text-white shadow-xl space-y-5 relative overflow-hidden">
            <div className="flex flex-wrap items-start justify-between gap-3 relative z-10">
              <div>
                <span className="text-white/70 text-xs font-semibold uppercase tracking-wider">
                  Approximate Monthly EMI
                </span>
                <h2 className="text-3xl sm:text-4xl font-black mt-0.5">
                  {formatCurrency(emi)} <span className="text-base font-medium text-white/70">/ month</span>
                </h2>
              </div>

              {/* Risk Status Pill */}
              <div
                className={`px-3.5 py-1.5 rounded-full font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-md ${
                  riskStatus === 'Comfortable'
                    ? 'bg-green-100 text-green-900'
                    : riskStatus === 'Caution'
                    ? 'bg-amber-200 text-amber-950'
                    : 'bg-red-200 text-red-950'
                }`}
              >
                {riskStatus === 'Comfortable' && <CheckCircle2 size={14} />}
                {riskStatus === 'Caution' && <AlertTriangle size={14} />}
                {riskStatus === 'High Risk' && <ShieldAlert size={14} />}
                <span>{riskStatus}</span>
              </div>
            </div>

            {/* 4 Metric Sub-Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 relative z-10 pt-2 border-t border-white/15">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3">
                <span className="text-white/60 text-[10px] font-bold uppercase block">EMI / Profit</span>
                <p className="text-base font-extrabold mt-0.5">{emiProfitRatio}%</p>
                <span className="text-[10px] text-white/70">of ₹17,350 profit</span>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3">
                <span className="text-white/60 text-[10px] font-bold uppercase block">Remaining Cash</span>
                <p className="text-base font-extrabold mt-0.5">{formatCurrency(remainingCash)}</p>
                <span className="text-[10px] text-white/70">Normal scenario</span>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3">
                <span className="text-white/60 text-[10px] font-bold uppercase block">Total Repayment</span>
                <p className="text-base font-extrabold mt-0.5">{formatCurrency(totalPayable)}</p>
                <span className="text-[10px] text-white/70">{tenure} payments</span>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3">
                <span className="text-white/60 text-[10px] font-bold uppercase block">Total Interest</span>
                <p className="text-base font-extrabold mt-0.5">{formatCurrency(totalInterest)}</p>
                <span className="text-[10px] text-white/70">Over full term</span>
              </div>
            </div>

            {/* Stress Impact Callout */}
            {stressPercent > 0 && (
              <div className="p-3 bg-white/15 backdrop-blur-md rounded-2xl flex items-center justify-between text-xs relative z-10">
                <div className="flex items-center gap-2">
                  <AlertTriangle size={15} className="text-amber-300 shrink-0" />
                  <span>
                    Under -{stressPercent}% stress shock, remaining cash drops to:
                  </span>
                </div>
                <strong className={`text-sm ${stressedRemainingCash < 2000 ? 'text-amber-300' : 'text-white'}`}>
                  {formatCurrency(stressedRemainingCash)}
                </strong>
              </div>
            )}
          </div>

          {/* Before vs After Visual Cash-Flow Chart */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-primary-text">
                  Before vs. After Cash-Flow Comparison
                </h3>
                <p className="text-xs text-muted">
                  Baseline monthly figures vs. projected and stressed expansion
                </p>
              </div>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="scenario" tick={{ fontSize: 11, fill: '#647067' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#647067' }} tickFormatter={v => `₹${v/1000}k`} />
                  <Tooltip
                    formatter={(v) => formatCurrency(Number(v))}
                    contentStyle={{ borderRadius: '14px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Bar dataKey="Revenue" fill="#166534" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Expenses" fill="#DC2626" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="NetSurplus" fill="#0F766E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Repayment Schedule Chart */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-primary-text">
                  Repayment Trajectory (Principal vs. Outstanding)
                </h3>
                <p className="text-xs text-muted">
                  Loan balance reduction over {tenure} months
                </p>
              </div>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={schedule} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="simBalanceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#DC2626" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#DC2626" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="simPaidGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#166534" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#166534" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#647067' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#647067' }} tickFormatter={v => `₹${v/1000}k`} />
                  <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }} />
                  <Area type="monotone" dataKey="remainingBalance" stroke="#DC2626" strokeWidth={2} fill="url(#simBalanceGrad)" name="Remaining Balance" />
                  <Area type="monotone" dataKey="principalPaid" stroke="#166534" strokeWidth={2} fill="url(#simPaidGrad)" name="Principal Paid" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Statutory Disclaimer Box */}
          <div className="p-4 bg-cream/70 rounded-2xl border border-forest/10 text-xs text-muted flex items-start gap-2.5">
            <Info size={16} className="text-forest shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">
              “This simulator provides an estimate for planning. It is not a loan offer, approval or financial recommendation.”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
