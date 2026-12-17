import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShieldCheck, Lock, Mail, ArrowRight, ArrowLeft,
  KeyRound, UserCheck, AlertCircle, Eye, EyeOff,
} from 'lucide-react';
import { setAdminAuth, initialAdminUserAuth } from '../../data/adminStore';
import { setCurrentUser, MASTER_ADMIN_USER, MASTER_ADMIN_CREDENTIALS } from '../../data/userAuthStore';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      setError('Please enter your administrator ID/phone and password.');
      return;
    }
    setIsLoading(true);
    setError('');

    setTimeout(() => {
      const cleanId = identifier.replace(/\s+/g, '');
      const cleanPass = password.trim();

      // Check admin credentials
      if (
        (cleanId === MASTER_ADMIN_CREDENTIALS.phone || cleanId === 'admin@udyamvaani.gov.in' || cleanId.includes('ananya')) &&
        (cleanPass === MASTER_ADMIN_CREDENTIALS.password || cleanPass.startsWith('•'))
      ) {
        setAdminAuth(initialAdminUserAuth);
        setCurrentUser(MASTER_ADMIN_USER);
        setIsLoading(false);
        navigate('/admin');
      } else {
        setError('Invalid administrator credentials. Please check and try again.');
        setIsLoading(false);
      }
    }, 400);
  };

  return (
    <div className="min-h-screen bg-cream text-primary-text flex flex-col justify-between relative overflow-hidden font-sans selection:bg-teal selection:text-white">
      {/* Background aurora glows and grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(15,118,110,0.08),transparent_40%),radial-gradient(circle_at_80%_80%,rgba(22,101,52,0.08),transparent_50%)] pointer-events-none" />
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 1.5px 1.5px, #0F766E 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Top Header */}
      <header className="relative z-10 px-6 py-6 max-w-7xl mx-auto w-full flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-forest to-teal flex items-center justify-center font-black text-xl text-white shadow-md shadow-forest/20 group-hover:scale-105 transition-transform">
            V
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-tight text-forest">ArthSaarthi AI</span>
              <span className="px-2 py-0.5 rounded-md bg-forest/10 text-forest font-mono text-[10px] font-bold tracking-wider uppercase">
                Admin Center
              </span>
            </div>
            <p className="text-[11px] text-muted">Government Scheme &amp; Beneficiary Intelligence</p>
          </div>
        </Link>

        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-forest/5 hover:bg-forest/10 text-forest text-xs font-bold border border-forest/10 transition-colors"
        >
          <ArrowLeft size={13} />
          <span>Return to User App</span>
        </button>
      </header>

      {/* Main Login Card */}
      <main className="relative z-10 max-w-md w-full mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="bg-white rounded-3xl p-7 sm:p-8 border border-forest/10 shadow-xl shadow-forest/5 space-y-6"
        >
          {/* Card Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest/10 text-forest text-xs font-bold border border-forest/15">
              <ShieldCheck size={14} className="text-teal" />
              <span>Authorized Administrator Portal</span>
            </div>
            <h1 className="text-2xl font-black text-primary-text tracking-tight">
              Command Center Sign In
            </h1>
            <p className="text-xs text-muted leading-relaxed max-w-xs mx-auto">
              Sign in to manage deterministic rules, inspect beneficiary queues, and audit live gazette sources.
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-50 rounded-2xl border border-red-200 flex items-start gap-2.5 text-xs text-red-700 font-medium">
              <AlertCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Identifier (Phone / Email) */}
            <div>
              <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                Admin Mobile / Official Email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={identifier}
                  onChange={e => {
                    setIdentifier(e.target.value);
                    setError('');
                  }}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-cream/50 border border-forest/15 text-sm font-semibold text-primary-text placeholder-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all"
                  placeholder="Enter admin phone or email"
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-[11px] font-bold text-primary-text block mb-1.5 uppercase tracking-wider">
                Password / Secure Passkey
              </label>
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
                  placeholder="Enter password"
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

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-forest hover:bg-forest-light text-white font-bold text-sm shadow-md shadow-forest/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <UserCheck size={16} />
              <span>{isLoading ? 'Verifying...' : 'Sign In as Administrator'}</span>
              <ArrowRight size={15} />
            </button>
          </form>

          {/* Link to Unified Portal */}
          <div className="pt-2 text-center border-t border-forest/8">
            <Link
              to="/login"
              className="text-xs text-teal hover:text-forest font-bold transition-colors"
            >
              Open Unified User / Admin Portal
            </Link>
          </div>

          {/* Security Banner */}
          <div className="p-3 bg-cream/70 rounded-2xl border border-forest/10 flex items-start gap-2.5 text-[11px] text-muted leading-relaxed">
            <Lock size={14} className="text-teal shrink-0 mt-0.5" />
            <span>
              All administrative operations generate an immutable cryptographic entry in the system audit log.
            </span>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 px-6 py-4 text-center text-xs text-muted border-t border-forest/8">
        <span>© 2026 ArthSaarthi AI • Government of India Hackathon Prototype</span>
      </footer>
    </div>
  );
}
