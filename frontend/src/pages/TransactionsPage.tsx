import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, TrendingUp, TrendingDown, Search, Calendar, X,
  IndianRupee, Check, Mic, CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react';
import VoiceTransactionModal from '../components/VoiceTransactionModal';
import {
  getStoredTransactions, addTransactions, subscribeTransactions,
} from '../data/transactionStore';
import { useOutletContext } from 'react-router-dom';
import { getNetworkMode } from '../data/networkStore';
import type { Transaction, Language } from '../types';

import { tr } from '../utils/translations';

const formatCurrency = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export default function TransactionsPage() {
  const outletCtx = useOutletContext<{ language?: Language }>();
  const lang: Language = outletCtx?.language || (localStorage.getItem('arthsaarthi_lang') as Language) || 'te';
  const [transactions, setTransactions] = useState<Transaction[]>(() => getStoredTransactions());
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dateFilter, setDateFilter] = useState<string>('all');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);

  // Manual Add Form State
  const [formType, setFormType] = useState<'income' | 'expense'>('income');
  const [formAmount, setFormAmount] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCategory, setFormCategory] = useState('Sales');
  const [formMethod, setFormMethod] = useState<'cash' | 'upi' | 'bank'>('cash');

  // Live Subscription
  useEffect(() => {
    const unsub = subscribeTransactions((updated) => {
      setTransactions(updated);
    });
    return unsub;
  }, []);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach(t => set.add(t.category));
    return ['all', ...Array.from(set)];
  }, [transactions]);

  // Filtered list
  const filtered = useMemo(() => {
    return transactions.filter(txn => {
      // Type
      if (typeFilter !== 'all' && txn.type !== typeFilter) return false;
      // Category
      if (categoryFilter !== 'all' && txn.category !== categoryFilter) return false;
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchDesc = txn.description.toLowerCase().includes(query);
        const matchLocal = txn.descriptionLocal?.toLowerCase().includes(query);
        const matchCat = txn.category.toLowerCase().includes(query);
        const matchAmount = txn.amount.toString().includes(query);
        if (!matchDesc && !matchLocal && !matchCat && !matchAmount) return false;
      }
      // Date
      if (dateFilter === 'today') {
        const today = new Date().toISOString().split('T')[0];
        if (txn.date !== today) return false;
      }
      return true;
    });
  }, [transactions, typeFilter, categoryFilter, searchQuery, dateFilter]);

  // Totals
  const { totalIncome, totalExpense, netBalance } = useMemo(() => {
    const inc = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const exp = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return {
      totalIncome: inc,
      totalExpense: exp,
      netBalance: inc - exp,
    };
  }, [transactions]);

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAmount || isNaN(Number(formAmount))) return;

    const isOffline = getNetworkMode() === 'offline';
    const newTxn: Transaction = {
      id: `txn_${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      description: formDesc || (formType === 'income' ? 'Milk sales' : 'Miscellaneous expense'),
      descriptionLocal: formDesc || (formType === 'income' ? 'పాల అమ్మకాలు' : 'ఇతర ఖర్చు'),
      amount: Number(formAmount),
      type: formType,
      category: formCategory,
      method: formMethod,
      verified: true,
      syncStatus: isOffline ? 'pending' : 'synced',
    };

    addTransactions([newTxn]);
    setShowAddModal(false);
    // Reset form
    setFormAmount('');
    setFormDesc('');
  };

  const handleVoiceSave = (newTxns: Transaction[]) => {
    addTransactions(newTxns);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* ─── TITLE & TOP ACTIONS ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-text">
            {tr(lang, 'Khata Ledger', 'ఖాతా పుస్తకం', 'बहीखाता लेज़र')}
          </h1>
          <p className="text-sm text-muted mt-0.5">
            {tr(
              lang,
              'Track daily transactions, verify income sources, and build transparent records.',
              'రోజువారీ లావాదేవీలను ట్రాక్ చేయండి, ఆదాయ వనరులను ధృవీకరించండి మరియు రికార్డులను నిర్మించండి.',
              'दैनिक लेन-देन ट्रैक करें, आय स्रोतों को सत्यापित करें और पारदर्शी रिकॉर्ड बनाएं।'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowVoiceModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-teal text-white font-bold rounded-2xl shadow-md shadow-teal/20 text-sm hover:bg-teal-light transition-all"
          >
            <Mic size={17} />
            <span>{tr(lang, 'Voice Entry', 'వాయిస్ నమోదు', 'आवाज़ से जोड़ें')}</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-forest text-white font-bold rounded-2xl shadow-md shadow-forest/20 text-sm hover:bg-forest-light transition-all"
          >
            <Plus size={18} />
            <span>{tr(lang, 'Add Record', 'నమోదు చేర్చండి', 'रिकॉर्ड जोड़ें')}</span>
          </motion.button>
        </div>
      </div>

      {/* ─── MONTHLY SUMMARY STRIP ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-success/10 text-success flex items-center justify-center">
              <TrendingUp size={16} />
            </div>
            <span className="text-xs font-semibold text-muted">
              {tr(lang, 'Total Income', 'మొత్తం ఆదాయం', 'कुल आय')}
            </span>
          </div>
          <p className="text-xl font-extrabold text-success">{formatCurrency(totalIncome)}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-error/10 text-error flex items-center justify-center">
              <TrendingDown size={16} />
            </div>
            <span className="text-xs font-semibold text-muted">
              {tr(lang, 'Total Expenses', 'మొత్తం ఖర్చులు', 'कुल खर्च')}
            </span>
          </div>
          <p className="text-xl font-extrabold text-error">{formatCurrency(totalExpense)}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-teal/10 text-teal flex items-center justify-center">
              <IndianRupee size={16} />
            </div>
            <span className="text-xs font-semibold text-muted">
              {tr(lang, 'Net Surplus', 'నికర మిగులు', 'शुद्ध बचत')}
            </span>
          </div>
          <p className="text-xl font-extrabold text-teal">{formatCurrency(netBalance)}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-forest/8 shadow-sm">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-lg bg-saffron/15 text-saffron flex items-center justify-center">
              <FileSpreadsheet size={16} />
            </div>
            <span className="text-xs font-semibold text-muted">
              {tr(lang, 'Total Entries', 'మొత్తం రికార్డులు', 'कुल प्रविष्टियां')}
            </span>
          </div>
          <p className="text-xl font-extrabold text-primary-text">{transactions.length} {tr(lang, 'Records', 'రికార్డులు', 'रिकॉर्ड')}</p>
        </div>
      </div>

      {/* ─── FILTERS & SEARCH BAR ─── */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-forest/8 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={tr(
                lang,
                'Search description, category, or amount...',
                'వివరణ, వర్గం లేదా మొత్తాన్ని శోధించండి...',
                'विवरण, श्रेणी या राशि खोजें...'
              )}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-cream border border-forest/10 text-sm font-medium text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary-text text-xs"
              >
                {tr(lang, 'Clear', 'క్లియర్', 'साफ़ करें')}
              </button>
            )}
          </div>

          {/* Type Filter Buttons */}
          <div className="flex items-center gap-1.5 w-full md:w-auto overflow-x-auto">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                typeFilter === 'all'
                  ? 'bg-forest text-white shadow-sm'
                  : 'bg-cream text-muted hover:text-primary-text'
              }`}
            >
              {tr(lang, 'All', 'అన్నీ', 'सभी')}
            </button>
            <button
              onClick={() => setTypeFilter('income')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                typeFilter === 'income'
                  ? 'bg-forest text-white shadow-sm'
                  : 'bg-cream text-muted hover:text-primary-text'
              }`}
            >
              {tr(lang, '+ Income', '+ ఆదాయం', '+ आय')}
            </button>
            <button
              onClick={() => setTypeFilter('expense')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                typeFilter === 'expense'
                  ? 'bg-forest text-white shadow-sm'
                  : 'bg-cream text-muted hover:text-primary-text'
              }`}
            >
              {tr(lang, '- Expense', '- ఖర్చు', '- खर्च')}
            </button>
          </div>
        </div>

        {/* Secondary filters (Category & Date) */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-forest/5 text-xs">
          <span className="text-muted font-semibold">{tr(lang, 'Category:', 'వర్గం:', 'श्रेणी:')}</span>
          {categories.slice(0, 7).map(cat => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                categoryFilter === cat
                  ? 'bg-teal text-white'
                  : 'bg-cream text-muted hover:bg-forest/5'
              }`}
            >
              {cat === 'all' ? tr(lang, 'All Categories', 'అన్ని వర్గాలు', 'सभी श्रेणियां') : cat}
            </button>
          ))}

          <div className="flex-1" />

          {/* Date quick filter */}
          <div className="flex items-center gap-1">
            <Calendar size={13} className="text-muted" />
            <select
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="bg-cream border border-forest/10 rounded-lg px-2 py-1 text-xs text-primary-text font-semibold focus:outline-none"
            >
              <option value="all">{tr(lang, 'All Dates', 'అన్ని తేదీలు', 'सभी तिथियां')}</option>
              <option value="today">{tr(lang, 'Today Only', 'ఈ రోజు మాత్రమే', 'केवल आज')}</option>
            </select>
          </div>
        </div>
      </div>

      {/* ─── TRANSACTION LEDGER TABLE ─── */}
      <div className="bg-white rounded-3xl border border-forest/8 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-forest/8 flex items-center justify-between">
          <span className="text-xs font-bold uppercase text-muted tracking-wider">
            Showing {filtered.length} of {transactions.length} Transactions
          </span>
          <span className="text-xs font-semibold text-teal flex items-center gap-1">
            <CheckCircle2 size={13} />
            <span>Digital Audit Trail</span>
          </span>
        </div>

        <div className="divide-y divide-forest/5">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-muted text-sm">
              <p>No transactions match your search filter.</p>
              <button
                onClick={() => {
                  setTypeFilter('all');
                  setCategoryFilter('all');
                  setSearchQuery('');
                  setDateFilter('all');
                }}
                className="mt-2 text-xs font-bold text-forest hover:underline"
              >
                Reset all filters
              </button>
            </div>
          ) : (
            filtered.map((txn, idx) => (
              <motion.div
                key={txn.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: Math.min(idx * 0.02, 0.3) }}
                className="p-4 sm:px-6 flex items-center justify-between hover:bg-cream/40 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      txn.type === 'income'
                        ? 'bg-success/10 text-success'
                        : 'bg-error/10 text-error'
                    }`}
                  >
                    {txn.type === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-primary-text">
                      {txn.description}
                    </h4>
                    <p className="text-xs text-muted mt-0.5">
                      {txn.descriptionLocal}
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-muted">
                      <span>{txn.date}</span>
                      <span>•</span>
                      <span className="px-2 py-0.5 rounded bg-cream font-semibold text-primary-text">
                        {txn.category}
                      </span>
                      <span>•</span>
                      <span className="px-2 py-0.5 rounded bg-cream font-bold text-teal">
                        {txn.method.toUpperCase()}
                      </span>
                      {txn.syncStatus === 'pending' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-[10px]">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                          <span>Waiting to sync</span>
                        </span>
                      ) : (
                        <span className="hidden sm:inline-flex items-center gap-0.5 text-green-700 text-[10px]">
                          <Check size={11} /> Synced
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-lg font-black ${
                      txn.type === 'income' ? 'text-success' : 'text-error'
                    }`}
                  >
                    {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* ─── MANUAL ADD TRANSACTION MODAL ─── */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />

            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border border-forest/10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-forest/8 mb-4">
                <h3 className="font-bold text-lg text-primary-text">
                  {tr(lang, 'Add New Transaction', 'కొత్త లావాదేవీని జోడించండి', 'नया लेन-देन जोड़ें')}
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-muted hover:text-primary-text"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleManualSave} className="space-y-4">
                {/* Income / Expense Toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormType('income');
                      setFormCategory('Sales');
                    }}
                    className={`py-3 rounded-2xl font-bold text-sm border-2 transition-all ${
                      formType === 'income'
                        ? 'border-success bg-success/10 text-success'
                        : 'border-forest/10 bg-white text-muted'
                    }`}
                  >
                    {tr(lang, '+ Income', '+ ఆదాయం', '+ आय')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormType('expense');
                      setFormCategory('Feed');
                    }}
                    className={`py-3 rounded-2xl font-bold text-sm border-2 transition-all ${
                      formType === 'expense'
                        ? 'border-error bg-error/10 text-error'
                        : 'border-forest/10 bg-white text-muted'
                    }`}
                  >
                    {tr(lang, '- Expense', '- ఖర్చు', '- खर्च')}
                  </button>
                </div>

                {/* Amount */}
                <div>
                  <label className="text-xs font-bold text-primary-text block mb-1">
                    {tr(lang, 'Amount (₹)', 'మొత్తం (₹)', 'राशि (₹)')}
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 2500"
                    value={formAmount}
                    onChange={e => setFormAmount(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-cream border border-forest/10 text-xl font-black text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-bold text-primary-text block mb-1">
                    {tr(lang, 'Description', 'వివరణ', 'विवरण')}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={tr(
                      lang,
                      'e.g. Milk sale to dairy plant',
                      'ఉదాహరణ: పాల అమ్మకాలు',
                      'उदा. डेयरी में दूध की बिक्री'
                    )}
                    value={formDesc}
                    onChange={e => setFormDesc(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-cream border border-forest/10 text-sm font-medium text-primary-text focus:outline-none focus:ring-2 focus:ring-forest/30"
                  />
                </div>

                {/* Category & Payment Method */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-primary-text block mb-1">
                      {tr(lang, 'Category', 'వర్గం', 'श्रेणी')}
                    </label>
                    <select
                      value={formCategory}
                      onChange={e => setFormCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-cream border border-forest/10 text-xs font-semibold text-primary-text focus:outline-none"
                    >
                      <option value="Sales">{tr(lang, 'Sales', 'అమ్మకాలు', 'बिक्री')}</option>
                      <option value="Feed">{tr(lang, 'Feed', 'మేత', 'चारा')}</option>
                      <option value="Labour">{tr(lang, 'Labour', 'కూలీ', 'मजदूरी')}</option>
                      <option value="Utilities">{tr(lang, 'Utilities', 'యుటిలిటీలు', 'उपयोगिताएं')}</option>
                      <option value="Healthcare">{tr(lang, 'Healthcare', 'వైద్యం', 'स्वास्थ्य')}</option>
                      <option value="Transport">{tr(lang, 'Transport', 'రవాణా', 'परिवहन')}</option>
                      <option value="Other">{tr(lang, 'Other', 'ఇతర', 'अन्य')}</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-primary-text block mb-1">
                      {tr(lang, 'Payment Mode', 'చెల్లింపు విధానం', 'भुगतान का तरीका')}
                    </label>
                    <select
                      value={formMethod}
                      onChange={e => setFormMethod(e.target.value as any)}
                      className="w-full px-3 py-2.5 rounded-xl bg-cream border border-forest/10 text-xs font-semibold text-primary-text focus:outline-none"
                    >
                      <option value="cash">{tr(lang, 'Cash', 'నగదు', 'नकद')}</option>
                      <option value="upi">{tr(lang, 'UPI', 'యూపీఐ (UPI)', 'यूपीआई (UPI)')}</option>
                      <option value="bank">{tr(lang, 'Bank Transfer', 'బ్యాంకు బదిలీ', 'बैंक ट्रांसफर')}</option>
                    </select>
                  </div>
                </div>

                {/* Or switch to voice */}
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddModal(false);
                      setShowVoiceModal(true);
                    }}
                    className="w-full py-2.5 rounded-xl bg-teal/10 text-teal text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-teal/20 transition-colors"
                  >
                    <Mic size={14} />
                    <span>{tr(lang, 'Or speak this transaction', 'లేదా మాట్లాడి నమోదు చేయండి', 'या बोलकर दर्ज करें')}</span>
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-forest text-white font-bold rounded-2xl shadow-lg shadow-forest/20 hover:bg-forest-light transition-all text-sm"
                >
                  {tr(lang, 'Save to Khata', 'ఖాతాలో భద్రపరచండి', 'खाते में सुरक्षित करें')}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ─── VOICE TRANSACTION MODAL ─── */}
      <VoiceTransactionModal
        isOpen={showVoiceModal}
        onClose={() => setShowVoiceModal(false)}
        onConfirmSave={handleVoiceSave}
        language={lang}
      />
    </div>
  );
}
