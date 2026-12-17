import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock, Phone, ArrowRight, ArrowLeft,
  KeyRound, UserCheck, AlertCircle, Eye,
  EyeOff, UserPlus, CheckCircle2,
} from 'lucide-react';
import LanguageSelector from '../components/LanguageSelector';
import { login, getCurrentUser, type UserRole } from '../data/userAuthStore';
import type { Language } from '../types';

const loginContent: Record<Language, {
  portalBadge: string;
  subtitle: string;
  newReg: string;
  home: string;
  tag: string;
  welcome: string;
  desc: string;
  mobileLabel: string;
  mobilePlaceholder: string;
  passLabel: string;
  passPlaceholder: string;
  signInBtn: string;
  verifying: string;
  noAccount: string;
  regLink: string;
  footer: string;
  errEmptyId: string;
  errEmptyPass: string;
  successAdmin: string;
  successUser: string;
}> = {
  en: {
    portalBadge: 'Secure Portal',
    subtitle: 'AI Financial Advisory & Digital Khata',
    newReg: 'New User Registration',
    home: 'Home',
    tag: 'Sign In to Your Account',
    welcome: 'Welcome Back',
    desc: 'Enter your mobile number and password to access your account.',
    mobileLabel: 'Mobile Number / Phone',
    mobilePlaceholder: 'Enter your 10-digit mobile number',
    passLabel: 'Password',
    passPlaceholder: 'Enter your password',
    signInBtn: 'Sign In',
    verifying: 'Verifying Credentials...',
    noAccount: "Don't have an account yet?",
    regLink: 'Register as a New User',
    footer: "© 2026 ArthSaarthi AI • Empowering India's Rural Micro-Entrepreneurs",
    errEmptyId: 'Please enter your mobile number or ID.',
    errEmptyPass: 'Please enter your password.',
    successAdmin: 'Administrator (/admin)',
    successUser: 'Beneficiary (/dashboard)',
  },
  te: {
    portalBadge: 'సురక్షిత పోర్టల్',
    subtitle: 'AI ఆర్థిక సలహాదారు & డిజిటల్ ఖాతా',
    newReg: 'కొత్త వినియోగదారు నమోదు',
    home: 'హోమ్',
    tag: 'మీ ఖాతాలోకి లాగిన్ అవ్వండి',
    welcome: 'స్వాగతం',
    desc: 'మీ ఖాతాను యాక్సెస్ చేయడానికి మీ మొబైల్ నంబర్ మరియు పాస్‌వర్డ్‌ను నమోదు చేయండి.',
    mobileLabel: 'మొబైల్ నంబర్',
    mobilePlaceholder: '10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి',
    passLabel: 'పాస్‌వర్డ్',
    passPlaceholder: 'మీ పాస్‌వర్డ్‌ను నమోదు చేయండి',
    signInBtn: 'లాగిన్ అవ్వండి',
    verifying: 'పరిశీలిస్తోంది...',
    noAccount: 'ఇంకా ఖాతా లేదా?',
    regLink: 'కొత్త వినియోగదారుగా నమోదు చేసుకోండి',
    footer: '© 2026 అర్థసారథి AI • గ్రామీణ సూక్ష్మ వ్యాపారవేత్తలకు సాధికారత',
    errEmptyId: 'దయచేసి మీ మొబైల్ నంబర్ లేదా ఐడీని నమోదు చేయండి.',
    errEmptyPass: 'దయచేసి మీ పాస్‌వర్డ్‌ను నమోదు చేయండి.',
    successAdmin: 'అడ్మినిస్ట్రేటర్ (/admin)',
    successUser: 'వినియోగదారు (/dashboard)',
  },
  hi: {
    portalBadge: 'सुरक्षित पोर्टल',
    subtitle: 'AI वित्तीय सलाहकार और डिजिटल खाता',
    newReg: 'नया उपयोगकर्ता पंजीकरण',
    home: 'होम',
    tag: 'अपने खाते में साइन इन करें',
    welcome: 'वापसी पर स्वागत है',
    desc: 'अपने खाते तक पहुँचने के लिए अपना मोबाइल नंबर और पासवर्ड दर्ज करें।',
    mobileLabel: 'मोबाइल नंबर',
    mobilePlaceholder: '10 अंकों का मोबाइल नंबर दर्ज करें',
    passLabel: 'पासवर्ड',
    passPlaceholder: 'अपना पासवर्ड दर्ज करें',
    signInBtn: 'साइन इन करें',
    verifying: 'सत्यापित किया जा रहा है...',
    noAccount: 'क्या आपके पास अभी तक कोई खाता नहीं है?',
    regLink: 'नए उपयोगकर्ता के रूप में पंजीकरण करें',
    footer: '© 2026 अर्थसारथी AI • ग्रामीण सूक्ष्म उद्यमियों का सशक्तिकरण',
    errEmptyId: 'कृपया अपना मोबाइल नंबर या आईडी दर्ज करें।',
    errEmptyPass: 'कृपया अपना पासवर्ड दर्ज करें।',
    successAdmin: 'व्यवस्थापक (/admin)',
    successUser: 'लाभार्थी (/dashboard)',
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('arthsaarthi_lang');
    return (saved === 'en' || saved === 'te' || saved === 'hi') ? saved : 'te';
  });

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState<{ role: UserRole; name: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const t = loginContent[language] || loginContent.te;

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    localStorage.setItem('arthsaarthi_lang', newLang);
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: newLang }));
  };

  // Optional redirect path after successful sign-in
  const redirectPath = searchParams.get('redirect');

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');

    if (!identifier.trim()) {
      setError(t.errEmptyId);
      return;
    }
    if (!password) {
      setError(t.errEmptyPass);
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const res = login(identifier, password);
      setIsLoading(false);

      if (res.success && res.user) {
        setSuccessInfo({ role: res.role || 'user', name: res.user.name });
        setTimeout(() => {
          if (res.role === 'admin') {
            navigate('/admin');
          } else {
            navigate(redirectPath || '/dashboard');
          }
        }, 700);
      } else {
        setError(res.error || (language === 'te' ? 'లాగిన్ విఫలమైంది. సరైన వివరాలు నమోదు చేయండి.' : language === 'hi' ? 'लॉगिन विफल रहा। कृपया सही विवरण दर्ज करें।' : 'Authentication failed. Please check your credentials.'));
      }
    }, 450);
  };

  return (
    <div className="min-h-screen bg-cream text-primary-text flex flex-col justify-between relative overflow-hidden font-sans selection:bg-teal selection:text-white">
      {/* Ambient background glows */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(15,118,110,0.08),transparent_40%),radial-gradient(circle_at_85%_80%,rgba(245,158,11,0.08),transparent_50%)] pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, #0F766E 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Top Header */}
      <header className="relative z-30 px-4 sm:px-8 py-5 max-w-7xl mx-auto w-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-forest to-teal flex items-center justify-center font-black text-xl text-white shadow-md shadow-forest/20 group-hover:scale-105 transition-transform">
            V
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-forest">ArthSaarthi AI</span>
              <span className="px-2 py-0.5 rounded-md bg-forest/10 text-forest font-mono text-[10px] font-bold tracking-wider uppercase">
                {t.portalBadge}
              </span>
            </div>
            <p className="text-[11px] text-muted hidden sm:block">{t.subtitle}</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Selector */}
          <LanguageSelector current={language} onChange={handleLanguageChange} />

          <Link
            to="/register"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest/5 hover:bg-forest/10 text-forest text-xs font-bold border border-forest/15 transition-colors"
          >
            <UserPlus size={14} />
            <span className="hidden sm:inline">{t.newReg}</span>
          </Link>
          <Link
            to="/"
            className="hidden md:flex items-center gap-1 px-3 py-2 text-xs font-semibold text-muted hover:text-primary-text transition-colors"
          >
            <ArrowLeft size={13} />
            <span>{t.home}</span>
          </Link>
        </div>
      </header>

      {/* Main Login Card */}
      <main className="relative z-10 max-w-md w-full mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-forest/10 shadow-xl shadow-forest/5 space-y-6"
        >
          {/* Card Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest/10 text-forest text-xs font-bold border border-forest/15">
              <Lock size={13} className="text-teal" />
              <span>{t.tag}</span>
            </div>
            <h1 className="text-2xl font-black text-primary-text tracking-tight">
              {t.welcome}
            </h1>
            <p className="text-xs text-muted leading-relaxed max-w-xs mx-auto">
              {t.desc}
            </p>
          </div>

          {/* Success Feedback Alert */}
          <AnimatePresence>
            {successInfo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center gap-2.5 text-xs text-emerald-800 font-medium"
              >
                <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
                <span>
                  {language === 'te' ? 'స్వాగతం' : language === 'hi' ? 'स्वागत है' : 'Welcome'}, <strong>{successInfo.name}</strong>!{' '}
                  <span className="font-bold uppercase underline">
                    {successInfo.role === 'admin' ? t.successAdmin : t.successUser}
                  </span>
                  ...
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 rounded-2xl border border-red-200 flex items-start gap-2.5 text-xs text-red-700 font-medium">
              <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Mobile Number / Identifier */}
            <div>
              <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                {t.mobileLabel}
              </label>
              <div className="relative">
                <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={identifier}
                  onChange={e => {
                    setIdentifier(e.target.value);
                    setError('');
                  }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all"
                  placeholder={t.mobilePlaceholder}
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[11px] font-bold text-primary-text block uppercase tracking-wider">
                  {t.passLabel}
                </label>
              </div>
              <div className="relative">
                <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all"
                  placeholder={t.passPlaceholder}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary-text"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || !!successInfo}
              className="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-light text-white font-bold text-sm shadow-md shadow-forest/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <UserCheck size={16} />
              <span>{isLoading ? t.verifying : t.signInBtn}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          {/* New User Register CTA */}
          <div className="pt-2 text-center border-t border-forest/8 space-y-2">
            <p className="text-xs text-muted">
              {t.noAccount}
            </p>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:text-forest transition-colors"
            >
              <UserPlus size={14} />
              <span>{t.regLink}</span>
            </Link>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-4 text-center text-xs text-muted border-t border-forest/8">
        <span>{t.footer}</span>
      </footer>
    </div>
  );
}
