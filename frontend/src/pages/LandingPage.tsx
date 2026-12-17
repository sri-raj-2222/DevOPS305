import { useState, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Mic, BarChart3, Landmark, Bot, Shield, WifiOff,
  ArrowRight, Globe, CheckCircle2,
  Clock, Languages, FileSearch, Smartphone,
  TrendingUp, FileCheck, Calculator, CreditCard,
  Play, Zap, Eye, Lock, MessageSquare, BookOpen, Sparkles,
} from 'lucide-react';

/* ─── animation variants ─── */
const fadeUp: any = {
  hidden: { opacity: 0, y: 32 },
  visible: (i: number = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: i * 0.1, ease: 'easeOut' },
  }),
};

const stagger: any = { visible: { transition: { staggerChildren: 0.1 } } };

/* ─── component ─── */
export default function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);

  /* navbar transparency */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const { scrollYProgress } = useScroll();
  const heroParallax = useTransform(scrollYProgress, [0, 0.25], [0, -40]);

  const smoothScroll = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  /* ─── DATA ─── */
  const impactItems = [
    { icon: Clock, value: '< 20 sec', label: 'to record a transaction' },
    { icon: Languages, value: '3 languages', label: 'in prototype' },
    { icon: FileSearch, value: 'Explainable', label: 'scheme eligibility' },
    { icon: WifiOff, value: 'Offline', label: 'transaction support' },
  ];

  const steps = [
    { num: '01', title: 'Speak naturally', desc: 'Record income or expenses in Telugu, Hindi or English — just like talking to a friend.', icon: Mic, color: '#0F766E' },
    { num: '02', title: 'Build financial records', desc: 'Every voice entry becomes a verified, categorised transaction in your digital khata.', icon: BookOpen, color: '#166534' },
    { num: '03', title: 'Find matching schemes', desc: 'AI compares your profile against government scheme rules and shows why you qualify.', icon: Landmark, color: '#F59E0B' },
    { num: '04', title: 'Receive grounded guidance', desc: 'Get actionable advice backed by evidence — never baseless predictions.', icon: Bot, color: '#16A34A' },
  ];

  const features = [
    {
      icon: Mic, title: 'Voice Bookkeeping', benefit: 'Speak and your finances are recorded — no forms, no typing.',
      preview: (
        <div className="mt-3 bg-forest/5 rounded-xl p-3 space-y-2 text-xs">
          <div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-teal/15 flex items-center justify-center"><Mic size={12} className="text-teal" /></div><span className="text-muted">Listening…</span></div>
          <div className="flex gap-1">{[3,5,8,12,7,10,6,9,4,7,11,5,8].map((h,i) => <div key={i} className="w-1 rounded-full bg-teal/60 animate-pulse" style={{ height: h, animationDelay: `${i*80}ms` }} />)}</div>
          <div className="bg-white rounded-lg p-2 border border-forest/8 text-primary-text font-medium">"పాలు అమ్మి ₹2,500 వచ్చాయి"</div>
        </div>
      ),
    },
    {
      icon: BarChart3, title: 'Financial Dashboard', benefit: 'See revenue, expenses and profit at a glance with clear charts.',
      preview: (
        <div className="mt-3 bg-forest/5 rounded-xl p-3 text-xs">
          <div className="flex justify-between mb-2"><span className="text-muted">Revenue</span><span className="font-bold text-forest">₹46,800</span></div>
          <div className="flex gap-0.5 items-end h-8">{[40,55,45,65,60,75,70,80].map((h,i) => <div key={i} className="flex-1 rounded-t bg-gradient-to-t from-forest to-teal/70" style={{ height: `${h}%` }} />)}</div>
          <div className="flex justify-between mt-2"><span className="text-muted">Expenses</span><span className="font-semibold text-red-600">₹29,450</span></div>
        </div>
      ),
    },
    {
      icon: FileSearch, title: 'Explainable Scheme Matching', benefit: 'See exactly why you qualify — or what documents are missing.',
      preview: (
        <div className="mt-3 bg-forest/5 rounded-xl p-3 text-xs space-y-1.5">
          <div className="flex items-center justify-between"><span className="font-medium text-primary-text">PM MUDRA Shishu</span><span className="px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-bold">94% Match</span></div>
          <div className="flex items-center gap-1 text-green-600"><CheckCircle2 size={10} /> Aadhaar verified</div>
          <div className="flex items-center gap-1 text-green-600"><CheckCircle2 size={10} /> Business &lt; 2 years</div>
          <div className="flex items-center gap-1 text-amber-600"><Clock size={10} /> Udyam — upload needed</div>
        </div>
      ),
    },
    {
      icon: Bot, title: 'Grounded AI Adviser', benefit: 'Every recommendation cites data and rules — no hallucinations.',
      preview: (
        <div className="mt-3 bg-forest/5 rounded-xl p-3 text-xs space-y-2">
          <div className="bg-teal/10 rounded-lg p-2 text-primary-text"><span className="font-medium">AI:</span> Your dairy revenue grew 12% this quarter. Based on MUDRA rules…</div>
          <div className="flex items-center gap-1 text-teal text-[10px]"><Eye size={10} /> <span>View evidence &amp; sources</span></div>
        </div>
      ),
    },
    {
      icon: CreditCard, title: 'Business Health Passport', benefit: 'Build creditworthiness from your daily records — no bank history needed.',
      preview: (
        <div className="mt-3 bg-forest/5 rounded-xl p-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10">
              <svg viewBox="0 0 36 36" className="w-10 h-10 -rotate-90"><circle cx="18" cy="18" r="15" fill="none" stroke="#e5e7eb" strokeWidth="3" /><circle cx="18" cy="18" r="15" fill="none" stroke="#0F766E" strokeWidth="3" strokeDasharray="94.2" strokeDashoffset="29.7" strokeLinecap="round" /></svg>
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-teal">685</span>
            </div>
            <div><div className="font-semibold text-primary-text">Silver Tier</div><div className="text-muted text-[10px]">+23 pts this month</div></div>
          </div>
        </div>
      ),
    },
    {
      icon: WifiOff, title: 'Offline-First Access', benefit: 'Record transactions without internet — data syncs when you reconnect.',
      preview: (
        <div className="mt-3 bg-forest/5 rounded-xl p-3 text-xs space-y-1.5">
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-amber-400" /><span className="text-amber-700 font-medium">Offline mode active</span></div>
          <div className="flex items-center gap-1 text-muted"><CheckCircle2 size={10} className="text-green-500" /> 3 transactions saved locally</div>
          <div className="flex items-center gap-1 text-muted"><Zap size={10} className="text-teal" /> Will sync automatically</div>
        </div>
      ),
    },
  ];

  const trustItems = [
    { icon: Calculator, text: 'Financial calculations use verified formulas' },
    { icon: FileCheck, text: 'Scheme eligibility uses deterministic rules' },
    { icon: BookOpen, text: 'AI responses use curated, cited sources' },
    { icon: Eye, text: 'Users see evidence and missing information' },
    { icon: CheckCircle2, text: 'Transactions require confirmation before saving' },
  ];

  const journeySteps = [
    { icon: Mic, title: 'Voice Entry', desc: 'Lakshmi speaks her daily sales', color: '#0F766E' },
    { icon: TrendingUp, title: 'Financial Insight', desc: 'Dashboard shows profit trends', color: '#166534' },
    { icon: Landmark, title: 'Scheme Match', desc: 'Eligible for PM MUDRA Shishu', color: '#F59E0B' },
    { icon: Calculator, title: 'Loan Simulation', desc: 'EMI fits within her budget', color: '#16A34A' },
    { icon: CreditCard, title: 'Business Passport', desc: 'Credit score rises to Silver', color: '#0F766E' },
  ];

  const navLinks = [
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'Features', id: 'features' },
    { label: 'Trust & Safety', id: 'trust' },
    { label: 'Impact', id: 'journey' },
  ];

  return (
    <div className="min-h-screen bg-cream overflow-x-hidden">
      {/* ━━━ NAVBAR ━━━ */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-xl shadow-sm border-b border-forest/8' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-lg transition-colors ${scrolled ? 'bg-forest text-white' : 'bg-white/20 backdrop-blur-sm text-white'}`}>A</div>
            <span className={`font-bold text-base transition-colors hidden sm:block ${scrolled ? 'text-primary-text' : 'text-white'}`}>ArthSaarthi AI</span>
          </div>
          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map(l => (
              <button key={l.id} onClick={() => smoothScroll(l.id)} className={`text-sm font-medium transition-colors hover:text-teal ${scrolled ? 'text-muted' : 'text-white/80 hover:text-white'}`}>{l.label}</button>
            ))}
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => navigate('/login')}
              className={`text-xs sm:text-sm font-semibold px-3 py-1.5 rounded-xl transition-colors ${
                scrolled ? 'text-forest hover:bg-forest/5' : 'text-white hover:bg-white/10'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/register')}
              className={`hidden sm:inline-block text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded-xl border transition-colors ${
                scrolled ? 'border-forest/20 text-forest hover:bg-forest/5' : 'border-white/20 text-white hover:bg-white/10'
              }`}
            >
              Register
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-3.5 sm:px-4 py-2 bg-saffron text-primary-text text-xs sm:text-sm font-bold rounded-xl hover:bg-saffron-light transition-colors shadow-sm"
            >
              Live Demo
            </button>
          </div>
        </div>
      </nav>

      {/* ━━━ HERO ━━━ */}
      <header className="relative overflow-hidden pt-16">
        <div className="absolute inset-0 bg-gradient-to-br from-forest via-forest-light to-teal" />
        <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        {/* subtle glow */}
        <div className="absolute top-1/3 right-1/4 w-[500px] h-[500px] bg-teal/20 rounded-full blur-[120px]" />

        <motion.div style={{ y: heroParallax }} className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-20 sm:pb-28">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* LEFT */}
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.div variants={fadeUp} custom={0} className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/15 text-white/90 text-xs font-semibold mb-6">
                <Smartphone size={13} /> AI for India's Rural Entrepreneurs
              </motion.div>

              <motion.h1 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-5xl font-extrabold text-white leading-[1.15] tracking-tight">
                Every rural business deserves{' '}
                <span className="text-saffron">intelligent financial guidance.</span>
              </motion.h1>

              <motion.p variants={fadeUp} custom={2} className="text-white/75 text-base sm:text-lg mt-5 max-w-lg leading-relaxed">
                Voice-powered bookkeeping, government scheme discovery, and regional-language business advice — designed for entrepreneurs who run India.
              </motion.p>

              <motion.div variants={fadeUp} custom={3} className="flex flex-wrap gap-3 mt-8">
                <button
                  onClick={() => {
                    navigate('/dashboard');
                    setTimeout(() => window.dispatchEvent(new CustomEvent('arthsaarthi_start_tour')), 300);
                  }}
                  className="group px-6 py-3.5 bg-saffron text-primary-text font-bold rounded-2xl shadow-lg shadow-saffron/25 flex items-center gap-2 hover:bg-saffron-light transition-colors"
                >
                  <Sparkles size={16} />
                  <span>Start Guided Demo</span>
                  <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                </button>
                <button onClick={() => smoothScroll('journey')} className="px-6 py-3.5 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-2xl border border-white/20 hover:bg-white/15 transition-colors flex items-center gap-2">
                  Experience Lakshmi's Journey
                </button>
                <button onClick={() => smoothScroll('how-it-works')} className="px-5 py-3.5 bg-white/5 text-white/80 font-medium rounded-2xl border border-white/10 hover:bg-white/10 transition-colors flex items-center gap-1.5 text-xs sm:text-sm">
                  <Play size={14} /> How It Works
                </button>
              </motion.div>

              <motion.div variants={fadeUp} custom={4} className="flex items-center gap-4 mt-8 text-white/50 text-xs font-medium">
                <span className="flex items-center gap-1"><Mic size={11} /> Voice-first</span>
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span className="flex items-center gap-1"><Eye size={11} /> Explainable</span>
                <span className="w-1 h-1 rounded-full bg-white/30" />
                <span className="flex items-center gap-1"><WifiOff size={11} /> Offline-ready</span>
              </motion.div>
            </motion.div>

            {/* RIGHT — CSS Phone Mockup */}
            <motion.div initial={{ opacity: 0, y: 40, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, delay: 0.3 }} className="flex justify-center lg:justify-end">
              <div className="relative">
                {/* phone frame */}
                <div className="w-[280px] sm:w-[300px] bg-gray-900 rounded-[2.5rem] p-3 shadow-2xl shadow-black/40 border border-gray-700/50">
                  {/* notch */}
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-5 bg-gray-900 rounded-b-2xl z-10" />
                  {/* screen */}
                  <div className="bg-cream rounded-[2rem] overflow-hidden relative">
                    {/* status bar */}
                    <div className="flex justify-between items-center px-6 pt-6 pb-2 text-[10px] text-muted font-medium">
                      <span>9:41</span>
                      <div className="flex gap-1 items-center">
                        <div className="flex gap-[2px]">{[3,5,7,9].map((h,i) => <div key={i} className="w-[3px] rounded-sm bg-forest" style={{ height: h }} />)}</div>
                        <WifiOff size={9} className="text-muted" />
                      </div>
                    </div>

                    {/* app header */}
                    <div className="px-5 pt-2 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-forest flex items-center justify-center"><span className="text-white text-[10px] font-bold">A</span></div>
                        <span className="text-xs font-bold text-primary-text">ArthSaarthi</span>
                      </div>
                    </div>

                    {/* voice message bubble */}
                    <div className="px-4 pb-2">
                      <div className="bg-white rounded-2xl rounded-bl-md p-3.5 shadow-sm border border-forest/8">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-7 h-7 rounded-full bg-teal/15 flex items-center justify-center">
                            <Mic size={13} className="text-teal" />
                          </div>
                          <div>
                            <span className="text-[10px] font-semibold text-primary-text block">Voice Message</span>
                            <span className="text-[9px] text-muted">Just now</span>
                          </div>
                        </div>
                        {/* waveform */}
                        <div className="flex items-center gap-[3px] my-2 px-1">
                          {[4,7,12,8,15,10,13,6,11,14,7,10,5,8,12,9,6,11,7,4].map((h, i) => (
                            <div key={i} className="w-[3px] rounded-full bg-gradient-to-t from-teal to-teal-light waveform-bar" style={{ height: h, animationDelay: `${i * 60}ms` }} />
                          ))}
                        </div>
                        <p className="text-xs font-semibold text-primary-text leading-snug mt-2">
                          "ఈరోజు పాలు అమ్మి ₹2,500 వచ్చాయి."
                        </p>
                        <p className="text-[10px] text-muted mt-0.5 italic">
                          "Today I earned ₹2,500 from milk sales."
                        </p>
                      </div>
                    </div>

                    {/* confirmation card */}
                    <div className="px-4 pb-5">
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 1.2, duration: 0.5 }}
                        className="bg-gradient-to-br from-forest to-teal rounded-2xl p-3.5 text-white"
                      >
                        <div className="flex items-center gap-1.5 mb-2">
                          <CheckCircle2 size={13} />
                          <span className="text-[10px] font-bold uppercase tracking-wide opacity-90">Income Detected</span>
                        </div>
                        <div className="text-xl font-extrabold">₹2,500</div>
                        <div className="text-[10px] opacity-75 mt-0.5">Milk sales • Today</div>
                        <button className="mt-3 w-full py-2 bg-white/20 backdrop-blur-sm rounded-xl text-xs font-bold hover:bg-white/30 transition-colors flex items-center justify-center gap-1.5">
                          <CheckCircle2 size={12} /> Confirm &amp; Save
                        </button>
                      </motion.div>
                    </div>
                  </div>
                </div>
                {/* decorative glow */}
                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-8 bg-saffron/20 blur-2xl rounded-full" />
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* wave separator */}
        <div className="absolute bottom-0 inset-x-0">
          <svg viewBox="0 0 1440 56" fill="none" className="w-full" preserveAspectRatio="none">
            <path d="M0 56L60 46.7C120 37 240 19 360 14C480 9.3 600 19 720 28C840 37 960 46.7 1080 42C1200 37 1320 19 1380 9.3L1440 0V56H0Z" fill="#F8F5ED" />
          </svg>
        </div>
      </header>

      {/* ━━━ IMPACT STRIP ━━━ */}
      <section className="relative -mt-1 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-40px' }} variants={stagger}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {impactItems.map((item, i) => (
              <motion.div key={i} variants={fadeUp} custom={i}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-forest/8 flex items-start gap-3 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-teal/10 flex items-center justify-center shrink-0">
                  <item.icon size={18} className="text-teal" />
                </div>
                <div>
                  <div className="font-extrabold text-primary-text text-lg leading-tight">{item.value}</div>
                  <div className="text-muted text-xs mt-0.5">{item.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ━━━ HOW IT WORKS ━━━ */}
      <section id="how-it-works" className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-teal text-sm font-bold tracking-wide uppercase mb-2">How It Works</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-extrabold text-primary-text">From voice to verified record in seconds</motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
            {/* connecting line — desktop only */}
            <div className="hidden lg:block absolute top-14 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-teal/20 via-forest/20 to-teal/20" />

            {steps.map((step, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                className="relative bg-white rounded-2xl p-6 border border-forest/8 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 relative z-10" style={{ backgroundColor: step.color + '12' }}>
                  <step.icon size={22} style={{ color: step.color }} />
                </div>
                <div className="text-[10px] font-bold text-muted tracking-widest uppercase mb-1">{step.num}</div>
                <h3 className="font-bold text-primary-text text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ FEATURES ━━━ */}
      <section id="features" className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-teal text-sm font-bold tracking-wide uppercase mb-2">Features</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-extrabold text-primary-text">Six pillars of rural business empowerment</motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-muted mt-3 max-w-xl mx-auto">Each feature is designed for simplicity, trust, and real-world impact.</motion.p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                className="bg-cream rounded-2xl p-6 border border-forest/8 hover:shadow-lg transition-shadow group">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-forest/10 flex items-center justify-center group-hover:bg-forest group-hover:text-white transition-colors">
                    <f.icon size={20} className="text-forest group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="font-bold text-primary-text">{f.title}</h3>
                </div>
                <p className="text-sm text-muted">{f.benefit}</p>
                {f.preview}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ TRUST SECTION ━━━ */}
      <section id="trust" className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-teal text-sm font-bold tracking-wide uppercase mb-2">Trust &amp; Safety</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-extrabold text-primary-text">AI explains. Rules decide.</motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-muted mt-3 max-w-lg mx-auto">No black boxes. Every recommendation is traceable, every calculation is verifiable.</motion.p>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="max-w-3xl mx-auto grid sm:grid-cols-2 gap-4">
            {/* visual comparison cards */}
            <motion.div variants={fadeUp} className="bg-white rounded-2xl p-6 border border-forest/8 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center"><MessageSquare size={16} className="text-red-400" /></div>
                <h3 className="font-bold text-primary-text text-sm">Typical AI Chatbot</h3>
              </div>
              <div className="space-y-2 text-sm text-muted">
                <div className="flex items-start gap-2"><span className="text-red-400 mt-0.5 shrink-0">✕</span>"You might be eligible for a loan"</div>
                <div className="flex items-start gap-2"><span className="text-red-400 mt-0.5 shrink-0">✕</span>No explanation of why</div>
                <div className="flex items-start gap-2"><span className="text-red-400 mt-0.5 shrink-0">✕</span>Can't show source rules</div>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} custom={1} className="bg-gradient-to-br from-forest to-teal rounded-2xl p-6 text-white shadow-lg">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center"><Shield size={16} /></div>
                <h3 className="font-bold text-sm">ArthSaarthi AI</h3>
              </div>
              <div className="space-y-2 text-sm text-white/85">
                <div className="flex items-start gap-2"><CheckCircle2 size={14} className="text-saffron mt-0.5 shrink-0" />Eligibility checked against rules</div>
                <div className="flex items-start gap-2"><CheckCircle2 size={14} className="text-saffron mt-0.5 shrink-0" />Shows missing documents</div>
                <div className="flex items-start gap-2"><CheckCircle2 size={14} className="text-saffron mt-0.5 shrink-0" />Cites scheme guidelines</div>
              </div>
            </motion.div>
          </motion.div>

          {/* trust pillars */}
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
            className="mt-10 max-w-3xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {trustItems.map((item, i) => (
              <motion.div key={i} variants={fadeUp} custom={i}
                className="flex items-center gap-3 bg-white rounded-xl p-4 border border-forest/8 text-sm">
                <item.icon size={18} className="text-teal shrink-0" />
                <span className="text-primary-text">{item.text}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ━━━ LAKSHMI JOURNEY ━━━ */}
      <section id="journey" className="py-20 sm:py-28 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.p variants={fadeUp} className="text-teal text-sm font-bold tracking-wide uppercase mb-2">Real Impact</motion.p>
            <motion.h2 variants={fadeUp} custom={1} className="text-3xl sm:text-4xl font-extrabold text-primary-text">Lakshmi's journey in 30 seconds</motion.h2>
            <motion.p variants={fadeUp} custom={2} className="text-muted mt-3 max-w-lg mx-auto">How a dairy farmer in Rajahmundry transforms her daily routine into financial empowerment.</motion.p>
          </motion.div>

          {/* desktop: horizontal */}
          <div className="hidden lg:block">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
              className="flex items-start gap-0 relative">
              {/* connector line */}
              <div className="absolute top-7 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-teal/30 via-forest/30 to-teal/30" />
              {journeySteps.map((s, i) => (
                <motion.div key={i} variants={fadeUp} custom={i} className="flex-1 flex flex-col items-center text-center relative px-2">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-md relative z-10" style={{ backgroundColor: s.color, color: 'white' }}>
                    <s.icon size={24} />
                  </div>
                  {i < journeySteps.length - 1 && (
                    <div className="hidden lg:block absolute top-7 left-[calc(50%+28px)] w-[calc(100%-56px)]">
                      <ArrowRight size={16} className="text-forest/30 absolute -right-2 -top-2" />
                    </div>
                  )}
                  <h4 className="font-bold text-primary-text text-sm">{s.title}</h4>
                  <p className="text-xs text-muted mt-1">{s.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* mobile: vertical timeline */}
          <div className="lg:hidden">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="relative pl-8">
              {/* vertical line */}
              <div className="absolute left-[18px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-teal/30 via-forest/30 to-teal/30" />
              {journeySteps.map((s, i) => (
                <motion.div key={i} variants={fadeUp} custom={i} className="relative flex items-start gap-4 mb-8 last:mb-0">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-md relative z-10 -ml-[23px]" style={{ backgroundColor: s.color, color: 'white' }}>
                    <s.icon size={18} />
                  </div>
                  <div className="pt-1">
                    <h4 className="font-bold text-primary-text text-sm">{s.title}</h4>
                    <p className="text-xs text-muted mt-0.5">{s.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ━━━ FINAL CTA ━━━ */}
      <section className="py-20 sm:py-28 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-forest via-forest-light to-teal" />
        <div className="absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] bg-saffron/10 rounded-full blur-[100px]" />

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
          className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
            From daily records to better business decisions.
          </motion.h2>
          <motion.p variants={fadeUp} custom={1} className="text-white/70 mt-4 max-w-lg mx-auto">
            See how voice-first bookkeeping and explainable AI guidance work together for rural entrepreneurs.
          </motion.p>
          <motion.div variants={fadeUp} custom={2} className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <button onClick={() => navigate('/onboarding')} className="group w-full sm:w-auto px-7 py-4 bg-saffron text-primary-text font-bold rounded-2xl shadow-lg shadow-saffron/25 flex items-center justify-center gap-2 hover:bg-saffron-light transition-colors">
              Start Demo Journey <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button onClick={() => navigate('/dashboard')} className="w-full sm:w-auto px-7 py-4 bg-white/10 backdrop-blur-sm text-white font-semibold rounded-2xl border border-white/20 hover:bg-white/15 transition-colors flex items-center justify-center gap-2">
              <BarChart3 size={16} /> View Financial Dashboard
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* ━━━ FOOTER ━━━ */}
      <footer className="bg-primary-text text-white/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* brand */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center font-bold text-sm text-white">A</div>
                <span className="font-bold text-white">ArthSaarthi AI</span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed">Empowering India's rural micro-entrepreneurs with voice-first, AI-driven financial guidance.</p>
              <div className="flex items-center gap-2 mt-3">
                <span className="px-2 py-0.5 bg-saffron/20 text-saffron text-[10px] font-bold rounded">SIH 2026 Prototype</span>
                <span className="flex items-center gap-1 text-[10px]"><Lock size={9} /> Privacy-first</span>
              </div>
            </div>

            {/* quick links */}
            <div>
              <h4 className="text-white font-semibold text-sm mb-3">Quick Links</h4>
              <div className="space-y-2 text-sm">
                <button onClick={() => navigate('/dashboard')} className="block hover:text-white transition-colors">Dashboard</button>
                <button onClick={() => navigate('/transactions')} className="block hover:text-white transition-colors">Transactions</button>
                <button onClick={() => navigate('/schemes')} className="block hover:text-white transition-colors">Schemes</button>
                <button onClick={() => navigate('/advisor')} className="block hover:text-white transition-colors">AI Advisor</button>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-3">Tools</h4>
              <div className="space-y-2 text-sm">
                <button onClick={() => navigate('/simulator')} className="block hover:text-white transition-colors">Loan Simulator</button>
                <button onClick={() => navigate('/passport')} className="block hover:text-white transition-colors">Credit Passport</button>
                <button onClick={() => navigate('/onboarding')} className="block hover:text-white transition-colors">Onboarding</button>
              </div>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-3">Disclaimer</h4>
              <p className="text-xs text-white/40 leading-relaxed">This is a technology prototype. Not a loan approval platform or official government portal. All data shown is simulated for demonstration.</p>
            </div>
          </div>

          <div className="border-t border-white/10 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/30">
            <span>© 2026 ArthSaarthi AI — SIH Prototype</span>
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/admin/login')}
                className="text-white/40 hover:text-saffron transition-colors text-[11px] underline underline-offset-2 flex items-center gap-1 font-medium"
              >
                <span>⚙️ Admin Demo (Command Center)</span>
              </button>
              <span>Built with ❤ for Bharat's entrepreneurs</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
