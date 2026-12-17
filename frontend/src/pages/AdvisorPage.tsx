import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Bot, User, Lightbulb,
  Calculator, FileText, Database, ArrowRight, Volume2,
  VolumeX, Mic, MicOff, AlertTriangle, CheckCircle2,
  ChevronRight, HelpCircle,
  MessageSquare, Globe, Languages, Copy, Check, RotateCcw,
  Square, ShieldAlert, Sparkles, AlertCircle, RefreshCw,
} from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import SpeakerButton from '../components/SpeakerButton';
import WaveformVisualizer from '../components/WaveformVisualizer';
import {
  sendChatMessage,
  translateChatMessage,
  type ChatMessage,
  type ChatCalculation,
  type ChatStructuredResponse,
} from '../services/geminiChatService';
import type { Language } from '../types';

export default function AdvisorPage() {
  const navigate = useNavigate();
  const outletCtx = useOutletContext<{ language?: Language; setLanguage?: (l: Language) => void }>();
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('arthsaarthi_lang') as Language;
    return (saved === 'en' || saved === 'te' || saved === 'hi') ? saved : (outletCtx?.language || 'te');
  });

  useEffect(() => {
    if (outletCtx?.language) {
      setLang(outletCtx.language);
    }
  }, [outletCtx?.language]);

  const changeGlobalLanguage = (newLang: Language) => {
    setLang(newLang);
    if (outletCtx?.setLanguage) {
      outletCtx.setLanguage(newLang);
    } else {
      localStorage.setItem('arthsaarthi_lang', newLang);
      window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: newLang }));
    }
  };

  // Cleanup speech and active requests on unmount
  useEffect(() => {
    return () => {
      stopGlobal();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Multi-turn conversation state
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_001',
      role: 'user',
      content: 'Can I safely take a loan to buy another cow?',
      contentLocal: 'మరొక ఆవును కొనడానికి నేను సురక్షితంగా రుణం తీసుకోవచ్చా?',
      timestamp: '10:14 AM',
    },
    {
      id: 'msg_002',
      role: 'assistant',
      content: 'Based on your average monthly profit of ₹17,350, a new EMI may be manageable, but it depends on the loan amount and interest rate.',
      contentLocal: 'మీ సగటు నెలవారీ లాభం ₹17,350 ఆధారంగా, కొత్త EMI భరించదగినదే కావచ్చు, అయితే ఇది లోన్ మొత్తం మరియు వడ్డీ రేటుపై ఆధారపడి ఉంటుంది.',
      timestamp: '10:15 AM',
      calculations: [
        { label: 'Average Monthly Profit', value: '₹17,350', detail: 'Revenue ₹46,800 - Expenses ₹29,450' },
        { label: 'Existing Monthly EMI', value: '₹2,000', detail: 'Local micro-dairy loan' },
        { label: 'Proposed Example EMI', value: '₹5,000', detail: '₹1,00,000 @ 12% for 24 months' },
        { label: 'Remaining Cash Surplus', value: '₹10,350', detail: 'Post-EMI household buffer' },
      ],
      assumptions: [
        'Assumes standard 12% p.a. interest over 24-month tenure',
        'Assumes milk production adds +10 to 12 Litres/day (+₹8,000 revenue)',
        'Assumes additional feed cost of ~₹3,500/month',
      ],
      evidenceUsed: [
        '14 verified khata entries (August 2026)',
        '6-month rolling revenue series',
        '₹17,350 verified net profit',
        'PM MUDRA Shishu collateral rules',
      ],
      suggestedActions: [
        'Test customized loan terms in the Loan Simulator',
        'Upload Udyam MSME certificate to unlock 35% subsidy',
      ],
      warnings: [
        'Under a 20% revenue stress shock, monthly cash buffer reduces to ₹990.',
      ],
      followUpQuestions: [
        'What loan amount and repayment period are you considering?',
        'Do you already have a quotation for the milch cow purchase?',
      ],
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showMobileEvidence, setShowMobileEvidence] = useState(false);
  const [translatingMsgId, setTranslatingMsgId] = useState<string | null>(null);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [activeEvidenceMsg, setActiveEvidenceMsg] = useState<ChatMessage | null>(() => messages[1]);

  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Real Speech Recognition Hook
  const {
    isSupported: isSpeechSupported,
    isListening,
    transcript,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition({
    language: `${lang}-IN`,
  });

  const toggleMic = () => {
    if (isListening) {
      stopListening();
    } else {
      resetTranscript();
      setInput('');
      startListening();
    }
  };

  // Real Text-to-Speech Hook
  const {
    isSpeaking: isGlobalSpeaking,
    speak: speakGlobal,
    stop: stopGlobal,
  } = useTextToSpeech({
    defaultLanguage: `${lang}-IN`,
  });

  useEffect(() => {
    if (transcript && isListening) {
      setInput(transcript);
    }
  }, [transcript, isListening]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Keep latest assistant evidence updated
  useEffect(() => {
    const latestBotMsg = [...messages].reverse().find(m => m.role === 'assistant');
    if (latestBotMsg) {
      setActiveEvidenceMsg(latestBotMsg);
    }
  }, [messages]);

  const suggestedQuestions = [
    {
      en: 'Am I making enough profit?',
      te: 'నేను తగినంత లాభం పొందుతున్నానా?',
    },
    {
      en: 'Which expense increased this month?',
      te: 'ఈ నెలలో ఏ ఖర్చు పెరిగింది?',
    },
    {
      en: 'Can I afford a ₹5,000 monthly EMI?',
      te: 'నేను నెలకు ₹5,000 EMI చెల్లించగలనా?',
    },
    {
      en: 'Which documents am I missing?',
      te: 'నా దగ్గర ఏ పత్రాలు లేవు?',
    },
    {
      en: 'Which schemes can support expansion?',
      te: 'వ్యాపార విస్తరణకు ఏ పథకాలు సహాయపడతాయి?',
    },
  ];

  // ─── SEND MESSAGE VIA SERVER-SIDE GEMINI API ───
  const handleSend = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    setErrorMessage(null);
    const userMsgId = `msg_${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      content: trimmed,
      contentLocal: trimmed,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput('');
    setIsLoading(true);

    // Abort controller for cancellation
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      // Format history for server payload
      const historyPayload = updatedHistory.slice(-10).map(m => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp,
      }));

      const response: ChatStructuredResponse = await sendChatMessage(
        {
          message: trimmed,
          conversationHistory: historyPayload,
          preferredLanguage: lang,
          userProfile: {
            name: 'Lakshmi Devi',
            town: 'Rajahmundry',
            district: 'East Godavari',
            state: 'Andhra Pradesh',
            businessType: 'Dairy Farm & Milk Distribution',
            businessAge: '3 Years',
            workers: 2,
          },
          businessSummary: {
            monthlyRevenue: 46800,
            monthlyExpenses: 29450,
            estimatedProfit: 17350,
            recordConsistency: '86%',
            existingEMI: 2000,
          },
          documentReadiness: {
            verifiedCount: 3,
            totalCount: 5,
            missing: ['Udyam MSME Registration', 'Annual Income Certificate'],
            available: ['Aadhaar Card', 'PAN Card', 'Bank Passbook (6-month)'],
          },
          currentPage: '/advisor',
        },
        controller.signal
      );

      const botMsg: ChatMessage = {
        id: `msg_${Date.now() + 1}`,
        role: 'assistant',
        content: response.answer,
        contentLocal: response.answer,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        calculations: response.calculations,
        assumptions: response.assumptions,
        evidenceUsed: response.evidenceUsed,
        suggestedActions: response.suggestedActions,
        warnings: response.warnings,
        followUpQuestions: response.followUpQuestions,
      };

      setMessages(prev => [...prev, botMsg]);
      setActiveEvidenceMsg(botMsg);
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Chat request was cancelled by user.');
      } else {
        console.error('Chat error:', error);
        setErrorMessage("I couldn't contact the AI service. Please check the connection or try again.");
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleCancelRequest = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const handleClearConversation = () => {
    if (window.confirm(lang === 'te' ? 'సంభాషణను క్లియర్ చేయాలా?' : 'Clear this conversation?')) {
      setMessages([]);
      setActiveEvidenceMsg(null);
      setErrorMessage(null);
      stopGlobal();
    }
  };

  const handleCopy = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedMsgId(msgId);
    setTimeout(() => setCopiedMsgId(null), 2000);
  };

  const handleTranslate = async (msg: ChatMessage, targetLang: 'en' | 'te' | 'hi') => {
    if (translatingMsgId) return;

    // Toggle back to original if already translated to this language
    if (msg.activeTranslationLang === targetLang) {
      setMessages(prev =>
        prev.map(m => (m.id === msg.id ? { ...m, activeTranslationLang: undefined } : m))
      );
      return;
    }

    setTranslatingMsgId(msg.id);
    try {
      const translated = await translateChatMessage(msg.id, msg.content, targetLang);
      setMessages(prev =>
        prev.map(m =>
          m.id === msg.id
            ? {
                ...m,
                translations: { ...(m.translations || {}), [targetLang]: translated },
                activeTranslationLang: targetLang,
              }
            : m
        )
      );
    } finally {
      setTranslatingMsgId(null);
    }
  };

  const getDisplayedText = (msg: ChatMessage) => {
    if (msg.activeTranslationLang && msg.translations?.[msg.activeTranslationLang]) {
      return msg.translations[msg.activeTranslationLang];
    }
    return lang === 'te' && msg.contentLocal ? msg.contentLocal : msg.content;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12">
      {/* ─── TOP HEADER ─── */}
      <div className="bg-white rounded-3xl p-5 border border-forest/8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-forest/10 text-forest flex items-center justify-center font-black">
              <Bot size={18} />
            </div>
            <h1 className="text-2xl font-extrabold text-primary-text">
              {lang === 'te' ? 'అర్థసారథి సలహాదారు (Ask ArthSaarthi)' : 'Ask ArthSaarthi'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-teal/10 text-teal text-[10px] font-extrabold border border-teal/20 flex items-center gap-1">
              <Sparkles size={11} /> Gemini 2.5 Server AI
            </span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            {lang === 'te'
              ? 'మీ నిజమైన ఖాతా రికార్డులు మరియు అధికారిక సమాచారం ఆధారంగా నిపుణుల మార్గదర్శకత్వం.'
              : 'Grounded financial guidance dynamically powered by your verified ledger.'}
          </p>
        </div>

        {/* Header Controls */}
        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          {/* Audio Readout */}
          <button
            onClick={() => {
              if (isGlobalSpeaking) {
                stopGlobal();
              } else {
                const latestBotMsg = [...messages].reverse().find(m => m.role === 'assistant');
                if (latestBotMsg) {
                  const txt = getDisplayedText(latestBotMsg);
                  speakGlobal(txt, `${lang}-IN`);
                }
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              isGlobalSpeaking
                ? 'bg-teal text-white border-teal shadow-sm animate-pulse'
                : 'bg-cream text-muted border-forest/10 hover:text-primary-text'
            }`}
            aria-label="Voice audio readout"
          >
            {isGlobalSpeaking ? <Volume2 size={15} className="animate-pulse" /> : <VolumeX size={15} />}
            <span className="hidden sm:inline">{isGlobalSpeaking ? 'Reading Aloud...' : 'Read Aloud'}</span>
          </button>

          {/* Clear Conversation */}
          <button
            onClick={handleClearConversation}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cream text-muted hover:text-danger border border-forest/10 text-xs font-bold transition-colors"
            title="Clear Chat History"
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline">{lang === 'te' ? 'క్లియర్' : 'Clear'}</span>
          </button>

          {/* Language Toggle */}
          <div className="relative group">
            <button
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-forest/5 hover:bg-forest/10 text-forest text-xs font-bold transition-colors border border-forest/10"
            >
              <Globe size={14} />
              <span>{lang === 'te' ? 'తెలుగు' : lang === 'hi' ? 'हिन्दी' : 'English'}</span>
            </button>
            <div className="hidden group-hover:flex absolute right-0 top-full mt-1 bg-white border border-forest/10 rounded-xl shadow-lg p-1 z-30 min-w-[120px] flex-col space-y-0.5">
              <button
                onClick={() => changeGlobalLanguage('te')}
                className={`px-3 py-1.5 text-left text-xs font-semibold rounded-lg hover:bg-forest/10 ${lang === 'te' ? 'bg-forest/10 text-forest font-bold' : 'text-primary-text'}`}
              >
                తెలుగు (Telugu)
              </button>
              <button
                onClick={() => changeGlobalLanguage('en')}
                className={`px-3 py-1.5 text-left text-xs font-semibold rounded-lg hover:bg-forest/10 ${lang === 'en' ? 'bg-forest/10 text-forest font-bold' : 'text-primary-text'}`}
              >
                English
              </button>
              <button
                onClick={() => changeGlobalLanguage('hi')}
                className={`px-3 py-1.5 text-left text-xs font-semibold rounded-lg hover:bg-forest/10 ${lang === 'hi' ? 'bg-forest/10 text-forest font-bold' : 'text-primary-text'}`}
              >
                हिन्दी (Hindi)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── 3-COLUMN DESKTOP LAYOUT ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* ─── LEFT COLUMN: Suggested Shortcuts & Context (3 cols) ─── */}
        <div className="lg:col-span-3 space-y-4">
          {/* Beneficiary Quick Card */}
          <div className="bg-white rounded-3xl p-4 border border-forest/8 shadow-sm space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-forest/8">
              <div className="w-7 h-7 rounded-xl bg-forest/10 text-forest flex items-center justify-center font-bold text-xs">
                LD
              </div>
              <div>
                <h3 className="text-xs font-bold text-primary-text">Lakshmi Dairy Farm</h3>
                <p className="text-[10px] text-muted">East Godavari, AP • 3 Yrs Vintage</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2 bg-cream/70 rounded-xl border border-forest/5">
                <span className="text-muted text-[10px] block">Monthly Profit</span>
                <span className="font-extrabold text-forest">₹17,350</span>
              </div>
              <div className="p-2 bg-cream/70 rounded-xl border border-forest/5">
                <span className="text-muted text-[10px] block">Consistency</span>
                <span className="font-extrabold text-teal">86% Grade</span>
              </div>
            </div>
          </div>

          {/* Suggested Questions */}
          <div className="bg-white rounded-3xl p-4 border border-forest/8 shadow-sm space-y-2.5">
            <div className="flex items-center gap-2 text-primary-text font-bold text-xs">
              <Lightbulb size={15} className="text-saffron" />
              <span>{lang === 'te' ? 'సూచించిన ప్రశ్నలు (Shortcuts)' : 'Suggested Questions'}</span>
            </div>
            <p className="text-[10px] text-muted">
              {lang === 'te'
                ? 'తక్షణ సలహా కోసం ఏదైనా ప్రశ్నను ఎంచుకోండి లేదా మీ సొంత ప్రశ్నను టైప్ చేయండి.'
                : 'Click any shortcut or type any unscripted business inquiry below.'}
            </p>
            <div className="space-y-1.5 pt-1">
              {suggestedQuestions.map((q, idx) => {
                const text = lang === 'te' ? q.te : q.en;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSend(text)}
                    disabled={isLoading}
                    className="w-full text-left p-2.5 rounded-2xl bg-cream/60 hover:bg-forest/10 text-xs text-primary-text font-medium border border-forest/5 transition-all flex items-center justify-between group disabled:opacity-50"
                  >
                    <span className="line-clamp-2">{text}</span>
                    <ChevronRight size={13} className="text-muted group-hover:text-forest shrink-0 ml-1" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Evidence Drawer Button (Mobile Only) */}
          <button
            onClick={() => setShowMobileEvidence(true)}
            className="lg:hidden w-full py-3 bg-teal/10 text-teal rounded-2xl font-bold text-xs border border-teal/20 flex items-center justify-center gap-2"
          >
            <Calculator size={14} />
            <span>View Calculation & Evidence Breakdown</span>
          </button>
        </div>

        {/* ─── CENTRE COLUMN: Live Multi-Turn Chat Conversation (6 cols) ─── */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-forest/8 shadow-sm flex flex-col h-[650px]">
          {/* Chat Messages Scrollable Area */}
          <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted space-y-2">
                <Bot size={36} className="text-forest/30 animate-bounce" />
                <h3 className="font-bold text-sm text-primary-text">
                  {lang === 'te' ? 'అర్థసారథి సలహాదారునికి స్వాగతం' : 'Welcome to Ask ArthSaarthi'}
                </h3>
                <p className="text-xs max-w-sm">
                  {lang === 'te'
                    ? 'మీ వ్యాపార ఆదాయం, రుణాలు, ప్రభుత్వ పథకాలు లేదా డాక్యుమెంట్ల గురించి ఏదైనా ప్రశ్న అడగండి.'
                    : 'Ask any question about your dairy finances, loan eligibility, missing documents, or schemes.'}
                </p>
              </div>
            )}

            {messages.map(msg => {
              const displayedContent = getDisplayedText(msg);
              const isAssistant = msg.role === 'assistant';

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${isAssistant ? '' : 'flex-row-reverse'}`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isAssistant ? 'bg-forest text-white shadow-sm' : 'bg-saffron text-white shadow-sm'
                    }`}
                  >
                    {isAssistant ? <Bot size={16} /> : <User size={16} />}
                  </div>

                  {/* Message Bubble */}
                  <div className="space-y-2 max-w-[85%]">
                    <div
                      className={`p-4 rounded-3xl text-xs sm:text-sm leading-relaxed ${
                        isAssistant
                          ? 'bg-cream text-primary-text border border-forest/10 rounded-tl-sm'
                          : 'bg-forest text-white rounded-tr-sm shadow-md shadow-forest/10'
                      }`}
                    >
                      {/* Active translation badge */}
                      {msg.activeTranslationLang && (
                        <div className="mb-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal/15 text-teal text-[10px] font-bold">
                          <Languages size={10} />
                          <span>
                            Translated to {msg.activeTranslationLang === 'te' ? 'తెలుగు' : msg.activeTranslationLang === 'hi' ? 'हिंदी' : 'English'}
                          </span>
                        </div>
                      )}

                      <div className="whitespace-pre-line">{displayedContent}</div>

                      {/* Calculations summary preview */}
                      {isAssistant && msg.calculations && msg.calculations.length > 0 && (
                        <div className="mt-3 p-2.5 bg-white rounded-xl border border-forest/10 space-y-1 text-xs">
                          <div className="flex items-center justify-between font-bold text-forest text-[11px] pb-1 border-b border-forest/5">
                            <span className="flex items-center gap-1">
                              <Calculator size={12} /> Arithmetic Breakdown
                            </span>
                            <span className="text-[9px] bg-forest/10 px-1.5 py-0.5 rounded">Verified</span>
                          </div>
                          {msg.calculations.slice(0, 3).map((calc, cIdx) => (
                            <div key={cIdx} className="flex justify-between text-[11px]">
                              <span className="text-muted">{calc.label}:</span>
                              <span className="font-bold text-primary-text">{calc.value}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Warnings if any */}
                      {isAssistant && msg.warnings && msg.warnings.length > 0 && (
                        <div className="mt-2.5 p-2 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] flex items-start gap-1.5">
                          <AlertTriangle size={13} className="text-amber-600 shrink-0 mt-0.5" />
                          <span>{msg.warnings[0]}</span>
                        </div>
                      )}
                    </div>

                    {/* Footer bar: Timestamp, Speaker, Translate, Copy */}
                    <div className="flex items-center justify-between px-2 text-[10px] text-muted">
                      <span>{msg.timestamp}</span>

                      {isAssistant && (
                        <div className="flex items-center gap-1">
                          {/* Speaker Button */}
                          <SpeakerButton
                            text={displayedContent}
                            language={lang}
                            size="sm"
                            label=""
                          />

                          {/* Copy Button */}
                          <button
                            onClick={() => handleCopy(msg.id, displayedContent)}
                            className="p-1 text-muted hover:text-primary-text rounded-md hover:bg-cream transition-colors"
                            title="Copy text"
                          >
                            {copiedMsgId === msg.id ? <Check size={13} className="text-forest" /> : <Copy size={13} />}
                          </button>

                          {/* Translate Options */}
                          <div className="relative group">
                            <button
                              disabled={translatingMsgId === msg.id}
                              className="p-1 text-muted hover:text-teal rounded-md hover:bg-teal/10 transition-colors flex items-center gap-0.5"
                              title="Translate response"
                            >
                              {translatingMsgId === msg.id ? (
                                <RefreshCw size={13} className="animate-spin text-teal" />
                              ) : (
                                <Languages size={13} />
                              )}
                            </button>

                            {/* Dropdown Menu */}
                            <div className="hidden group-hover:flex absolute right-0 bottom-6 flex-col bg-white border border-forest/10 rounded-xl shadow-lg p-1 z-20 min-w-[130px] space-y-0.5">
                              <button
                                onClick={() => handleTranslate(msg, 'en')}
                                className="px-2.5 py-1.5 text-left text-[11px] font-semibold text-primary-text hover:bg-forest/10 rounded-lg"
                              >
                                English
                              </button>
                              <button
                                onClick={() => handleTranslate(msg, 'te')}
                                className="px-2.5 py-1.5 text-left text-[11px] font-semibold text-primary-text hover:bg-forest/10 rounded-lg"
                              >
                                తెలుగు (Telugu)
                              </button>
                              <button
                                onClick={() => handleTranslate(msg, 'hi')}
                                className="px-2.5 py-1.5 text-left text-[11px] font-semibold text-primary-text hover:bg-forest/10 rounded-lg"
                              >
                                हिन्दी (Hindi)
                              </button>
                              {msg.activeTranslationLang && (
                                <button
                                  onClick={() =>
                                    setMessages(prev =>
                                      prev.map(m => (m.id === msg.id ? { ...m, activeTranslationLang: undefined } : m))
                                    )
                                  }
                                  className="px-2.5 py-1.5 text-left text-[11px] font-bold text-saffron hover:bg-saffron/10 rounded-lg border-t border-forest/5"
                                >
                                  Show Original
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}

            {/* Loading / Typing Indicator with Cancel Button */}
            {isLoading && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-forest text-white flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div className="p-3.5 bg-cream rounded-3xl border border-forest/10 flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-forest animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-2 h-2 rounded-full bg-forest animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-2 h-2 rounded-full bg-forest animate-bounce" />
                  </div>
                  <span className="text-xs text-muted font-medium">
                    {lang === 'te' ? 'సమాధానం విశ్లేషిస్తోంది...' : 'Analyzing verified records...'}
                  </span>
                  <button
                    onClick={handleCancelRequest}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 text-[10px] font-bold ml-2 transition-colors"
                  >
                    <Square size={10} /> Stop
                  </button>
                </div>
              </div>
            )}

            {/* Error Notice & Retry */}
            {errorMessage && (
              <div className="p-3.5 bg-danger/10 border border-danger/20 rounded-2xl flex items-center justify-between gap-3 text-xs text-danger">
                <div className="flex items-center gap-2">
                  <AlertCircle size={16} className="shrink-0" />
                  <span>{errorMessage}</span>
                </div>
                <button
                  onClick={() => {
                    const lastUserMsg = [...messages].reverse().find(m => m.role === 'user');
                    if (lastUserMsg) handleSend(lastUserMsg.content);
                  }}
                  className="px-3 py-1 bg-danger text-white rounded-xl font-bold text-xs hover:bg-danger/90 shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Voice Waveform when recording */}
          {isListening && (
            <div className="p-3 bg-teal/5 border-t border-teal/20 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <WaveformVisualizer isActive={true} barCount={12} />
                <span className="text-xs text-teal font-bold animate-pulse">
                  {lang === 'te' ? 'మీ ప్రశ్నను వింటున్నాము...' : 'Listening to your voice question...'}
                </span>
              </div>
              <button
                onClick={stopListening}
                className="px-3 py-1 bg-teal text-white rounded-xl text-xs font-bold"
              >
                Done
              </button>
            </div>
          )}

          {/* Bottom Chat Input Bar */}
          <div className="p-3 sm:p-4 border-t border-forest/8 bg-cream/40 rounded-b-3xl">
            <form
              onSubmit={e => {
                e.preventDefault();
                handleSend(input);
              }}
              className="flex items-center gap-2"
            >
              {/* Mic Button */}
              {isSpeechSupported && (
                <button
                  type="button"
                  onClick={toggleMic}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                    isListening
                      ? 'bg-danger text-white animate-pulse shadow-md shadow-danger/20'
                      : 'bg-white text-forest border border-forest/10 hover:bg-forest/10'
                  }`}
                  aria-label={isListening ? 'Stop listening' : 'Start voice input'}
                  title={isListening ? 'Stop listening' : 'Speak your question'}
                >
                  {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                </button>
              )}

              {/* Text Input */}
              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                disabled={isLoading}
                placeholder={
                  lang === 'te'
                    ? 'మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి లేదా మైక్ వాడండి...'
                    : 'Type or speak your business question...'
                }
                className="flex-1 px-4 py-3 rounded-2xl bg-white border border-forest/10 text-xs sm:text-sm text-primary-text placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-forest/20 disabled:opacity-50"
              />

              {/* Send Button */}
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="w-11 h-11 rounded-2xl bg-forest hover:bg-forest-light text-white flex items-center justify-center shrink-0 disabled:opacity-40 shadow-md shadow-forest/20 transition-all"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>

        {/* ─── RIGHT COLUMN: Evidence & Arithmetic Panel (3 cols) ─── */}
        <div className="hidden lg:block lg:col-span-3 space-y-4">
          <div className="bg-white rounded-3xl p-4 border border-forest/8 shadow-sm space-y-4 sticky top-4">
            <div className="flex items-center gap-2 pb-2 border-b border-forest/8">
              <Calculator size={16} className="text-teal" />
              <h2 className="font-extrabold text-xs text-primary-text uppercase tracking-wider">
                {lang === 'te' ? 'ఆధారాలు & లెక్కలు (Evidence)' : 'Evidence & Math Panel'}
              </h2>
            </div>

            {/* Calculations Breakdown */}
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold text-teal uppercase tracking-wider block">
                1. Arithmetic Performed
              </span>
              <div className="p-3 bg-teal/5 rounded-2xl border border-teal/15 space-y-1.5 text-xs">
                {activeEvidenceMsg?.calculations && activeEvidenceMsg.calculations.length > 0 ? (
                  activeEvidenceMsg.calculations.map((calc, idx) => (
                    <div key={idx} className="space-y-0.5 border-b border-teal/10 pb-1.5 last:border-0 last:pb-0">
                      <div className="flex justify-between font-bold text-primary-text">
                        <span>{calc.label}:</span>
                        <span className="text-teal font-black">{calc.value}</span>
                      </div>
                      {calc.detail && <p className="text-[10px] text-muted">{calc.detail}</p>}
                    </div>
                  ))
                ) : (
                  <div className="text-[11px] text-muted">
                    <p>• Monthly Net Profit: <strong>₹17,350</strong></p>
                    <p>• Operating Margin: <strong>37.1%</strong></p>
                    <p>• Debt Service Buffer: <strong>₹10,350</strong></p>
                  </div>
                )}
              </div>
            </div>

            {/* Assumptions & Sources */}
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold text-saffron uppercase tracking-wider block">
                2. Assumptions & Sources
              </span>
              <div className="p-3 bg-cream/70 rounded-2xl border border-forest/8 space-y-1 text-[11px] text-muted">
                {activeEvidenceMsg?.assumptions && activeEvidenceMsg.assumptions.length > 0 ? (
                  activeEvidenceMsg.assumptions.map((asm, idx) => (
                    <p key={idx}>• {asm}</p>
                  ))
                ) : (
                  <>
                    <p>• 14 verified ledger transactions (August 2026)</p>
                    <p>• PM MUDRA Shishu 0% collateral rules</p>
                  </>
                )}
              </div>
            </div>

            {/* Verified Evidence Used */}
            <div className="space-y-2">
              <span className="text-[10px] font-extrabold text-forest uppercase tracking-wider block">
                3. Verified Evidence Used
              </span>
              <div className="p-3 bg-forest/5 rounded-2xl border border-forest/10 space-y-1 text-[11px] text-primary-text">
                <div className="flex items-center gap-1.5 font-bold text-forest text-xs">
                  <CheckCircle2 size={13} />
                  <span>Audit Grade Confidence: 86%</span>
                </div>
                <p className="text-muted text-[10px]">
                  Matches official scheme rules and Lakshmi's verified khata vouchers.
                </p>
              </div>
            </div>

            {/* Simulator Link */}
            <button
              onClick={() => navigate('/simulator')}
              className="w-full py-3 bg-forest hover:bg-forest-light text-white rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-forest/20"
            >
              <span>Test in Loan Simulator</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* ─── MOBILE EVIDENCE BOTTOM SHEET MODAL ─── */}
      <AnimatePresence>
        {showMobileEvidence && (
          <div className="lg:hidden fixed inset-0 z-50 flex items-end justify-center p-3">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMobileEvidence(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />

            <motion.div
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-5 shadow-2xl border border-forest/10 space-y-4 max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-2 border-b border-forest/8">
                <h3 className="font-extrabold text-sm text-primary-text">Calculation & Evidence Breakdown</h3>
                <button
                  onClick={() => setShowMobileEvidence(false)}
                  className="w-7 h-7 rounded-full bg-cream flex items-center justify-center text-muted"
                >
                  ✕
                </button>
              </div>

              <div className="p-3 bg-teal/5 rounded-2xl border border-teal/15 space-y-2 text-xs">
                <span className="font-bold text-teal block">Calculations:</span>
                {activeEvidenceMsg?.calculations?.map((c, i) => (
                  <div key={i} className="flex justify-between text-[11px]">
                    <span className="text-muted">{c.label}:</span>
                    <span className="font-bold text-primary-text">{c.value}</span>
                  </div>
                )) || <p className="text-muted text-[11px]">14 verified records • ₹17,350 profit</p>}
              </div>

              <div className="p-3 bg-cream/70 rounded-2xl border border-forest/8 space-y-1 text-xs">
                <span className="font-bold text-primary-text block">Assumptions:</span>
                <p className="text-muted text-[11px]">
                  {activeEvidenceMsg?.assumptions?.join(' • ') || 'Standard dairy enterprise operations'}
                </p>
              </div>

              <button
                onClick={() => {
                  setShowMobileEvidence(false);
                  navigate('/simulator');
                }}
                className="w-full py-3 bg-forest text-white rounded-2xl font-bold text-xs"
              >
                Open Loan Simulator
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
