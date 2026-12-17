import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  IndianRupee, TrendingUp, TrendingDown, Percent, ArrowRight,
  Mic, Sparkles, CheckCircle2,
  Award, FileText, ChevronRight, HelpCircle, Bell, Globe,
  FlaskConical,
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { useNavigate, useOutletContext } from 'react-router-dom';
import SectionHeader from '../components/SectionHeader';
import VoiceTransactionModal from '../components/VoiceTransactionModal';
import EvidenceDrawer from '../components/EvidenceDrawer';
import SpeakerButton from '../components/SpeakerButton';
import {
  mockFinancials, mockSchemes, monthlyRevenueData as initialMonthlyData,
  expenseBreakdown as initialExpenseBreakdown,
} from '../data/mockData';
import {
  getStoredTransactions, addTransactions, subscribeTransactions,
} from '../data/transactionStore';
import type { Transaction, Language } from '../types';
import { tr } from '../utils/translations';

const formatCurrency = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export default function DashboardPage() {
  const navigate = useNavigate();
  // Get language from outlet context or default to 'te'
  const outletCtx = useOutletContext<{ language?: Language; setLanguage?: (l: Language) => void }>();
  const lang: Language = outletCtx?.language || (localStorage.getItem('arthsaarthi_lang') as Language) || 'te';
  const [transactions, setTransactions] = useState<Transaction[]>(() => getStoredTransactions());
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isEvidenceOpen, setIsEvidenceOpen] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [liveBanner, setLiveBanner] = useState<string | null>(null);

  const changeLanguage = (newLang: Language) => {
    if (outletCtx?.setLanguage) {
      outletCtx.setLanguage(newLang);
    } else {
      localStorage.setItem('arthsaarthi_lang', newLang);
      window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: newLang }));
    }
  };

  // Subscribe to live transactions across pages
  useEffect(() => {
    const unsubscribe = subscribeTransactions((updated) => {
      setTransactions(updated);
    });
    return unsubscribe;
  }, []);

  // Compute live monthly totals based on stored transactions
  const { currentIncome, currentExpenses, netProfit, recentList } = useMemo(() => {
    let income = mockFinancials.monthlyRevenue;
    let expenses = mockFinancials.monthlyExpenses;

    // Check if new items were added beyond the initial 12
    const initialCount = 12;
    if (transactions.length > initialCount) {
      const newItems = transactions.slice(0, transactions.length - initialCount);
      newItems.forEach(t => {
        if (t.type === 'income') income += t.amount;
        else expenses += t.amount;
      });
    }

    return {
      currentIncome: income,
      currentExpenses: expenses,
      netProfit: income - expenses,
      recentList: transactions.slice(0, 5),
    };
  }, [transactions]);

  // Handle saving transactions from Voice Modal
  const handleSaveVoiceTransactions = (newItems: Omit<Transaction, 'id'>[]) => {
    const added = addTransactions(newItems as Transaction[]);
    setLiveBanner(
      tr(
        lang,
        `✓ ${added.length} transactions saved to Khata!`,
        `✓ ${added.length} లావాదేవీలు ఖాతాలో విజయవంతంగా చేర్చబడ్డాయి!`,
        `✓ ${added.length} लेन-देन सफलतापूर्वक सहेजे गए!`
      )
    );
    setTimeout(() => setLiveBanner(null), 5000);
  };

  const topSchemes = mockSchemes.filter(s => s.status === 'eligible').slice(0, 2);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* ─── LIVE BANNER NOTIFICATION ─── */}
      <AnimatePresence>
        {liveBanner && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-3.5 bg-green-600 text-white rounded-2xl shadow-lg flex items-center justify-between gap-3 text-sm font-bold"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 size={18} className="shrink-0" />
              <span>{liveBanner}</span>
            </div>
            <button
              onClick={() => setLiveBanner(null)}
              className="text-white/80 hover:text-white text-xs px-2 py-1 rounded-lg bg-white/20"
            >
              {tr(lang, 'Dismiss', 'మూసివేయి', 'खारिज करें')}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─── HEADER BAR ─── */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text">
                {tr(lang, 'Namaste, Lakshmi', 'నమస్కారం, లక్ష్మి', 'नमस्ते, लक्ष्मी')}
              </h1>
              <SpeakerButton
                text={
                  tr(
                    lang,
                    `Namaste Lakshmi. Here is your dairy business summary: monthly income forty-six thousand eight hundred rupees, monthly expenses twenty-nine thousand four hundred fifty rupees, and estimated profit seventeen thousand three hundred fifty rupees.`,
                    `నమస్కారం లక్ష్మి గారు. మీ పాడి వ్యాపారంలో ఈ నెల ఆదాయం నలభై ఆరు వేల ఎనిమిది వందల రూపాయలు, ఖర్చులు ఇరవై తొమ్మిది వేల నాలుగు వందల యాభై రూపాయలు, మరియు అంచనా నికర లాభం పదిహేడు వేల మూడు వందల యాభై రూపాయలు.`,
                    `नमस्ते लक्ष्मी जी। आपके डेयरी व्यवसाय का मासिक विवरण: मासिक आय छियालीस हजार आठ सौ रुपये, मासिक खर्च उन्तीस हजार चार सौ पचास रुपये, और अनुमानित लाभ सत्रह हजार तीन सौ पचास रुपये है।`
                  )
                }
                language={lang}
                size="sm"
              />
              {/* Prototype Badge */}
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-saffron/15 border border-saffron/30 text-saffron text-[11px] font-bold">
                <FlaskConical size={12} />
                <span>Prototype Demo</span>
              </span>
              {/* Online Indicator */}
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-green-50 border border-green-200 text-green-700 text-[11px] font-semibold">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span>Online</span>
              </span>
            </div>
            <p className="text-sm text-muted">
              {tr(
                lang,
                'Here is how your dairy business is doing.',
                'మీ పాడి వ్యాపార ఆర్థిక స్థితి వివరాలు ఇక్కడ ఉన్నాయి.',
                'यहाँ आपके डेयरी व्यवसाय की वित्तीय स्थिति का विवरण है।'
              )}
            </p>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            {/* Start Guided Demo Button */}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('arthsaarthi_start_tour'))}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-saffron/15 text-saffron-dark font-bold text-xs hover:bg-saffron/25 transition-all border border-saffron/30 shadow-sm"
              title="Start 7-Step Guided Tour"
            >
              <Sparkles size={14} className="text-saffron-dark" />
              <span>{tr(lang, 'Guided Tour', 'గైడెడ్ డెమో', 'मार्गदर्शित डेमो')}</span>
            </button>

            {/* Global Language Dropdown */}
            <div className="relative group">
              <button
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-forest/5 text-forest font-bold text-xs hover:bg-forest/10 transition-colors border border-forest/10"
                aria-label="Toggle language"
              >
                <Globe size={14} />
                <span>{lang === 'te' ? 'తెలుగు' : lang === 'hi' ? 'हिन्दी' : 'English'}</span>
              </button>
              <div className="hidden group-hover:flex absolute right-0 top-full mt-1 bg-white border border-forest/10 rounded-xl shadow-lg p-1 z-30 min-w-[120px] flex-col space-y-0.5">
                <button
                  onClick={() => changeLanguage('te')}
                  className={`px-3 py-1.5 text-left text-xs font-semibold rounded-lg hover:bg-forest/10 ${lang === 'te' ? 'bg-forest/10 text-forest font-bold' : 'text-primary-text'}`}
                >
                  తెలుగు (Telugu)
                </button>
                <button
                  onClick={() => changeLanguage('en')}
                  className={`px-3 py-1.5 text-left text-xs font-semibold rounded-lg hover:bg-forest/10 ${lang === 'en' ? 'bg-forest/10 text-forest font-bold' : 'text-primary-text'}`}
                >
                  English
                </button>
                <button
                  onClick={() => changeLanguage('hi')}
                  className={`px-3 py-1.5 text-left text-xs font-semibold rounded-lg hover:bg-forest/10 ${lang === 'hi' ? 'bg-forest/10 text-forest font-bold' : 'text-primary-text'}`}
                >
                  हिन्दी (Hindi)
                </button>
              </div>
            </div>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="w-10 h-10 rounded-xl bg-cream border border-forest/10 flex items-center justify-center text-primary-text hover:bg-forest/5 transition-colors relative"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-white text-[10px] font-extrabold rounded-full flex items-center justify-center">
                  2
                </span>
              </button>

              {/* Notification Menu Dropdown */}
              <AnimatePresence>
                {showNotifMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-forest/10 p-3 z-50 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-forest/8 font-bold text-primary-text">
                      <span>Notifications (2)</span>
                      <button onClick={() => setShowNotifMenu(false)} className="text-muted hover:text-primary-text">✕</button>
                    </div>
                    <div className="p-2 rounded-xl bg-saffron/10 border border-saffron/20">
                      <p className="font-bold text-primary-text">MUDRA Yojana Deadline</p>
                      <p className="text-muted text-[11px] mt-0.5">Apply before March 31 for Shishu loan.</p>
                    </div>
                    <div className="p-2 rounded-xl bg-teal/10 border border-teal/20">
                      <p className="font-bold text-primary-text">Udyam Registration</p>
                      <p className="text-muted text-[11px] mt-0.5">Upload document to unlock 2 more schemes.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* ─── TOP METRICS ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Income */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-forest/10 text-forest flex items-center justify-center">
              <TrendingUp size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[11px] font-bold">
              +8.4%
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">
              {tr(lang, 'Monthly Income', 'నెలవారీ ఆదాయం', 'मासिक आय')}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-primary-text mt-0.5">
              {formatCurrency(currentIncome)}
            </h3>
            <p className="text-[11px] text-muted mt-1">
              {tr(lang, 'Milk & dairy sales', 'పాలు & పాల ఉత్పత్తుల అమ్మకాలు', 'दूध और डेयरी बिक्री')}
            </p>
          </div>
        </div>

        {/* Expenses */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
              <TrendingDown size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[11px] font-bold">
              +3.1%
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">
              {tr(lang, 'Monthly Expenses', 'నెలవారీ ఖర్చులు', 'मासिक खर्च')}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-red-600 mt-0.5">
              {formatCurrency(currentExpenses)}
            </h3>
            <p className="text-[11px] text-muted mt-1">
              {tr(lang, 'Feed, labour & utilities', 'దాణా, కూలి & కరెంట్ ఖర్చులు', 'चारा, मजदूरी और बिजली खर्च')}
            </p>
          </div>
        </div>

        {/* Profit */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-teal/10 text-teal flex items-center justify-center">
              <IndianRupee size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-teal/10 text-teal text-[11px] font-bold">
              +15.2%
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">
              {tr(lang, 'Estimated Profit', 'అంచనా నికర లాభం', 'अनुमानित शुद्ध लाभ')}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-teal mt-0.5">
              {formatCurrency(netProfit)}
            </h3>
            <p className="text-[11px] text-muted mt-1">
              {tr(lang, 'Net monthly surplus', 'నికర మిగులు నగదు', 'मासिक शुद्ध बचत')}
            </p>
          </div>
        </div>

        {/* Consistency */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="w-10 h-10 rounded-2xl bg-saffron/15 text-saffron flex items-center justify-center">
              <Percent size={20} />
            </div>
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-saffron/15 text-saffron font-bold text-[11px]">
              {mockFinancials.recordConsistency}%
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted">
              {tr(lang, 'Record Consistency', 'రికార్డుల స్థిరత్వం', 'रिकॉर्ड निरंतरता')}
            </p>
            <h3 className="text-xl sm:text-2xl font-extrabold text-primary-text mt-0.5">
              {tr(lang, 'Very Good', 'చాలా బాగుంది', 'बहुत अच्छा')}
            </h3>
            <p className="text-[11px] text-muted mt-1">
              {tr(lang, 'Daily entries on track (>80%)', 'రోజువారీ నమోదు సరైన మార్గంలో ఉంది', 'दैनिक प्रविष्टियां सही मार्ग पर हैं')}
            </p>
          </div>
        </div>
      </div>

      {/* ─── PRIMARY ACTION BANNER (DESKTOP & CENTRAL) ─── */}
      <div className="bg-gradient-to-r from-forest via-forest-light to-teal rounded-3xl p-5 sm:p-6 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 relative overflow-hidden">
        <div className="space-y-1 text-center sm:text-left relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold mb-1">
            <Sparkles size={13} />
            <span>{tr(lang, 'Voice-First Bookkeeping', 'వాయిస్-ఫస్ట్ బుక్‌కీపింగ్', 'आवाज़ से बहीखाता दर्ज करें')}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            {tr(
              lang,
              'Speak to record income or expense',
              'ఆదాయం లేదా ఖర్చు నమోదు చేయడానికి మాట్లాడండి',
              'आय या खर्च दर्ज करने के लिए बोलें'
            )}
          </h2>
          <p className="text-xs sm:text-sm text-white/80 max-w-xl">
            {tr(
              lang,
              'No typing required. Just talk in Telugu, Hindi or English. We extract items and verify with you before saving.',
              'టైప్ చేయాల్సిన అవసరం లేదు. తెలుగు, హిందీ లేదా ఇంగ్లీషులో సహజంగా చెప్పండి — తక్షణమే రికార్డ్ అవుతుంది.',
              'टाइप करने की आवश्यकता नहीं है। बस हिंदी, तेलुगु या अंग्रेजी में बोलें — तुरंत दर्ज हो जाएगा।'
            )}
          </p>
        </div>

        <motion.button
          data-testid="voice-modal-btn"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsVoiceModalOpen(true)}
          className="px-6 py-4 bg-saffron text-primary-text font-extrabold text-sm sm:text-base rounded-2xl shadow-lg shadow-saffron/30 flex items-center gap-2.5 hover:bg-saffron-light transition-all shrink-0 relative z-10"
        >
          <Mic size={20} className="animate-pulse" />
          <span>{tr(lang, 'Start Voice Entry', 'మాట్లాడండి', 'बोलना शुरू करें')}</span>
        </motion.button>

        {/* Decorative background glow */}
        <div className="absolute right-0 top-0 w-64 h-64 bg-teal/20 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* ─── CHARTS ROW ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Area Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-primary-text">
                {tr(lang, 'Income vs Expenses', 'ఆదాయం vs ఖర్చులు', 'आय बनाम खर्च')}
              </h3>
              <p className="text-xs text-muted">
                {tr(lang, 'Last 6 months comparison', 'గత 6 నెలల ట్రెండ్', 'पिछले 6 महीनों की तुलना')}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-forest">
                <span className="w-2.5 h-2.5 rounded-full bg-forest" /> {tr(lang, 'Income', 'ఆదాయం', 'आय')}
              </span>
              <span className="flex items-center gap-1.5 text-red-600">
                <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> {tr(lang, 'Expenses', 'ఖర్చులు', 'खर्च')}
              </span>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={initialMonthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashboardRevGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#166534" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#166534" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="dashboardExpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DC2626" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#DC2626" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#647067' }} />
                <YAxis tick={{ fontSize: 11, fill: '#647067' }} tickFormatter={(v) => `₹${v/1000}k`} />
                <Tooltip
                  formatter={(v) => formatCurrency(Number(v))}
                  contentStyle={{ borderRadius: '14px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#166534" strokeWidth={2.5} fill="url(#dashboardRevGrad)" name="Income" />
                <Area type="monotone" dataKey="expenses" stroke="#DC2626" strokeWidth={2.5} fill="url(#dashboardExpGrad)" name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Donut Chart */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-primary-text">
              {tr(lang, 'Expense Breakdown', 'ఖర్చుల వర్గీకరణ', 'खर्च का वर्गीकरण')}
            </h3>
            <p className="text-xs text-muted">
              {tr(lang, 'Distribution by category', 'కేటగిరీ వారీగా పంపిణీ', 'श्रेणी के अनुसार वितरण')}
            </p>
          </div>

          <div className="h-44 sm:h-48 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={initialExpenseBreakdown}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  dataKey="value"
                  paddingAngle={3}
                >
                  {initialExpenseBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => formatCurrency(Number(v))}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-forest/5">
            {initialExpenseBreakdown.map(e => (
              <div key={e.name} className="flex items-center gap-1.5 text-xs text-muted font-medium">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: e.color }} />
                <span className="truncate">{e.name}</span>
                <span className="ml-auto font-bold text-primary-text">₹{(e.value/1000).toFixed(1)}k</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── INSIGHTS & ACTIONS GRID ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* AI Insight Card with Evidence Drawer trigger */}
        <div className="bg-gradient-to-br from-teal/10 via-forest/5 to-cream rounded-3xl p-5 border border-teal/20 shadow-sm flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal text-white text-[10px] font-extrabold uppercase tracking-wider">
                <Sparkles size={11} /> AI Advisory
              </span>
              <span className="text-[11px] font-bold text-teal">Grounded</span>
            </div>
            <h4 className="font-bold text-sm text-primary-text leading-snug">
              {tr(
                lang,
                'Feed expenses increased by 12% this month. Reviewing suppliers could improve your monthly profit.',
                'దాణా ఖర్చులు ఈ నెల 12% పెరిగాయి. సరఫరాదారుల రేట్లను సమీక్షించడం వల్ల మీ లాభం పెరుగుతుంది.',
                'पशु चारा खर्च इस महीने 12% बढ़ गया है। आपूर्तिकर्ताओं की समीक्षा से आपका लाभ बढ़ सकता है।'
              )}
            </h4>
          </div>

          <div className="pt-2 border-t border-teal/10 flex items-center justify-between">
            <button
              onClick={() => setIsEvidenceOpen(true)}
              className="text-xs font-extrabold text-teal hover:underline flex items-center gap-1"
            >
              <HelpCircle size={13} />
              <span>{tr(lang, 'Why am I seeing this?', 'ఇది ఎందుకు కనిపిస్తోంది?', 'यह क्यों दिख रहा है?')}</span>
            </button>
            <button
              onClick={() => navigate('/advisor')}
              className="text-xs font-bold text-forest flex items-center gap-0.5 hover:translate-x-0.5 transition-transform"
            >
              <span>{tr(lang, 'Ask Advisor', 'సలహాదారుని అడగండి', 'सलाहकार से पूछें')}</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Business Health Score Card (Human readable "Good") */}
        <div className="bg-white rounded-3xl p-5 border border-forest/8 shadow-sm flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-muted tracking-wider">
                {tr(lang, 'Business Health', 'వ్యాపార ఆరోగ్య స్కోర్', 'व्यापार स्वास्थ्य')}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[11px] font-extrabold">
                Tier: Silver
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-forest/10 text-forest flex items-center justify-center shrink-0">
                <Award size={24} />
              </div>
              <div>
                <div className="flex items-baseline gap-1.5">
                  <h3 className="text-2xl font-black text-forest">{tr(lang, 'Good', 'బాగుంది', 'अच्छा')}</h3>
                  <span className="text-xs text-muted">(685 / 900)</span>
                </div>
                <p className="text-[11px] text-muted">
                  {tr(
                    lang,
                    'Clear daily records make your enterprise bank-ready.',
                    'రోజువారీ లెక్కల ఆధారంగా మీ వ్యాపార క్రెడిట్ బలంగా ఉంది.',
                    'दैनिक रिकॉर्ड आपके व्यवसाय को बैंक ऋण के लिए तैयार बनाते हैं।'
                  )}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate('/passport')}
            className="w-full py-2.5 px-3 rounded-xl bg-cream border border-forest/10 text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors flex items-center justify-between"
          >
            <span>{tr(lang, 'View Credit Passport', 'క్రెడిట్ పాస్‌పోర్ట్ చూడండి', 'क्रेडिट पासपोर्ट देखें')}</span>
            <ChevronRight size={14} className="text-muted" />
          </button>
        </div>

        {/* Suggested Next Action & Scheme Discovery */}
        <div className="bg-white rounded-3xl p-5 border border-forest/8 shadow-sm flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-muted tracking-wider">
                {tr(lang, 'Next Action', 'సిఫార్సు చేసిన తదుపరి చర్య', 'अगला अनुशंसित कदम')}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-saffron/15 text-saffron text-[11px] font-bold">
                +15 pts
              </span>
            </div>
            <h4 className="font-bold text-sm text-primary-text">
              {tr(lang, 'Complete Udyam Registration', 'ఉద్యమ్ రిజిస్ట్రేషన్ పూర్తి చేయండి', 'उद्यम पंजीकरण पूरा करें')}
            </h4>
            <p className="text-[11px] text-muted mt-1">
              {tr(
                lang,
                'Unlocks 2 additional subsidy schemes & increases your loan approval chance.',
                'ఉద్యమ్ నమోదు పూర్తి చేస్తే మరో 2 ప్రభుత్వ సబ్సిడీ పథకాలు అన్‌లాక్ అవుతాయి.',
                '2 अतिरिक्त सब्सिडी योजनाएं अनलॉक करें और ऋण स्वीकृति की संभावना बढ़ाएं।'
              )}
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-forest/5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-primary-text">
                {tr(lang, '3 Likely Scheme Matches', '3 సరిపోలిన పథకాలు', '3 संभावित योजनाएं')}
              </span>
              <button
                onClick={() => navigate('/schemes')}
                className="text-forest font-bold hover:underline flex items-center gap-0.5"
              >
                <span>{tr(lang, 'View', 'చూడండి', 'देखें')}</span>
                <ChevronRight size={12} />
              </button>
            </div>
            <button
              onClick={() => navigate('/passport')}
              className="w-full py-2.5 bg-forest text-white text-xs font-bold rounded-xl hover:bg-forest-light transition-colors flex items-center justify-center gap-1"
            >
              <FileText size={13} />
              <span>{tr(lang, 'Upload Documents', 'పత్రాలు అప్‌లోడ్ చేయండి', 'दस्तावेज़ अपलोड करें')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ─── RECENT TRANSACTIONS & SCHEMES ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Transactions list */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <SectionHeader
            title={tr(lang, 'Recent Transactions', 'తాజా లావాదేవీలు', 'हाल के लेन-देन')}
            subtitle={tr(lang, 'Updated live without refresh', 'నిజ సమయంలో నవీకరించబడింది', 'लाइव अपडेट किया गया')}
            action={{
              label: tr(lang, 'View All →', 'అన్నీ చూడండి →', 'सभी देखें →'),
              onClick: () => navigate('/transactions'),
            }}
          />

          <div className="divide-y divide-forest/5">
            {recentList.map((txn, idx) => (
              <motion.div
                key={txn.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="py-3 flex items-center justify-between hover:bg-cream/40 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      txn.type === 'income'
                        ? 'bg-success/10 text-success'
                        : 'bg-error/10 text-error'
                    }`}
                  >
                    {txn.type === 'income' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-primary-text">
                      {lang === 'te' ? txn.descriptionLocal || txn.description : txn.description}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-xs text-muted">
                      <span>{txn.date}</span>
                      <span>•</span>
                      <span className="px-1.5 py-0.2 rounded bg-cream font-medium">{txn.category}</span>
                      <span>•</span>
                      <span className="font-semibold text-primary-text">{txn.method.toUpperCase()}</span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-base font-extrabold ${
                      txn.type === 'income' ? 'text-success' : 'text-error'
                    }`}
                  >
                    {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Recommended Schemes */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-forest/8 shadow-sm space-y-4">
          <SectionHeader
            title={tr(lang, 'Recommended Schemes', 'సిఫార్సు పథకాలు', 'अनुशंसित योजनाएं')}
            subtitle={tr(lang, 'Matches for Lakshmi Dairy', 'మీ వ్యాపారానికి సరిపోలేవి', 'लक्ष्मी डेयरी के लिए उपयुक्त')}
            action={{
              label: tr(lang, 'All →', 'అన్నీ →', 'सभी →'),
              onClick: () => navigate('/schemes'),
            }}
          />

          <div className="space-y-3">
            {topSchemes.map(scheme => (
              <div
                key={scheme.id}
                onClick={() => navigate('/schemes')}
                className="p-4 rounded-2xl bg-cream/70 border border-forest/10 hover:border-forest/30 transition-all cursor-pointer space-y-2 group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-muted tracking-wider">
                    {scheme.ministry}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-extrabold">
                    {scheme.matchScore}% {tr(lang, 'Match', 'సరిపోలిక', 'मैच')}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-primary-text group-hover:text-forest transition-colors">
                  {lang === 'te' ? scheme.nameLocal : scheme.name}
                </h4>
                <p className="text-xs text-muted line-clamp-2">
                  {lang === 'te' ? scheme.benefitsLocal : scheme.benefits}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── MOBILE FLOATING VOICE BUTTON (ONE-HAND REACH) ─── */}
      <div className="lg:hidden fixed bottom-20 right-4 z-40">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={() => setIsVoiceModalOpen(true)}
          className="flex items-center gap-2 px-4 py-3.5 bg-gradient-to-r from-forest to-teal text-white rounded-full shadow-2xl voice-pulse font-bold text-sm border-2 border-white/20"
          aria-label="Speak to record transaction"
        >
          <Mic size={20} />
          <span>{tr(lang, 'Speak to Record', 'వాయిస్ రికార్డ్', 'बोलकर दर्ज करें')}</span>
        </motion.button>
      </div>

      {/* ─── MODALS ─── */}
      <VoiceTransactionModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onConfirmSave={handleSaveVoiceTransactions}
        language={lang}
      />

      <EvidenceDrawer
        isOpen={isEvidenceOpen}
        onClose={() => setIsEvidenceOpen(false)}
        language={lang}
      />
    </div>
  );
}
