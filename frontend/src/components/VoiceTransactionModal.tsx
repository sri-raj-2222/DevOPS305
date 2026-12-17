import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic, MicOff, Check, X, Edit3, CheckCircle2,
  TrendingUp, TrendingDown, Sparkles, AlertTriangle,
  Keyboard, RefreshCw, Volume2, ShieldCheck, ArrowRight,
  Plus, Trash2, HelpCircle,
} from 'lucide-react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { extractTransactionsFromSpeech, type ExtractedTransaction } from '../utils/transactionNLP';
import { extractTransactionsFromAPI } from '../services/geminiChatService';
import WaveformVisualizer from './WaveformVisualizer';
import MicrophonePermissionHelp from './MicrophonePermissionHelp';
import { getNetworkMode } from '../data/networkStore';
import type { Transaction, Language } from '../types';
import { tr } from '../utils/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirmSave: (txns: Transaction[]) => void;
  language?: Language;
}

type TabMode = 'voice' | 'manual';
type ModalStep = 'speak' | 'review' | 'success';

export default function VoiceTransactionModal({
  isOpen,
  onClose,
  onConfirmSave,
  language = 'te',
}: Props) {
  const [activeTab, setActiveTab] = useState<TabMode>('voice');
  const [step, setStep] = useState<ModalStep>('speak');
  const [editableTranscript, setEditableTranscript] = useState('');
  const [extractedItems, setExtractedItems] = useState<ExtractedTransaction[]>([]);
  const [showPermissionHelp, setShowPermissionHelp] = useState(false);

  // Manual fallback inputs
  const [manualType, setManualType] = useState<'income' | 'expense'>('income');
  const [manualAmount, setManualAmount] = useState('');
  const [manualDesc, setManualDesc] = useState('');
  const [manualCategory, setManualCategory] = useState('Sales');
  const [manualMethod, setManualMethod] = useState<'cash' | 'upi' | 'bank'>('cash');

  const {
    isSupported,
    isListening,
    interimTranscript,
    finalTranscript,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
    error,
    errorCode,
    permissionStatus,
    state,
  } = useSpeechRecognition({
    language: `${language}-IN`,
  });

  // Sync speech recognition text with editable field
  useEffect(() => {
    if (transcript) {
      setEditableTranscript(transcript);
    }
  }, [transcript]);

  // Show permission help if permission denied or audio error
  useEffect(() => {
    if (errorCode === 'not-allowed' || permissionStatus === 'denied' || errorCode === 'audio-capture') {
      setShowPermissionHelp(true);
    }
  }, [errorCode, permissionStatus]);

  // Reset modal state when opened
  useEffect(() => {
    if (isOpen) {
      setStep('speak');
      setEditableTranscript('');
      setExtractedItems([]);
      resetTranscript();
      setShowPermissionHelp(false);

      // Check if offline
      if (getNetworkMode() === 'offline' || !navigator.onLine) {
        setActiveTab('manual');
      } else {
        setActiveTab('voice');
      }
    }
  }, [isOpen, resetTranscript]);

  // Parse transcript and advance to review step
  const handleProcessTranscript = async () => {
    if (!editableTranscript.trim()) return;
    
    // Try server-side AI extraction first
    let extracted = await extractTransactionsFromAPI(editableTranscript, language === 'en' ? 'en' : 'te');
    
    // Fall back to robust local regex parser if server is offline or empty
    if (!extracted || extracted.length === 0) {
      extracted = extractTransactionsFromSpeech(editableTranscript, language === 'en' ? 'en' : 'te');
    }
    
    setExtractedItems(extracted);
    setStep('review');
  };

  // Add a manual item from the manual tab or review tab
  const handleAddManualItem = () => {
    const amount = parseFloat(manualAmount);
    if (isNaN(amount) || amount <= 0 || !manualDesc.trim()) return;

    const newItem: ExtractedTransaction = {
      id: `manual_${Date.now()}`,
      type: manualType,
      amount,
      description: manualDesc,
      descriptionLocal: manualDesc,
      category: manualCategory as any,
      method: manualMethod,
      confidence: 1.0,
    };

    setExtractedItems([newItem]);
    setStep('review');
    setManualAmount('');
    setManualDesc('');
  };

  // Update item in review step
  const handleUpdateItem = (index: number, field: keyof ExtractedTransaction, value: any) => {
    setExtractedItems(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Delete item from review list
  const handleDeleteItem = (index: number) => {
    setExtractedItems(prev => prev.filter((_, i) => i !== index));
  };

  // Explicit user confirmation before saving
  const handleFinalConfirmSave = () => {
    if (extractedItems.length === 0) return;

    const today = new Date().toISOString().split('T')[0];
    const isOffline = getNetworkMode() === 'offline' || !navigator.onLine;

    const formattedTxns: Transaction[] = extractedItems.map((item, idx) => ({
      id: `txn_${Date.now()}_${idx}`,
      date: today,
      description: item.description,
      descriptionLocal: item.descriptionLocal,
      amount: item.amount,
      type: item.type,
      category: item.category,
      method: item.method,
      verified: true,
      syncStatus: isOffline ? 'pending' : 'synced',
    }));

    setStep('success');
    setTimeout(() => {
      onConfirmSave(formattedTxns);
      onClose();
    }, 1200);
  };

  if (!isOpen) return null;

  const samplePhrases = [
    {
      label: 'English',
      text: 'Today I earned two thousand five hundred rupees from milk and spent eight hundred rupees on cattle feed.',
    },
    {
      label: 'Telugu (తెలుగు)',
      text: 'ఈరోజు పాలు అమ్మి రెండు వేల ఐదు వందల రూపాయలు వచ్చాయి, పశువుల మేతకు ఎనిమిది వందలు ఖర్చయ్యాయి.',
    },
    {
      label: 'Hindi (हिंदी)',
      text: 'आज दूध बेचकर ढाई हजार रुपये मिले और पशुओं के चारे पर आठ सौ रुपये खर्च हुए।',
    },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={step === 'success' ? undefined : onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 16 }}
          className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border border-forest/10 max-h-[92vh] overflow-y-auto space-y-5 text-xs z-10"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-forest/8">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-forest/10 flex items-center justify-center text-forest font-black text-lg">
                <Mic size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-primary-text">
                  {tr(language, 'Voice Transaction Entry', 'వాయిస్ లావాదేవీ నమోదు', 'आवाज़ से लेन-देन दर्ज करें')}
                </h3>
                <p className="text-muted text-[11px]">
                  {tr(
                    language,
                    'Speak naturally to record income & expenses',
                    'మాట్లాడి ఆదాయం మరియు ఖర్చులను నమోదు చేయండి',
                    'आय और व्यय दर्ज करने के लिए बोलें'
                  )}
                </p>
              </div>
            </div>

            {step !== 'success' && (
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-muted hover:text-primary-text transition-colors"
                aria-label="Close"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Mode Switcher: Voice vs Type Instead */}
          {step === 'speak' && (
            <div className="flex items-center p-1 bg-cream rounded-2xl border border-forest/8 text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveTab('voice')}
                className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'voice' ? 'bg-forest text-white shadow-xs' : 'text-muted hover:text-primary-text'
                }`}
              >
                <Mic size={14} />
                <span>{tr(language, 'Microphone (Voice)', 'వాయిస్ మైక్ (Voice)', 'माइक (आवाज़)')}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('manual')}
                className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'manual' ? 'bg-forest text-white shadow-xs' : 'text-muted hover:text-primary-text'
                }`}
              >
                <Keyboard size={14} />
                <span>{tr(language, 'Type Instead', 'టైప్ చేయండి', 'टाइप करें')}</span>
              </button>
            </div>
          )}

          {/* ─── STEP 1: SPEAK MODE ─── */}
          {step === 'speak' && activeTab === 'voice' && (
            <div className="space-y-4">
              {/* Permission Help Alert (if triggered) */}
              {showPermissionHelp && (
                <MicrophonePermissionHelp
                  language={language === 'en' ? 'en' : 'te'}
                  onDismiss={() => setShowPermissionHelp(false)}
                />
              )}

              {/* Error Message */}
              {error && !showPermissionHelp && (
                <div className="p-3 bg-red-50 rounded-2xl border border-red-200 text-error flex items-start gap-2 text-xs">
                  <AlertTriangle size={16} className="shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Recognition Issue</span>
                    <p className="text-[11px] leading-snug">{error}</p>
                  </div>
                </div>
              )}

              {/* Central Animated Mic & Waveform */}
              <div className="flex flex-col items-center justify-center p-6 bg-cream/40 rounded-3xl border border-forest/8 space-y-3">
                <button
                  type="button"
                  onClick={isListening ? stopListening : startListening}
                  className={`w-20 h-20 rounded-full flex items-center justify-center text-white shadow-xl transition-all ${
                    isListening
                      ? 'bg-teal shadow-teal/40 scale-105 animate-pulse'
                      : 'bg-forest hover:bg-forest-light'
                  }`}
                  aria-label={isListening ? 'Stop listening' : 'Start speaking'}
                >
                  {isListening ? <MicOff size={32} /> : <Mic size={32} />}
                </button>

                <p className="font-extrabold text-sm text-primary-text">
                  {isListening
                    ? tr(language, 'Listening... Speak naturally', 'వింటున్నాము... మాట్లాడండి', 'सुन रहे हैं... बोलिए')
                    : tr(language, 'Tap microphone to speak', 'మాట్లాడటానికి మైక్ నొక్కండి', 'बोलने के लिए माइक दबाएं')}
                </p>

                {/* Animated Waveform only when active */}
                <div className="w-full max-w-xs">
                  <WaveformVisualizer isActive={isListening} />
                </div>
              </div>

              {/* Live Recognized Transcript Area */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-primary-text text-[11px] uppercase tracking-wider">
                    {tr(language, 'Recognized Speech (Editable):', 'గుర్తించిన మాటలు (ఎడిట్ చేయవచ్చు):', 'पहचानी गई आवाज़ (संपादित करें):')}
                  </label>
                  {editableTranscript && (
                    <button
                      type="button"
                      onClick={() => setEditableTranscript('')}
                      className="text-[10px] text-muted hover:text-error"
                    >
                      {tr(language, 'Clear', 'క్లియర్', 'साफ़ करें')}
                    </button>
                  )}
                </div>

                <textarea
                  rows={3}
                  value={editableTranscript}
                  onChange={e => setEditableTranscript(e.target.value)}
                  placeholder={tr(
                    language,
                    'e.g. Today I earned 2500 rupees from milk and spent 800 rupees on cattle feed...',
                    'ఉదాహరణ: ఈరోజు పాలు అమ్మి ₹2,500 వచ్చాయి, పశువుల మేతకు ₹800 ఖర్చయ్యాయి...',
                    'उदाहरण: आज दूध बेचकर 2500 रुपये मिले और चारे पर 800 रुपये खर्च हुए...'
                  )}
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-cream border border-forest/15 text-primary-text font-medium text-xs focus:outline-none focus:ring-2 focus:ring-forest/30 transition-all leading-relaxed"
                />

                {interimTranscript && isListening && (
                  <p className="text-[11px] text-teal font-semibold italic flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-teal animate-ping" />
                    <span>{interimTranscript}</span>
                  </p>
                )}
              </div>

              {/* Sample Competition Test Phrases */}
              <div className="p-3 bg-cream/70 rounded-2xl border border-forest/8 space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-muted block">
                  {tr(language, 'Demo Test Phrases (Click to try):', 'పరీక్షించడానికి ఉదాహరణ వాక్యాలు:', 'परीक्षण हेतु उदाहरण वाक्य:')}
                </span>
                <div className="space-y-1">
                  {samplePhrases.map((phrase, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setEditableTranscript(phrase.text);
                      }}
                      className="w-full text-left p-1.5 rounded-xl bg-white border border-forest/10 hover:border-forest/30 text-[11px] text-primary-text truncate font-medium transition-colors"
                    >
                      <strong className="text-forest">{phrase.label}:</strong> {phrase.text}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center gap-2">
                <button
                  type="button"
                  disabled={!editableTranscript.trim()}
                  onClick={handleProcessTranscript}
                  className="w-full py-3 rounded-2xl bg-forest text-white font-extrabold text-xs hover:bg-forest-light transition-all shadow-md shadow-forest/20 disabled:opacity-40 flex items-center justify-center gap-1.5"
                >
                  <Sparkles size={14} />
                  <span>{tr(language, 'Extract & Preview Transactions', 'లావాదేవీలను సంగ్రహించండి', 'लेन-देन निकालें और पूर्वावलोकन करें')}</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}

          {/* ─── STEP 1: TYPE INSTEAD (MANUAL FALLBACK) ─── */}
          {step === 'speak' && activeTab === 'manual' && (
            <div className="space-y-3">
              <div className="p-3 bg-teal/5 rounded-2xl border border-teal/20 text-teal text-[11px] leading-relaxed">
                <strong>{tr(language, 'Manual Entry Mode:', 'మాన్యువల్ ఎంట్రీ మోడ్:', 'मैन्युअल एंट्री मोड:')}</strong>{' '}
                {tr(
                  language,
                  'You can directly type income and expenses without using the microphone.',
                  'మైక్రోఫోన్ లేకుండా నేరుగా లెక్కలను ఇక్కడ నమోదు చేయవచ్చు.',
                  'माइक के बिना सीधे आय और व्यय यहाँ टाइप कर सकते हैं।'
                )}
              </div>

              {/* Type Switcher */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setManualType('income')}
                  className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
                    manualType === 'income'
                      ? 'bg-green-100 text-green-900 border border-green-300 shadow-xs'
                      : 'bg-cream text-muted border border-forest/10'
                  }`}
                >
                  <TrendingUp size={14} className="text-green-700" />
                  <span>{tr(language, 'Income (+)', 'ఆదాయం (+)', 'आय (+)')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setManualType('expense')}
                  className={`py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
                    manualType === 'expense'
                      ? 'bg-red-100 text-red-900 border border-red-300 shadow-xs'
                      : 'bg-cream text-muted border border-forest/10'
                  }`}
                >
                  <TrendingDown size={14} className="text-error" />
                  <span>{tr(language, 'Expense (-)', 'ఖర్చు (-)', 'खर्च (-)')}</span>
                </button>
              </div>

              {/* Amount */}
              <div>
                <label className="font-bold text-primary-text block mb-1">
                  {tr(language, 'Amount (₹) *', 'మొత్తం (₹) *', 'राशि (₹) *')}
                </label>
                <input
                  type="number"
                  value={manualAmount}
                  onChange={e => setManualAmount(e.target.value)}
                  placeholder="e.g. 2500"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-black text-sm focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>

              {/* Description */}
              <div>
                <label className="font-bold text-primary-text block mb-1">
                  {tr(language, 'Description *', 'వివరణ *', 'विवरण *')}
                </label>
                <input
                  type="text"
                  value={manualDesc}
                  onChange={e => setManualDesc(e.target.value)}
                  placeholder={
                    manualType === 'income'
                      ? tr(language, 'e.g. Milk sales to dairy center', 'ఉదాహరణ: పాల అమ్మకాలు', 'उदा. दूध की बिक्री')
                      : tr(language, 'e.g. Cattle feed purchase', 'ఉదాహరణ: పశువుల మేత కొనుగోలు', 'उदा. चारा खरीद')
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-forest/10 font-semibold focus:outline-none focus:ring-2 focus:ring-forest/30"
                />
              </div>

              {/* Category & Method */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-primary-text block mb-1">
                    {tr(language, 'Category', 'వర్గం', 'श्रेणी')}
                  </label>
                  <select
                    value={manualCategory}
                    onChange={e => setManualCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-bold focus:outline-none"
                  >
                    <option value="Sales">{tr(language, 'Sales', 'అమ్మకాలు', 'बिक्री')}</option>
                    <option value="Feed">{tr(language, 'Feed', 'మేత', 'चारा')}</option>
                    <option value="Maintenance">{tr(language, 'Maintenance', 'నిర్వహణ', 'रखरखाव')}</option>
                    <option value="Labour">{tr(language, 'Labour', 'కూలీ', 'मजदूरी')}</option>
                    <option value="Transport">{tr(language, 'Transport', 'రవాణా', 'परिवहन')}</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-primary-text block mb-1">
                    {tr(language, 'Payment Method', 'చెల్లింపు విధానం', 'भुगतान का तरीका')}
                  </label>
                  <select
                    value={manualMethod}
                    onChange={e => setManualMethod(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-cream border border-forest/10 font-bold focus:outline-none"
                  >
                    <option value="cash">{tr(language, 'Cash', 'నగదు', 'नकद')}</option>
                    <option value="upi">{tr(language, 'UPI', 'యూపీఐ (UPI)', 'यूपीआई (UPI)')}</option>
                    <option value="bank">{tr(language, 'Bank Transfer', 'బ్యాంకు బదిలీ', 'बैंक ट्रांसफर')}</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={!manualAmount || !manualDesc.trim()}
                onClick={handleAddManualItem}
                className="w-full py-3 rounded-2xl bg-forest text-white font-extrabold text-xs hover:bg-forest-light transition-all shadow-md disabled:opacity-40"
              >
                {tr(language, 'Preview & Save', 'సమీక్షించి సేవ్ చేయండి', 'पूर्वावलोकन और सुरक्षित करें')}
              </button>
            </div>
          )}

          {/* ─── STEP 2: REVIEW & EXPLICIT CONFIRMATION ─── */}
          {step === 'review' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-forest/8">
                <span className="font-extrabold text-primary-text text-sm">
                  {tr(language, 'Review Extracted Transactions', 'లావాదేవీల సమీక్ష & నిర్ధారణ', 'पहचाने गए लेन-देन की समीक्षा')}
                </span>
                <span className="px-2 py-0.5 rounded bg-forest/10 text-forest text-[10px] font-black">
                  {extractedItems.length} {tr(language, 'Detected', 'నమోదులు', 'प्रविष्टियां')}
                </span>
              </div>

              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {extractedItems.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      item.type === 'income'
                        ? 'bg-green-50/60 border-green-200'
                        : 'bg-red-50/60 border-red-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold ${
                            item.type === 'income' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
                          }`}
                        >
                          {item.type === 'income' ? '+' : '-'}
                        </div>
                        <div>
                          <input
                            type="text"
                            value={item.description}
                            onChange={e => handleUpdateItem(idx, 'description', e.target.value)}
                            className="font-bold text-xs bg-transparent border-b border-transparent hover:border-forest/20 focus:border-forest focus:outline-none text-primary-text w-full"
                          />
                          <span className="text-[10px] text-muted block">{item.category} • {item.method.toUpperCase()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <span className="text-xs font-black block">
                            ₹
                            <input
                              type="number"
                              value={item.amount}
                              onChange={e => handleUpdateItem(idx, 'amount', parseFloat(e.target.value) || 0)}
                              className="font-black text-sm bg-transparent border-b border-transparent hover:border-forest/20 focus:border-forest focus:outline-none w-20 text-right"
                            />
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteItem(idx)}
                          className="text-muted hover:text-error p-1"
                          title="Delete item"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Verification Notice */}
              <div className="p-3 bg-cream/70 rounded-2xl border border-forest/10 flex items-center gap-2 text-[11px] text-muted">
                <ShieldCheck size={16} className="text-teal shrink-0" />
                <span>
                  {tr(
                    language,
                    'Transactions will only be saved to your ledger upon your explicit confirmation.',
                    'మీరు నిర్ధారించే వరకు లావాదేవీలు ఖాటాలో సేవ్ చేయబడవు.',
                    'आपके स्पष्ट सत्यापन के बाद ही लेन-देन खाते में सुरक्षित किए जाएंगे।'
                  )}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-forest/8">
                <button
                  type="button"
                  onClick={() => setStep('speak')}
                  className="py-2.5 bg-cream border border-forest/15 rounded-2xl font-bold text-primary-text hover:bg-forest/5 transition-colors"
                >
                  {tr(language, 'Edit / Re-speak', 'మళ్లీ మాట్లాడండి', 'पुनः बोलें / संपादित करें')}
                </button>
                <button
                  type="button"
                  disabled={extractedItems.length === 0}
                  onClick={handleFinalConfirmSave}
                  className="py-2.5 bg-forest text-white rounded-2xl font-extrabold text-xs hover:bg-forest-light transition-all shadow-md shadow-forest/20 flex items-center justify-center gap-1.5 disabled:opacity-40"
                >
                  <Check size={14} />
                  <span>{tr(language, 'Confirm & Save', 'నిర్ధారించి సేవ్ చేయండి', 'सत्यापित करें और सुरक्षित करें')}</span>
                </button>
              </div>
            </div>
          )}

          {/* ─── STEP 3: SUCCESS ANIMATION ─── */}
          {step === 'success' && (
            <div className="py-8 flex flex-col items-center justify-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-green-100 text-green-700 flex items-center justify-center shadow-lg shadow-green-100">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="text-lg font-black text-primary-text">
                {tr(language, 'Transactions Saved Successfully!', 'లావాదేవీలు విజయవంతంగా నమోదయ్యాయి!', 'लेन-देन सफलतापूर्वक सुरक्षित किया गया!')}
              </h3>
              <p className="text-xs text-muted max-w-xs">
                {tr(
                  language,
                  'Your business ledger and financial health passport have been updated.',
                  'మీ వ్యాపార ఖాటా మరియు డ్యాష్‌బోర్డ్ లెక్కలు అప్‌డేట్ చేయబడ్డాయి.',
                  'आपका बहीखाता और वित्तीय स्वास्थ्य पासपोर्ट अपडेट कर दिया गया है।'
                )}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
