import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Award,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar,
} from 'recharts';

const userGrowthData = [
  { month: 'Mar', registered: 1120, transactions: 4500, matches: 3100 },
  { month: 'Apr', registered: 1450, transactions: 6200, matches: 4200 },
  { month: 'May', registered: 1890, transactions: 8400, matches: 5800 },
  { month: 'Jun', registered: 2210, transactions: 11200, matches: 7300 },
  { month: 'Jul', registered: 2580, transactions: 14800, matches: 9100 },
  { month: 'Aug', registered: 2846, transactions: 18250, matches: 11400 },
];

const topMatchedSchemes = [
  { name: 'PMMY MUDRA Shishu', matches: 2150, eligible: 1980, color: '#166534' },
  { name: 'PM-KISAN Allied Component', matches: 1980, eligible: 1920, color: '#0F766E' },
  { name: 'PMFME Dairy Subsidies', matches: 842, eligible: 680, color: '#F59E0B' },
  { name: 'AP YSR Cheyutha', matches: 620, eligible: 590, color: '#3B82F6' },
  { name: 'NLM Livestock Feed', matches: 415, eligible: 310, color: '#8B5CF6' },
];

const transactionVolumeData = [
  { month: 'Mar', income: 4200000, expense: 2800000 },
  { month: 'Apr', income: 5600000, expense: 3600000 },
  { month: 'May', income: 7400000, expense: 4800000 },
  { month: 'Jun', income: 9800000, expense: 6200000 },
  { month: 'Jul', income: 12400000, expense: 7900000 },
  { month: 'Aug', income: 15800000, expense: 9950000 },
];

export default function AdminAnalyticsPage() {
  const [selectedState, setSelectedState] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showImpactModal, setShowImpactModal] = useState(false);

  return (
    <div className="space-y-6">
      {/* ─── HEADER ─── */}
      <div className="bg-white rounded-3xl p-6 border border-forest/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-black text-primary-text tracking-tight">
              Platform Analytics &amp; Socio-Economic Impact
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-saffron/15 text-saffron-dark font-extrabold text-[10px] border border-saffron/30">
              Prototype Analytics
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            Measuring voice-first bookkeeping velocity, rule match groundedness, and rural credit readiness.
          </p>
        </div>

        <button
          onClick={() => setShowImpactModal(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 bg-forest text-white rounded-2xl font-bold text-xs hover:bg-forest-light transition-all shadow-md shadow-forest/20"
        >
          <Award size={14} />
          <span>Generate Impact Summary</span>
        </button>
      </div>

      {/* ─── 6 CORE IMPACT KPIS ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Voice Entry Speed</span>
          <p className="text-xl font-black text-forest mt-0.5">12.4s</p>
          <span className="text-[10px] text-green-700 font-semibold">vs 90s typing</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Onboarding Time</span>
          <p className="text-xl font-black text-teal mt-0.5">2.8 min</p>
          <span className="text-[10px] text-teal font-semibold">1-question-at-a-time</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Matched Scheme %</span>
          <p className="text-xl font-black text-emerald-700 mt-0.5">91.2%</p>
          <span className="text-[10px] text-green-700 font-semibold">Rule grounded</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Evidence Citing</span>
          <p className="text-xl font-black text-forest mt-0.5">100%</p>
          <span className="text-[10px] text-muted font-semibold">0% Hallucination</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Offline Sync Rate</span>
          <p className="text-xl font-black text-green-700 mt-0.5">99.8%</p>
          <span className="text-[10px] text-green-700 font-semibold">Vault verified</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <span className="text-[10px] font-bold text-muted uppercase block">Profile Readiness</span>
          <p className="text-xl font-black text-saffron-dark mt-0.5">78.4%</p>
          <span className="text-[10px] text-muted font-semibold">+22% with Udyam</span>
        </div>
      </div>

      {/* ─── CHARTS ROW 1 (USER GROWTH & TOP MATCHED SCHEMES) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* User Growth & Scheme Queries */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-primary-text">Cumulative Beneficiary Registrations</h3>
              <p className="text-xs text-muted">Beneficiary scaling and monthly scheme matching queries</p>
            </div>
            <span className="text-xs font-bold text-forest bg-forest/10 px-2.5 py-1 rounded-xl">
              2,846 Total
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={userGrowthData}>
                <defs>
                  <linearGradient id="userGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#166534" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#166534" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="registered" name="Registered Beneficiaries" stroke="#166534" strokeWidth={2.5} fill="url(#userGrad2)" />
                <Area type="monotone" dataKey="matches" name="Scheme Inquiries" stroke="#0F766E" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Matched Schemes */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-primary-text">Top Matched Government Schemes</h3>
              <p className="text-xs text-muted">Volume of rule evaluations per scheme</p>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topMatchedSchemes} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 10, fill: '#17221B' }} />
                <Tooltip />
                <Bar dataKey="matches" name="Evaluations" fill="#166534" radius={[0, 6, 6, 0]} />
                <Bar dataKey="eligible" name="Likely Eligible" fill="#0F766E" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ─── CHARTS ROW 2 (TRANSACTION VOLUME) ─── */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-base text-primary-text">Platform Transaction Gross Volume (₹)</h3>
            <p className="text-xs text-muted">Simulated cumulative recorded income vs expenses across rural enterprises</p>
          </div>
          <span className="text-xs font-bold text-teal bg-teal/10 px-2.5 py-1 rounded-xl">
            ₹1.58 Cr Recorded
          </span>
        </div>

        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={transactionVolumeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={v => `₹${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11 }} />
              <Tooltip formatter={(v: any) => `₹${Number(v).toLocaleString('en-IN')}`} />
              <Area type="monotone" dataKey="income" name="Recorded Income" stroke="#166534" strokeWidth={2} fill="#16653420" />
              <Area type="monotone" dataKey="expense" name="Recorded Expenses" stroke="#DC2626" strokeWidth={2} fill="#DC262615" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ─── IMPACT SUMMARY MODAL ─── */}
      <AnimatePresence>
        {showImpactModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowImpactModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-forest/10 space-y-6 text-xs z-10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-forest/8">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-forest text-white flex items-center justify-center font-black">
                    <Award size={20} />
                  </div>
                  <div>
                    <h3 className="font-black text-lg text-primary-text">UdyamVaani AI Impact Dossier</h3>
                    <p className="text-muted text-[11px]">Socio-Economic Evaluation for Smart India Hackathon</p>
                  </div>
                </div>
                <button onClick={() => setShowImpactModal(false)} className="text-muted hover:text-primary-text">
                  <X size={16} />
                </button>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 text-center space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted block">Digital Literacy Barrier</span>
                  <p className="text-2xl font-black text-forest">86%</p>
                  <span className="text-[10px] text-green-700 font-semibold">Voice Bookkeeping Adoption</span>
                </div>
                <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 text-center space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted block">Credit Linkage Readiness</span>
                  <p className="text-2xl font-black text-teal">₹1.8 Cr</p>
                  <span className="text-[10px] text-teal font-semibold">Simulated Loan Applications</span>
                </div>
                <div className="p-4 bg-cream/70 rounded-2xl border border-forest/8 text-center space-y-1">
                  <span className="text-[10px] uppercase font-bold text-muted block">Subsidies Unlocked</span>
                  <p className="text-2xl font-black text-saffron-dark">₹42.5 L</p>
                  <span className="text-[10px] text-muted font-semibold">Via PMFME &amp; MUDRA Matching</span>
                </div>
              </div>

              <div className="p-4 bg-forest/5 rounded-2xl border border-forest/15 space-y-2 leading-relaxed text-muted text-[11px]">
                <span className="font-bold text-forest block text-xs">Jury Presentation Highlights:</span>
                <p>
                  1. <strong className="text-primary-text">Deterministic Gazette Integrity:</strong> All scheme matching is 100% rule-based and cites official ministry gazette sources without opaque AI guesswork.
                </p>
                <p>
                  2. <strong className="text-primary-text">Offline-First Rural Inclusivity:</strong> Transactions are saved securely to client vault and auto-sync upon reconnection, enabling bookkeeping anywhere in Bharat.
                </p>
                <p>
                  3. <strong className="text-primary-text">Business Health Passport:</strong> Micro-entrepreneurs without audited balance sheets can present verified transaction ledgers to NBFCs and banks for low-interest credit.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowImpactModal(false)}
                className="w-full py-3 bg-forest text-white rounded-xl font-bold text-xs hover:bg-forest-light"
              >
                Close Impact Dossier
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
