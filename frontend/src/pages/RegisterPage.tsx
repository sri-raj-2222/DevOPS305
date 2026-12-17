import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus, User, Phone, KeyRound, Building2,
  MapPin, Globe, ArrowRight, ArrowLeft, CheckCircle2,
  AlertCircle, Eye, EyeOff, Sparkles,
} from 'lucide-react';
import LanguageSelector from '../components/LanguageSelector';
import { registerUser } from '../data/userAuthStore';
import type { Language } from '../types';

const BUSINESS_CATEGORIES: { id: string; label: Record<Language, string> }[] = [
  { id: 'Dairy', label: { te: 'పాడి పరిశ్రమ & పశువుల పెంపకం', en: 'Dairy & Cattle Farming', hi: 'डेयरी और पशुपालन' } },
  { id: 'Kirana Store', label: { te: 'కిరాణా & నిత్యావసర సరుకుల దుకాణం', en: 'Kirana & Grocery Store', hi: 'किराना और जनरल स्टोर' } },
  { id: 'Tailoring & Apparel', label: { te: 'టైలరింగ్ & వస్త్రాల వ్యాపారం', en: 'Tailoring & Garments', hi: 'सिलाई और वस्त्र' } },
  { id: 'Agriculture & Allied', label: { te: 'వ్యవసాయం & ఉద్యానవనం', en: 'Agriculture & Horticulture', hi: 'कृषि और बागवानी' } },
  { id: 'Poultry & Livestock', label: { te: 'పౌల్ట్రీ & మేకలు/గొర్రెల పెంపకం', en: 'Poultry & Goat Rearing', hi: 'मुर्गी और बकरी पालन' } },
  { id: 'Food Stall & Eatery', label: { te: 'టిఫిన్ & ఆహార విక్రయ కేంద్రం', en: 'Food Stall & Catering', hi: 'खान-पान और ढाबा' } },
  { id: 'Handloom & Handicrafts', label: { te: 'చేనేత & హస్తకళలు', en: 'Handloom & Artisans', hi: 'हथकरघा और हस्तशिल्प' } },
  { id: 'Services & Repair', label: { te: 'ఎలక్ట్రికల్ / మెకానిక్ / రిపేర్ సర్వీసెస్', en: 'Electrical / Auto Repair Services', hi: 'मरम्मत और सेवा केंद्र' } },
  { id: 'Other Enterprise', label: { te: 'ఇతర చిన్న వ్యాపారం', en: 'Other Micro-Enterprise', hi: 'अन्य सूक्ष्म व्यवसाय' } },
];

const POPULAR_DISTRICTS = [
  { district: 'East Godavari', state: 'Andhra Pradesh' },
  { district: 'West Godavari', state: 'Andhra Pradesh' },
  { district: 'Krishna', state: 'Andhra Pradesh' },
  { district: 'Guntur', state: 'Andhra Pradesh' },
  { district: 'Visakhapatnam', state: 'Andhra Pradesh' },
  { district: 'Chittoor', state: 'Andhra Pradesh' },
  { district: 'Khammam', state: 'Telangana' },
  { district: 'Warangal', state: 'Telangana' },
  { district: 'Karimnagar', state: 'Telangana' },
];

const registerContent: Record<Language, {
  badge: string;
  subtitle: string;
  signIn: string;
  home: string;
  tag: string;
  title: string;
  desc: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  mobileLabel: string;
  mobilePlaceholder: string;
  categoryLabel: string;
  businessNameLabel: string;
  businessNamePlaceholder: string;
  districtLabel: string;
  langPrefLabel: string;
  passLabel: string;
  passPlaceholder: string;
  confirmPassLabel: string;
  confirmPassPlaceholder: string;
  consent: string;
  submitBtn: string;
  creatingAccount: string;
  haveAccount: string;
  signInLink: string;
  footer: string;
  successTitle: string;
  successDesc: string;
  errName: string;
  errPhone: string;
  errBusiness: string;
  errPassLen: string;
  errPassMatch: string;
  errConsent: string;
}> = {
  en: {
    badge: 'New Registration',
    subtitle: 'Digital Financial Identity for Micro-Enterprises',
    signIn: 'Sign In',
    home: 'Home',
    tag: 'Create Free Business Account',
    title: 'Register as New Entrepreneur',
    desc: 'Unlock AI bookkeeping, matching government schemes, and instant credit health scores.',
    fullNameLabel: 'Full Name *',
    fullNamePlaceholder: 'e.g. Ramesh Kumar',
    mobileLabel: 'Mobile Number *',
    mobilePlaceholder: '10-digit mobile number',
    categoryLabel: 'Business Category *',
    businessNameLabel: 'Enterprise / Shop Name *',
    businessNamePlaceholder: 'e.g. Sri Lakshmi Dairy Farm',
    districtLabel: 'District & State *',
    langPrefLabel: 'Preferred App Language *',
    passLabel: 'Create Password *',
    passPlaceholder: 'Min 4 characters',
    confirmPassLabel: 'Confirm Password *',
    confirmPassPlaceholder: 'Re-enter password',
    consent: 'I agree to create my Digital Khata profile on ArthSaarthi AI and allow secure local storage of my enterprise records for scheme discovery.',
    submitBtn: 'Complete Registration',
    creatingAccount: 'Creating Account...',
    haveAccount: 'Already have an account?',
    signInLink: 'Sign In to Existing Account',
    footer: "© 2026 ArthSaarthi AI • Government of India Hackathon Prototype",
    successTitle: 'Registration Successful!',
    successDesc: 'Assigned role: User. Redirecting to your personal dashboard...',
    errName: 'Please enter your full name.',
    errPhone: 'Please enter a valid 10-digit mobile number.',
    errBusiness: 'Please enter your business or shop name.',
    errPassLen: 'Password must be at least 4 characters long.',
    errPassMatch: 'Passwords do not match. Please re-enter.',
    errConsent: 'Please agree to the digital khata and consent policy.',
  },
  te: {
    badge: 'కొత్త నమోదు',
    subtitle: 'సూక్ష్మ వ్యాపారాల కోసం డిజిటల్ ఆర్థిక గుర్తింపు',
    signIn: 'లాగిన్ అవ్వండి',
    home: 'హోమ్',
    tag: 'ఉచిత వ్యాపార ఖాతాను సృష్టించండి',
    title: 'కొత్త వ్యాపారవేత్తగా నమోదు చేసుకోండి',
    desc: 'AI ఖాతా పుస్తకం, సరిపోయే ప్రభుత్వ పథకాలు మరియు తక్షణ క్రెడిట్ స్కోర్‌ను పొందండి.',
    fullNameLabel: 'పూర్తి పేరు *',
    fullNamePlaceholder: 'ఉదా. రమేష్ కుమార్',
    mobileLabel: 'మొబైల్ నంబర్ *',
    mobilePlaceholder: '10 అంకెల మొబైల్ నంబర్',
    categoryLabel: 'వ్యాపార వర్గం *',
    businessNameLabel: 'వ్యాపారం / దుకాణం పేరు *',
    businessNamePlaceholder: 'ఉదా. శ్రీ లక్ష్మి డెయిరీ ఫామ్',
    districtLabel: 'జిల్లా మరియు రాష్ట్రం *',
    langPrefLabel: 'ప్రాధాన్య యాప్ భాష *',
    passLabel: 'పాస్‌వర్డ్ సృష్టించండి *',
    passPlaceholder: 'కనీసం 4 అక్షరాలు',
    confirmPassLabel: 'పాస్‌వర్డ్ నిర్ధారించండి *',
    confirmPassPlaceholder: 'పాస్‌వర్డ్‌ను మరలా నమోదు చేయండి',
    consent: 'నేను అర్థసారథి AI లో నా డిజిటల్ ఖాతా ప్రొఫైల్‌ను సృష్టించడానికి మరియు రికార్డులను సురక్షితంగా భద్రపరచడానికి అంగీకరిస్తున్నాను.',
    submitBtn: 'నమోదు పూర్తి చేయండి',
    creatingAccount: 'ఖాతా సృష్టించబడుతోంది...',
    haveAccount: 'ఇప్పటికే ఖాతా ఉందా?',
    signInLink: 'ఖాతాలోకి లాగిన్ అవ్వండి',
    footer: '© 2026 అర్థసారథి AI • భారత ప్రభుత్వ హ్యాకథాన్ ప్రోటోటైప్',
    successTitle: 'నమోదు విజయవంతమైంది!',
    successDesc: 'కేటాయించిన పాత్ర: వినియోగదారు. మీ వ్యక్తిగత డ్యాష్‌బోర్డ్‌కు దారి మళ్లిస్తోంది...',
    errName: 'దయచేసి మీ పూర్తి పేరును నమోదు చేయండి.',
    errPhone: 'దయచేసి సరైన 10 అంకెల మొబైల్ నంబర్‌ను నమోదు చేయండి.',
    errBusiness: 'దయచేసి మీ వ్యాపారం లేదా దుకాణం పేరును నమోదు చేయండి.',
    errPassLen: 'పాస్‌వర్డ్ కనీసం 4 అక్షరాలు ఉండాలి.',
    errPassMatch: 'పాస్‌వర్డ్‌లు సరిపోలడం లేదు. దయచేసి మరలా నమోదు చేయండి.',
    errConsent: 'దయచేసి పాలసీ నియమాలకు అంగీకరించండి.',
  },
  hi: {
    badge: 'नया पंजीकरण',
    subtitle: 'सूक्ष्म उद्यमों के लिए डिजिटल वित्तीय पहचान',
    signIn: 'साइन इन करें',
    home: 'होम',
    tag: 'मुफ़्त व्यवसाय खाता बनाएं',
    title: 'नए उद्यमी के रूप में पंजीकरण करें',
    desc: 'AI बहीखाता, उपयुक्त सरकारी योजनाएं और त्वरित क्रेडिट स्कोर अनलॉक करें।',
    fullNameLabel: 'पूरा नाम *',
    fullNamePlaceholder: 'उदा. रमेश कुमार',
    mobileLabel: 'मोबाइल नंबर *',
    mobilePlaceholder: '10 अंकों का मोबाइल नंबर',
    categoryLabel: 'व्यवसाय श्रेणी *',
    businessNameLabel: 'व्यवसाय / दुकान का नाम *',
    businessNamePlaceholder: 'उदा. श्री लक्ष्मी डेयरी फार्म',
    districtLabel: 'ज़िला और राज्य *',
    langPrefLabel: 'पसंदीदा ऐप भाषा *',
    passLabel: 'पासवर्ड बनाएं *',
    passPlaceholder: 'न्यूनतम 4 अक्षर',
    confirmPassLabel: 'पासवर्ड की पुष्टि करें *',
    confirmPassPlaceholder: 'पासवर्ड पुनः दर्ज करें',
    consent: 'मैं अर्थसारथी AI पर अपना डिजिटल खाता प्रोफ़ाइल बनाने और अपने रिकॉर्ड को सुरक्षित रूप से सहेजने के लिए सहमत हूँ।',
    submitBtn: 'पंजीकरण पूरा करें',
    creatingAccount: 'खाता बनाया जा रहा है...',
    haveAccount: 'क्या आपके पास पहले से खाता है?',
    signInLink: 'मौजूदा खाते में साइन इन करें',
    footer: '© 2026 अर्थसारथी AI • भारत सरकार हैकथॉन प्रोटोटाइप',
    successTitle: 'पंजीकरण सफल रहा!',
    successDesc: 'सौंपी गई भूमिका: लाभार्थी। आपके व्यक्तिगत डैशबोर्ड पर निर्देशित किया जा रहा है...',
    errName: 'कृपया अपना पूरा नाम दर्ज करें।',
    errPhone: 'कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें।',
    errBusiness: 'कृपया अपने व्यवसाय या दुकान का नाम दर्ज करें।',
    errPassLen: 'पासवर्ड कम से कम 4 अक्षरों का होना चाहिए।',
    errPassMatch: 'पासवर्ड मेल नहीं खाते। कृपया पुनः दर्ज करें।',
    errConsent: 'कृपया नियमों और शर्तों से सहमत हों।',
  },
};

export default function RegisterPage() {
  const navigate = useNavigate();

  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('arthsaarthi_lang');
    return (saved === 'en' || saved === 'te' || saved === 'hi') ? saved : 'te';
  });

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [businessType, setBusinessType] = useState('Dairy');
  const [businessName, setBusinessName] = useState('');
  const [district, setDistrict] = useState('East Godavari');
  const [state, setState] = useState('Andhra Pradesh');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [consent, setConsent] = useState(true);

  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);

  const t = registerContent[language] || registerContent.te;

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);
    localStorage.setItem('arthsaarthi_lang', newLang);
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: newLang }));
  };

  const handleDistrictChange = (selectedDistrict: string) => {
    setDistrict(selectedDistrict);
    const found = POPULAR_DISTRICTS.find(d => d.district === selectedDistrict);
    if (found) {
      setState(found.state);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError(t.errName);
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      setError(t.errPhone);
      return;
    }

    if (!businessName.trim()) {
      setError(t.errBusiness);
      return;
    }

    if (!password || password.length < 4) {
      setError(t.errPassLen);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.errPassMatch);
      return;
    }

    if (!consent) {
      setError(t.errConsent);
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      const res = registerUser({
        name: name.trim(),
        phone: cleanPhone,
        password: password.trim(),
        businessType,
        businessName: businessName.trim(),
        district,
        state,
        language,
      });

      setIsLoading(false);

      if (res.success && res.user) {
        setRegisteredSuccess(true);
        localStorage.setItem('arthsaarthi_lang', language);
        window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: language }));

        setTimeout(() => {
          navigate('/dashboard');
        }, 800);
      } else {
        setError(res.error || (language === 'te' ? 'నమోదు విఫలమైంది.' : language === 'hi' ? 'पंजीकरण विफल रहा।' : 'Registration failed.'));
      }
    }, 500);
  };

  return (
    <div className="min-h-screen bg-cream text-primary-text flex flex-col justify-between relative overflow-hidden font-sans selection:bg-teal selection:text-white">
      {/* Ambient background glows */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_10%_15%,rgba(15,118,110,0.08),transparent_40%),radial-gradient(circle_at_90%_85%,rgba(245,158,11,0.08),transparent_50%)] pointer-events-none" />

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
                {t.badge}
              </span>
            </div>
            <p className="text-[11px] text-muted hidden sm:block">{t.subtitle}</p>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Selector */}
          <LanguageSelector current={language} onChange={handleLanguageChange} />

          <Link
            to="/login"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest/5 hover:bg-forest/10 text-forest text-xs font-bold border border-forest/15 transition-colors"
          >
            <span>{t.signIn}</span>
            <ArrowRight size={14} />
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

      {/* Main Registration Card */}
      <main className="relative z-10 max-w-2xl w-full mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="bg-white rounded-3xl p-6 sm:p-9 border border-forest/10 shadow-xl shadow-forest/5 space-y-6"
        >
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest/10 text-forest text-xs font-bold border border-forest/15">
              <Sparkles size={13} className="text-teal" />
              <span>{t.tag}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-primary-text tracking-tight">
              {t.title}
            </h1>
            <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
              {t.desc}
            </p>
          </div>

          {/* Success Notification */}
          <AnimatePresence>
            {registeredSuccess && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center gap-3 text-sm text-emerald-800 font-semibold"
              >
                <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                <div>
                  <p className="font-bold">{t.successTitle}</p>
                  <p className="text-xs text-emerald-700 font-normal">{t.successDesc}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error Notification */}
          {error && (
            <div className="p-3 bg-red-50 rounded-2xl border border-red-200 flex items-start gap-2.5 text-xs text-red-700 font-medium">
              <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Registration Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Full Name */}
              <div>
                <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                  {t.fullNameLabel}
                </label>
                <div className="relative">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => {
                      setName(e.target.value);
                      setError('');
                    }}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                  />
                </div>
              </div>

              {/* Mobile Number */}
              <div>
                <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                  {t.mobileLabel}
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={e => {
                      setPhone(e.target.value.replace(/\D/g, ''));
                      setError('');
                    }}
                    placeholder={t.mobilePlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Business Type */}
              <div>
                <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                  {t.categoryLabel}
                </label>
                <select
                  value={businessType}
                  onChange={e => setBusinessType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                >
                  {BUSINESS_CATEGORIES.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.label[language] || b.label.en}
                    </option>
                  ))}
                </select>
              </div>

              {/* Business Name */}
              <div>
                <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                  {t.businessNameLabel}
                </label>
                <div className="relative">
                  <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type="text"
                    required
                    value={businessName}
                    onChange={e => {
                      setBusinessName(e.target.value);
                      setError('');
                    }}
                    placeholder={t.businessNamePlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* District & State */}
              <div>
                <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                  {t.districtLabel}
                </label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <select
                    value={district}
                    onChange={e => handleDistrictChange(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                  >
                    {POPULAR_DISTRICTS.map(d => (
                      <option key={d.district} value={d.district}>
                        {d.district} ({d.state})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Language Preference */}
              <div>
                <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                  {t.langPrefLabel}
                </label>
                <div className="relative">
                  <Globe size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <select
                    value={language}
                    onChange={e => handleLanguageChange(e.target.value as Language)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                  >
                    <option value="te">తెలుగు (Telugu)</option>
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                  {t.passLabel}
                </label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={e => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder={t.passPlaceholder}
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary-text"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                  {t.confirmPassLabel}
                </label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={e => {
                      setConfirmPassword(e.target.value);
                      setError('');
                    }}
                    placeholder={t.confirmPassPlaceholder}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-teal transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Consent Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 text-xs text-muted cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={e => setConsent(e.target.checked)}
                  className="mt-0.5 rounded text-forest focus:ring-forest accent-forest w-4 h-4"
                />
                <span>
                  {t.consent}
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || registeredSuccess}
              className="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-light text-white font-bold text-sm shadow-md shadow-forest/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
            >
              <UserPlus size={16} />
              <span>{isLoading ? t.creatingAccount : t.submitBtn}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          {/* Already have an account link */}
          <div className="pt-2 text-center border-t border-forest/8 space-y-2">
            <p className="text-xs text-muted">
              {t.haveAccount}
            </p>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal hover:text-forest transition-colors"
            >
              <span>{t.signInLink}</span>
              <ArrowRight size={14} />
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
