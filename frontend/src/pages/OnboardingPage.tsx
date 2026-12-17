import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Phone, User, Briefcase, Clock, IndianRupee, Users,
  FileText, ShieldCheck, PartyPopper, ChevronLeft, ChevronRight,
  Check, Mic, MicOff, Sparkles, MapPin, Milk, Tractor, Scissors,
  ShoppingBag, UtensilsCrossed, Shirt, Building2, ArrowRight,
  Eye, Trash2, AlertTriangle, CreditCard, Landmark,
} from 'lucide-react';

/* ─── types ─── */
interface OnboardingData {
  language: 'en' | 'te';
  phone: string;
  otp: string;
  otpVerified: boolean;
  name: string;
  district: string;
  state: string;
  town: string;
  businessType: string;
  businessAge: string;
  revenueRange: string;
  workers: string;
  documents: string[];
  consent: boolean;
}

const STORAGE_KEY = 'arthsaarthi_onboarding';

const DEMO_DATA: OnboardingData = {
  language: 'te',
  phone: '98765 43210',
  otp: '1234',
  otpVerified: true,
  name: 'Lakshmi',
  district: 'East Godavari',
  state: 'Andhra Pradesh',
  town: 'Rajahmundry',
  businessType: 'Dairy',
  businessAge: 'existing_3',
  revenueRange: '40k_50k',
  workers: '2',
  documents: ['aadhaar', 'pan', 'bank_passbook'],
  consent: true,
};

const INITIAL_DATA: OnboardingData = {
  language: 'en',
  phone: '',
  otp: '',
  otpVerified: false,
  name: '',
  district: '',
  state: '',
  town: '',
  businessType: '',
  businessAge: '',
  revenueRange: '',
  workers: '',
  documents: [],
  consent: false,
};

/* ─── bilingual text ─── */
const t = (lang: 'en' | 'te', en: string, te: string) => lang === 'te' ? te : en;

/* ─── step meta ─── */
const TOTAL_STEPS = 10;

/* ─── animation ─── */
const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

/* ─── mini voice button (inline with real speech recognition) ─── */
function InlineVoice({ onTranscript, language = 'te' }: { onTranscript: (t: string) => void; language?: 'en' | 'te' }) {
  const { isListening, startListening, stopListening, transcript } = useSpeechRecognition({
    language: `${language}-IN`,
  });

  useEffect(() => {
    if (transcript && isListening) {
      onTranscript(transcript);
    }
  }, [transcript, isListening, onTranscript]);

  const toggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={toggle}
      className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-all ${
        isListening ? 'bg-teal text-white voice-pulse shadow-md shadow-teal/30' : 'bg-forest/10 text-forest hover:bg-forest/20'
      }`}
      aria-label={isListening ? 'Stop listening' : 'Speak your answer'}
      title={isListening ? 'Listening... Speak now' : 'Click to speak answer'}
    >
      {isListening ? <MicOff size={20} /> : <Mic size={20} />}
      {isListening && (
        <motion.span
          className="absolute inset-0 rounded-full border-2 border-teal"
          animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
      )}
    </motion.button>
  );
}

/* ─── friendly illustration (pure CSS/SVG shapes) ─── */
function StepIllustration({ step, data }: { step: number; data: OnboardingData }) {
  const base = 'flex items-center justify-center';
  const iconColor = 'text-forest';

  const illustrations: Record<number, React.ReactNode> = {
    0: (
      <div className={`${base} gap-3`}>
        <div className="w-16 h-16 rounded-2xl bg-saffron/20 flex items-center justify-center"><Globe size={32} className="text-saffron" /></div>
        <div className="flex flex-col gap-1">
          <div className="w-20 h-2.5 rounded-full bg-forest/15" />
          <div className="w-14 h-2.5 rounded-full bg-teal/15" />
          <div className="w-18 h-2.5 rounded-full bg-saffron/20" />
        </div>
      </div>
    ),
    1: (
      <div className={base}>
        <div className="relative w-20 h-32 bg-gray-800 rounded-2xl p-1.5 shadow-lg">
          <div className="w-full h-full bg-cream rounded-xl flex flex-col items-center justify-center gap-1">
            <Phone size={18} className={iconColor} />
            <div className="w-12 h-1.5 rounded bg-forest/20" />
            <div className="w-8 h-4 rounded bg-forest/10 mt-1 flex items-center justify-center text-[7px] font-bold text-forest">OTP</div>
          </div>
        </div>
      </div>
    ),
    2: (
      <div className={`${base} gap-2`}>
        <div className="w-14 h-14 rounded-full bg-teal/15 flex items-center justify-center"><User size={24} className="text-teal" /></div>
        <div className="flex flex-col gap-1">
          <div className="px-3 py-1 rounded-full bg-forest/10 text-[10px] font-semibold text-forest">{data.name || 'Name'}</div>
          <div className="px-3 py-1 rounded-full bg-saffron/15 text-[10px] font-semibold text-saffron flex items-center gap-1"><MapPin size={8} />{data.district || 'Location'}</div>
        </div>
      </div>
    ),
    3: (
      <div className={`${base} gap-3`}>
        <div className="w-14 h-14 rounded-2xl bg-forest/10 flex items-center justify-center"><Milk size={24} className={iconColor} /></div>
        <div className="grid grid-cols-2 gap-1">
          {[Tractor, Scissors, ShoppingBag].map((I, i) => <div key={i} className="w-8 h-8 rounded-lg bg-cream-dark flex items-center justify-center"><I size={14} className="text-muted" /></div>)}
          <div className="w-8 h-8 rounded-lg bg-saffron/15 flex items-center justify-center"><Sparkles size={14} className="text-saffron" /></div>
        </div>
      </div>
    ),
    4: (
      <div className={base}>
        <div className="flex items-end gap-2">
          <div className="w-8 h-12 rounded-t-lg bg-forest/15" />
          <div className="w-8 h-20 rounded-t-lg bg-forest/30" />
          <div className="w-8 h-28 rounded-t-lg bg-forest/50" />
          <div className="flex flex-col items-center"><Clock size={16} className="text-muted mb-1" /><span className="text-[8px] text-muted">years</span></div>
        </div>
      </div>
    ),
    5: (
      <div className={base}>
        <div className="relative w-24 h-24 rounded-full border-4 border-forest/15 flex items-center justify-center">
          <div className="text-center">
            <IndianRupee size={20} className={iconColor} />
            <div className="text-[9px] font-bold text-forest mt-0.5">monthly</div>
          </div>
          <motion.div className="absolute inset-0 rounded-full border-4 border-transparent border-t-saffron" animate={{ rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }} />
        </div>
      </div>
    ),
    6: (
      <div className={`${base} gap-1`}>
        {[1, 2, 3].map(i => (
          <div key={i} className={`w-10 h-12 rounded-xl flex items-center justify-center ${i <= parseInt(data.workers || '0') ? 'bg-forest/20' : 'bg-forest/5'}`}>
            <Users size={16} className={i <= parseInt(data.workers || '0') ? 'text-forest' : 'text-forest/30'} />
          </div>
        ))}
      </div>
    ),
    7: (
      <div className={`${base} gap-2`}>
        <div className="flex flex-col gap-1">
          {['Aadhaar', 'PAN', 'Bank'].map((d, i) => (
            <div key={d} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold ${data.documents.length > i ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
              <FileText size={10} />{d}
            </div>
          ))}
        </div>
      </div>
    ),
    8: (
      <div className={base}>
        <div className="w-16 h-16 rounded-2xl bg-teal/15 flex items-center justify-center"><ShieldCheck size={32} className="text-teal" /></div>
      </div>
    ),
    9: (
      <div className={base}>
        <div className="w-16 h-16 rounded-2xl bg-saffron/20 flex items-center justify-center"><PartyPopper size={32} className="text-saffron" /></div>
      </div>
    ),
  };

  return <div className="flex justify-center py-4">{illustrations[step]}</div>;
}

/* ═══════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════ */
export default function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [data, setData] = useState<OnboardingData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...INITIAL_DATA, ...JSON.parse(saved) } : { ...INITIAL_DATA };
    } catch { return { ...INITIAL_DATA }; }
  });
  const [otpSent, setOtpSent] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const lang = data.language;

  /* autosave */
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  /* OTP countdown */
  useEffect(() => {
    if (otpCountdown <= 0) return;
    const id = setInterval(() => setOtpCountdown(c => c - 1), 1000);
    return () => clearInterval(id);
  }, [otpCountdown]);

  /* focus input on step change */
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 350);
  }, [step]);

  const update = useCallback(<K extends keyof OnboardingData>(key: K, val: OnboardingData[K]) => {
    setData(prev => ({ ...prev, [key]: val }));
  }, []);

  const goNext = useCallback(() => { setDir(1); setStep(s => Math.min(s + 1, TOTAL_STEPS - 1)); }, []);
  const goBack = useCallback(() => { setDir(-1); setStep(s => Math.max(s - 1, 0)); }, []);

  const loadDemo = useCallback(() => {
    setData({ ...DEMO_DATA });
    setOtpSent(true);
  }, []);

  const sendOtp = () => { setOtpSent(true); setOtpCountdown(30); update('otp', ''); };
  const verifyOtp = () => { update('otpVerified', true); };

  const toggleDoc = (doc: string) => {
    setData(prev => ({
      ...prev,
      documents: prev.documents.includes(doc) ? prev.documents.filter(d => d !== doc) : [...prev.documents, doc],
    }));
  };

  /* can continue? */
  const canContinue = (): boolean => {
    switch (step) {
      case 0: return true;
      case 1: return data.otpVerified || data.phone.replace(/\s/g, '').length >= 10;
      case 2: return data.name.trim().length > 0;
      case 3: return data.businessType.length > 0;
      case 4: return data.businessAge.length > 0;
      case 5: return data.revenueRange.length > 0;
      case 6: return data.workers.length > 0;
      case 7: return true; // docs are optional
      case 8: return data.consent;
      case 9: return true;
      default: return false;
    }
  };

  const isOptionalStep = (s: number) => [6, 7].includes(s);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && canContinue() && step < TOTAL_STEPS - 1) goNext();
  };

  /* ─── step content renderers ─── */
  const renderStep = () => {
    switch (step) {

      /* ═══ 0: Welcome & Language ═══ */
      case 0:
        return (
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-primary-text leading-tight text-center">
              {t(lang, 'Welcome to', 'స్వాగతం')}{' '}
              <span className="text-forest">ArthSaarthi</span>
            </h2>
            <p className="text-center text-muted text-sm">
              {t(lang, 'Your AI-powered business partner. Let\'s set up your workspace in a few simple steps.', 'మీ AI వ్యాపార భాగస్వామి. కొన్ని సులభమైన దశల్లో మీ వర్క్‌స్పేస్ సెటప్ చేద్దాం.')}
            </p>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-primary-text text-center">{t(lang, 'Choose your language', 'మీ భాష ఎంచుకోండి')}</p>
              <div className="grid grid-cols-2 gap-3">
                {([['en', 'English', '🇬🇧'], ['te', 'తెలుగు', '🇮🇳']] as const).map(([code, label, flag]) => (
                  <button key={code} onClick={() => update('language', code)}
                    className={`flex items-center justify-center gap-2 px-4 py-4 rounded-2xl text-base font-bold border-2 transition-all ${data.language === code ? 'border-forest bg-forest/10 text-forest' : 'border-forest/10 bg-white text-primary-text hover:border-forest/30'}`}>
                    <span className="text-xl">{flag}</span> {label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => { loadDemo(); goNext(); }}
              className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-saffron/10 text-saffron font-bold text-sm border border-saffron/20 hover:bg-saffron/20 transition-all">
              <Sparkles size={16} /> {t(lang, 'Use Demo Profile (Lakshmi)', 'డెమో ప్రొఫైల్ వాడండి (లక్ష్మి)')}
            </button>
          </div>
        );

      /* ═══ 1: Phone + OTP ═══ */
      case 1:
        return (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
              {t(lang, 'What is your phone number?', 'మీ ఫోన్ నంబర్ ఏమిటి?')}
            </h2>
            <p className="text-sm text-muted">{t(lang, 'We\'ll send a one-time code to verify.', 'ధృవీకరించడానికి ఒక కోడ్ పంపుతాము.')}</p>

            <div className="flex items-center gap-2">
              <span className="px-3 py-3.5 bg-cream rounded-xl border border-forest/10 text-sm font-semibold text-muted">+91</span>
              <input ref={inputRef} type="tel" value={data.phone} onChange={e => update('phone', e.target.value)}
                placeholder="98765 43210" maxLength={12}
                className="flex-1 px-4 py-3.5 rounded-xl bg-cream border border-forest/10 text-primary-text text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-forest/30" />
            </div>

            {!otpSent ? (
              <button onClick={sendOtp} disabled={data.phone.replace(/\s/g, '').length < 10}
                className="w-full py-3.5 rounded-2xl bg-forest text-white font-bold text-base disabled:opacity-40 transition-all hover:bg-forest-light">
                {t(lang, 'Send OTP', 'OTP పంపించండి')}
              </button>
            ) : !data.otpVerified ? (
              <div className="space-y-3">
                <p className="text-sm text-muted">{t(lang, 'Enter the 4-digit code:', 'నాలుగు-అంకెల కోడ్ నమోదు చేయండి:')}</p>
                <div className="flex gap-2 justify-center">
                  {[0, 1, 2, 3].map(i => (
                    <input key={i} type="text" maxLength={1}
                      value={data.otp[i] || ''}
                      onChange={e => {
                        const val = e.target.value.replace(/\D/g, '');
                        const newOtp = data.otp.split('');
                        newOtp[i] = val;
                        update('otp', newOtp.join(''));
                        if (val && e.target.nextElementSibling instanceof HTMLInputElement) e.target.nextElementSibling.focus();
                      }}
                      className="w-14 h-14 text-center text-2xl font-bold rounded-xl bg-cream border-2 border-forest/15 focus:border-forest focus:outline-none" />
                  ))}
                </div>
                <div className="flex items-center justify-between">
                  <button onClick={verifyOtp} disabled={data.otp.length < 4}
                    className="px-6 py-3 rounded-2xl bg-forest text-white font-bold disabled:opacity-40 transition-all">
                    {t(lang, 'Verify', 'ధృవీకరించండి')}
                  </button>
                  <span className="text-xs text-muted">
                    {otpCountdown > 0 ? `${t(lang, 'Resend in', 'తిరిగి పంపండి')} ${otpCountdown}s` : (
                      <button onClick={sendOtp} className="text-teal font-semibold">{t(lang, 'Resend OTP', 'OTP తిరిగి పంపించండి')}</button>
                    )}
                  </span>
                </div>
                <p className="text-[11px] text-muted text-center">{t(lang, 'For this prototype, use any 4 digits.', 'ఈ ప్రోటోటైప్ కోసం, ఏదైనా 4 అంకెలు వాడండి.')}</p>
              </div>
            ) : (
              <div className="flex items-center gap-2 px-4 py-3 bg-green-50 rounded-xl border border-green-200">
                <Check size={18} className="text-green-600" />
                <span className="text-green-700 font-semibold text-sm">{t(lang, 'Phone verified!', 'ఫోన్ ధృవీకరించబడింది!')}</span>
              </div>
            )}
          </div>
        );

      /* ═══ 2: Name & Location ═══ */
      case 2:
        return (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
              {t(lang, 'What is your name?', 'మీ పేరు ఏమిటి?')}
            </h2>
            <div className="flex items-center gap-2">
              <input ref={inputRef} type="text" value={data.name} onChange={e => update('name', e.target.value)}
                placeholder={t(lang, 'Your name', 'మీ పేరు')}
                className="flex-1 px-4 py-3.5 rounded-xl bg-cream border border-forest/10 text-primary-text text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-forest/30" />
              <InlineVoice language={lang} onTranscript={val => update('name', val)} />
            </div>

            <div>
              <label className="text-sm font-semibold text-primary-text block mb-1.5">{t(lang, 'State', 'రాష్ట్రం')}</label>
              <select value={data.state} onChange={e => update('state', e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl bg-cream border border-forest/10 text-primary-text font-medium focus:outline-none focus:ring-2 focus:ring-forest/30">
                <option value="">{t(lang, 'Select state', 'రాష్ట్రాన్ని ఎంచుకోండి')}</option>
                <option>Andhra Pradesh</option><option>Telangana</option><option>Tamil Nadu</option><option>Karnataka</option><option>Maharashtra</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-semibold text-primary-text block mb-1.5">{t(lang, 'District', 'జిల్లా')}</label>
                <input type="text" value={data.district} onChange={e => update('district', e.target.value)} placeholder="East Godavari"
                  className="w-full px-4 py-3.5 rounded-xl bg-cream border border-forest/10 text-primary-text font-medium focus:outline-none focus:ring-2 focus:ring-forest/30" />
              </div>
              <div>
                <label className="text-sm font-semibold text-primary-text block mb-1.5">{t(lang, 'Town / Village', 'పట్టణం / గ్రామం')}</label>
                <input type="text" value={data.town} onChange={e => update('town', e.target.value)} placeholder="Rajahmundry"
                  className="w-full px-4 py-3.5 rounded-xl bg-cream border border-forest/10 text-primary-text font-medium focus:outline-none focus:ring-2 focus:ring-forest/30" />
              </div>
            </div>
          </div>
        );

      /* ═══ 3: Business Type ═══ */
      case 3: {
        const types = [
          { id: 'Dairy', icon: Milk, label: t(lang, 'Dairy', 'పాడి') },
          { id: 'Agriculture', icon: Tractor, label: t(lang, 'Agriculture', 'వ్యవసాయం') },
          { id: 'Handicrafts', icon: Scissors, label: t(lang, 'Handicrafts', 'చేతిపనులు') },
          { id: 'Retail', icon: ShoppingBag, label: t(lang, 'Retail', 'రిటైల్') },
          { id: 'Food', icon: UtensilsCrossed, label: t(lang, 'Food Processing', 'ఆహార ప్రాసెసింగ్') },
          { id: 'Textiles', icon: Shirt, label: t(lang, 'Textiles', 'వస్త్రాలు') },
        ];
        return (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
              {t(lang, 'What type of business do you run?', 'మీరు ఏ రకమైన వ్యాపారం నడుపుతున్నారు?')}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {types.map(tp => (
                <button key={tp.id} onClick={() => update('businessType', tp.id)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all text-sm font-bold ${data.businessType === tp.id ? 'border-forest bg-forest/10 text-forest' : 'border-forest/10 bg-white text-primary-text hover:border-forest/30'}`}>
                  <tp.icon size={28} />
                  {tp.label}
                </button>
              ))}
            </div>
          </div>
        );
      }

      /* ═══ 4: New or Existing ═══ */
      case 4: {
        const opts = [
          { id: 'new', label: t(lang, 'New — just starting', 'కొత్తది — ఇప్పుడే ప్రారంభం'), icon: Sparkles },
          { id: 'existing_1', label: t(lang, 'Less than 1 year', '1 సంవత్సరం కంటే తక్కువ'), icon: Clock },
          { id: 'existing_3', label: t(lang, '1 – 3 years', '1 – 3 సంవత్సరాలు'), icon: Clock },
          { id: 'existing_5', label: t(lang, '3 – 5 years', '3 – 5 సంవత్సరాలు'), icon: Clock },
          { id: 'existing_more', label: t(lang, 'More than 5 years', '5 సంవత్సరాలు కంటే ఎక్కువ'), icon: Building2 },
        ];
        return (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
              {t(lang, 'How long have you been in business?', 'మీరు ఎంతకాలంగా వ్యాపారంలో ఉన్నారు?')}
            </h2>
            <div className="space-y-2">
              {opts.map(o => (
                <button key={o.id} onClick={() => update('businessAge', o.id)}
                  className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl border-2 transition-all text-left font-semibold ${data.businessAge === o.id ? 'border-forest bg-forest/10 text-forest' : 'border-forest/10 bg-white text-primary-text hover:border-forest/30'}`}>
                  <o.icon size={20} className={data.businessAge === o.id ? 'text-forest' : 'text-muted'} />
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        );
      }

      /* ═══ 5: Monthly Revenue ═══ */
      case 5: {
        const ranges = [
          { id: 'under_10k', label: t(lang, 'Under ₹10,000', '₹10,000 కంటే తక్కువ') },
          { id: '10k_20k', label: '₹10,000 – ₹20,000' },
          { id: '20k_40k', label: '₹20,000 – ₹40,000' },
          { id: '40k_50k', label: '₹40,000 – ₹50,000' },
          { id: '50k_1l', label: '₹50,000 – ₹1,00,000' },
          { id: 'above_1l', label: t(lang, 'Above ₹1,00,000', '₹1,00,000 కంటే ఎక్కువ') },
        ];
        return (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
              {t(lang, 'What is your approximate monthly revenue?', 'మీ సుమారు నెలవారీ ఆదాయం ఎంత?')}
            </h2>
            <p className="text-sm text-muted">{t(lang, 'A rough estimate is fine — this helps match schemes.', 'సుమారు అంచనా సరిపోతుంది — ఇది పథకాలను సరిపోల్చడానికి సహాయం చేస్తుంది.')}</p>
            <div className="grid grid-cols-2 gap-2">
              {ranges.map(r => (
                <button key={r.id} onClick={() => update('revenueRange', r.id)}
                  className={`px-3 py-3.5 rounded-2xl border-2 text-sm font-bold transition-all ${data.revenueRange === r.id ? 'border-forest bg-forest/10 text-forest' : 'border-forest/10 bg-white text-primary-text hover:border-forest/30'}`}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        );
      }

      /* ═══ 6: Workers ═══ */
      case 6:
        return (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
              {t(lang, 'How many people work in your business?', 'మీ వ్యాపారంలో ఎంత మంది పని చేస్తారు?')}
            </h2>
            <p className="text-sm text-muted">{t(lang, 'Including yourself.', 'మీతో సహా.')}</p>
            <div className="flex gap-3 justify-center flex-wrap">
              {['1', '2', '3', '4', '5+'].map(n => (
                <button key={n} onClick={() => update('workers', n)}
                  className={`w-16 h-16 rounded-2xl border-2 text-lg font-bold transition-all flex items-center justify-center ${data.workers === n ? 'border-forest bg-forest text-white' : 'border-forest/10 bg-white text-primary-text hover:border-forest/30'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
        );

      /* ═══ 7: Documents ═══ */
      case 7: {
        const docs = [
          { id: 'aadhaar', label: t(lang, 'Aadhaar Card', 'ఆధార్ కార్డ్'), icon: CreditCard },
          { id: 'pan', label: t(lang, 'PAN Card', 'పాన్ కార్డ్'), icon: CreditCard },
          { id: 'bank_passbook', label: t(lang, 'Bank Passbook', 'బ్యాంక్ పాస్‌బుక్'), icon: Landmark },
          { id: 'udyam', label: t(lang, 'Udyam Registration', 'ఉద్యమ్ రిజిస్ట్రేషన్'), icon: FileText },
          { id: 'income_cert', label: t(lang, 'Income Certificate', 'ఆదాయ ధృవీకరణ పత్రం'), icon: FileText },
          { id: 'gst', label: t(lang, 'GST Certificate', 'GST సర్టిఫికేట్'), icon: FileText },
        ];
        return (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
              {t(lang, 'Which documents do you have?', 'మీ దగ్గర ఏ పత్రాలు ఉన్నాయి?')}
            </h2>
            <p className="text-sm text-muted">{t(lang, 'Select all that apply. This helps match government schemes.', 'వర్తించేవన్నీ ఎంచుకోండి. ఇది ప్రభుత్వ పథకాలను సరిపోల్చడానికి సహాయం చేస్తుంది.')}</p>
            <div className="space-y-2">
              {docs.map(d => (
                <button key={d.id} onClick={() => toggleDoc(d.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all text-left font-semibold text-sm ${data.documents.includes(d.id) ? 'border-forest bg-forest/10 text-forest' : 'border-forest/10 bg-white text-primary-text hover:border-forest/30'}`}>
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${data.documents.includes(d.id) ? 'bg-forest text-white' : 'bg-forest/10 text-forest/40'}`}>
                    {data.documents.includes(d.id) ? <Check size={14} /> : <d.icon size={14} />}
                  </div>
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        );
      }

      /* ═══ 8: Consent ═══ */
      case 8:
        return (
          <div className="space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
              {t(lang, 'Your data, your control', 'మీ డేటా, మీ నియంత్రణ')}
            </h2>

            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-teal/5 rounded-xl border border-teal/15">
                <Eye size={18} className="text-teal shrink-0 mt-0.5" />
                <div><p className="text-sm font-semibold text-primary-text">{t(lang, 'What we collect', 'మేము ఏమి సేకరిస్తాము')}</p>
                  <p className="text-xs text-muted mt-0.5">{t(lang, 'Your name, location, business type, revenue range and available documents.', 'మీ పేరు, ప్రదేశం, వ్యాపార రకం, ఆదాయ పరిధి మరియు అందుబాటులో ఉన్న పత్రాలు.')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-forest/5 rounded-xl border border-forest/15">
                <ShieldCheck size={18} className="text-forest shrink-0 mt-0.5" />
                <div><p className="text-sm font-semibold text-primary-text">{t(lang, 'Why we need it', 'ఇది ఎందుకు అవసరం')}</p>
                  <p className="text-xs text-muted mt-0.5">{t(lang, 'To match you with government schemes, calculate credit scores and provide financial guidance.', 'ప్రభుత్వ పథకాలతో మిమ్మల్ని సరిపోల్చడానికి, క్రెడిట్ స్కోర్‌లను లెక్కించడానికి మరియు ఆర్థిక మార్గదర్శకత్వం అందించడానికి.')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-saffron/5 rounded-xl border border-saffron/15">
                <Trash2 size={18} className="text-saffron shrink-0 mt-0.5" />
                <div><p className="text-sm font-semibold text-primary-text">{t(lang, 'You can withdraw anytime', 'మీరు ఎప్పుడైనా ఉపసంహరించుకోవచ్చు')}</p>
                  <p className="text-xs text-muted mt-0.5">{t(lang, 'Delete your data from settings at any time. No questions asked.', 'ఎప్పుడైనా సెట్టింగ్‌ల నుండి మీ డేటాను తొలగించండి. ప్రశ్నలు అడగము.')}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-amber-50 rounded-xl border border-amber-200">
                <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <div><p className="text-sm font-semibold text-primary-text">{t(lang, 'Prototype notice', 'ప్రోటోటైప్ గమనిక')}</p>
                  <p className="text-xs text-muted mt-0.5">{t(lang, 'This is a technology demonstration. Data is stored locally on your device only.', 'ఇది సాంకేతిక ప్రదర్శన. డేటా మీ పరికరంలో మాత్రమే నిల్వ చేయబడుతుంది.')}</p>
                </div>
              </div>
            </div>

            <button onClick={() => update('consent', !data.consent)}
              className={`w-full flex items-center gap-3 px-4 py-4 rounded-2xl border-2 transition-all font-semibold ${data.consent ? 'border-forest bg-forest/10 text-forest' : 'border-forest/10 bg-white text-primary-text hover:border-forest/30'}`}>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${data.consent ? 'bg-forest text-white' : 'bg-forest/10'}`}>
                {data.consent && <Check size={16} />}
              </div>
              {t(lang, 'I understand and agree', 'నాకు అర్థమైంది, అంగీకరిస్తున్నాను')}
            </button>
          </div>
        );

      /* ═══ 9: Completion ═══ */
      case 9:
        return (
          <div className="space-y-5">
            <div className="text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}
                className="w-16 h-16 rounded-full bg-saffron/20 flex items-center justify-center mx-auto mb-3">
                <PartyPopper size={32} className="text-saffron" />
              </motion.div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-primary-text">
                {t(lang,
                  `Your business workspace is ready, ${data.name || 'Friend'}!`,
                  `మీ వ్యాపార వర్క్‌స్పేస్ సిద్ధంగా ఉంది, ${data.name || 'స్నేహితుడు'}!`
                )}
              </h2>
            </div>

            {/* summary cards */}
            <div className="space-y-2.5">
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="bg-forest/5 rounded-xl p-3 border border-forest/10">
                <div className="flex items-center gap-2 mb-1"><Briefcase size={15} className="text-forest" /><span className="text-xs font-bold text-primary-text">{t(lang, 'Business', 'వ్యాపారం')}</span></div>
                <div className="text-xs text-muted">{data.businessType || '—'} • {
                  data.businessAge === 'new' ? t(lang, 'New', 'కొత్తది') :
                  data.businessAge === 'existing_1' ? t(lang, '< 1 year', '< 1 సంవత్సరం') :
                  data.businessAge === 'existing_3' ? t(lang, '1–3 years', '1–3 సంవత్సరాలు') :
                  data.businessAge === 'existing_5' ? t(lang, '3–5 years', '3–5 సంవత్సరాలు') :
                  data.businessAge === 'existing_more' ? t(lang, '5+ years', '5+ సంవత్సరాలు') : '—'
                } • {data.workers || '—'} {t(lang, 'workers', 'మంది')}</div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                className="bg-teal/5 rounded-xl p-3 border border-teal/10">
                <div className="flex items-center gap-2 mb-1"><MapPin size={15} className="text-teal" /><span className="text-xs font-bold text-primary-text">{t(lang, 'Location', 'ప్రదేశం')}</span></div>
                <div className="text-xs text-muted">{[data.town, data.district, data.state].filter(Boolean).join(', ') || '—'}</div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                className="bg-saffron/5 rounded-xl p-3 border border-saffron/10">
                <div className="flex items-center gap-2 mb-1"><FileText size={15} className="text-saffron" /><span className="text-xs font-bold text-primary-text">{t(lang, 'Documents', 'పత్రాలు')}</span></div>
                <div className="flex flex-wrap gap-1">
                  {data.documents.length > 0 ? data.documents.map(d => (
                    <span key={d} className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-[11px] font-semibold">
                      {d.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                    </span>
                  )) : <span className="text-xs text-muted">{t(lang, 'None added yet', 'ఇంకా జోడించలేదు')}</span>}
                </div>
              </motion.div>
            </div>

            <button onClick={() => { localStorage.removeItem(STORAGE_KEY); navigate('/dashboard'); }}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-forest text-white font-bold text-base rounded-2xl shadow-lg shadow-forest/20 hover:bg-forest-light transition-all">
              {t(lang, 'Go to My Dashboard', 'నా డ్యాష్‌బోర్డ్‌కి వెళ్ళండి')} <ArrowRight size={18} />
            </button>
          </div>
        );

      default: return null;
    }
  };

  /* progress ratio */
  const progress = ((step + 1) / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-cream bg-pattern flex flex-col" onKeyDown={handleKeyDown}>
      {/* ─── top bar ─── */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-forest/8">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-forest flex items-center justify-center"><span className="text-white font-bold text-sm">V</span></div>
            <span className="font-bold text-sm text-primary-text hidden sm:block">ArthSaarthi</span>
          </div>
          {/* language toggle */}
          <button onClick={() => update('language', lang === 'en' ? 'te' : 'en')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest/5 text-sm font-medium text-forest hover:bg-forest/10 transition-colors">
            <Globe size={14} /> {lang === 'en' ? 'తెలుగు' : 'English'}
          </button>
        </div>
        {/* progress bar */}
        <div className="h-1 bg-forest/10">
          <motion.div className="h-full bg-forest rounded-r-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
        </div>
      </div>

      {/* ─── main content ─── */}
      <div className="flex-1 flex items-start justify-center px-4 py-6 sm:py-10 overflow-y-auto">
        <div className="w-full max-w-lg">
          {/* step counter */}
          {step > 0 && step < TOTAL_STEPS - 1 && (
            <p className="text-xs font-semibold text-muted mb-3 text-center">
              {t(lang, `Step ${step} of ${TOTAL_STEPS - 2}`, `దశ ${step} / ${TOTAL_STEPS - 2}`)}
            </p>
          )}

          {/* illustration */}
          {step < TOTAL_STEPS - 1 && <StepIllustration step={step} data={data} />}

          {/* animated step content */}
          <div className="bg-white rounded-2xl p-5 sm:p-6 border border-forest/8 shadow-sm min-h-[280px]">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div key={step} custom={dir}
                variants={slideVariants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.25, ease: 'easeInOut' }}>
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ─── navigation buttons ─── */}
          {step < TOTAL_STEPS - 1 && (
            <div className="flex items-center justify-between mt-5">
              <button onClick={goBack} disabled={step === 0}
                className="flex items-center gap-1 px-4 py-2.5 rounded-xl text-sm font-semibold text-muted hover:text-primary-text hover:bg-white disabled:opacity-0 disabled:pointer-events-none transition-all"
                aria-label="Go back">
                <ChevronLeft size={16} /> {t(lang, 'Back', 'వెనుకకు')}
              </button>

              <div className="flex items-center gap-2">
                {isOptionalStep(step) && (
                  <button onClick={goNext}
                    className="px-4 py-2.5 rounded-xl text-sm font-semibold text-muted hover:text-primary-text hover:bg-white transition-all">
                    {t(lang, 'Skip', 'దాటవేయి')}
                  </button>
                )}
                <motion.button whileTap={{ scale: 0.96 }} onClick={goNext} disabled={!canContinue()}
                  className="flex items-center gap-2 px-6 py-3 bg-forest text-white font-bold rounded-2xl shadow-md shadow-forest/20 disabled:opacity-40 transition-all hover:bg-forest-light"
                  aria-label="Continue">
                  {step === TOTAL_STEPS - 2
                    ? <>{t(lang, 'Complete Setup', 'సెటప్ పూర్తి చేయండి')} <Check size={16} /></>
                    : <>{t(lang, 'Continue', 'కొనసాగించు')} <ChevronRight size={16} /></>}
                </motion.button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
