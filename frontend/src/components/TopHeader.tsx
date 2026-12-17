import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Bell, Menu, Wifi, WifiOff, AlertTriangle,
  ChevronDown, Check, Sparkles, X, Shield, LogOut,
  User, UserCheck, KeyRound,
} from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import {
  getNetworkMode, setNetworkMode, subscribeNetworkMode,
  getPendingSyncCount, type NetworkMode,
} from '../data/networkStore';
import { subscribeTransactions } from '../data/transactionStore';
import { getCurrentUser, subscribeAuth, logout, type AuthUser } from '../data/userAuthStore';
import type { Language } from '../types';

interface Props {
  userName?: string;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onMenuToggle?: () => void;
  onStartTour?: () => void;
}

export default function TopHeader({
  userName = 'Lakshmi',
  language,
  onLanguageChange,
  onMenuToggle,
  onStartTour,
}: Props) {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(getCurrentUser());
  const [networkMode, setMode] = useState<NetworkMode>(getNetworkMode());
  const [pendingCount, setPendingCount] = useState<number>(getPendingSyncCount());
  const [networkMenuOpen, setNetworkMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  useEffect(() => {
    const unsubMode = subscribeNetworkMode(setMode);
    const unsubTxns = subscribeTransactions(() => setPendingCount(getPendingSyncCount()));
    const unsubAuth = subscribeAuth(setCurrentUser);
    return () => {
      unsubMode();
      unsubTxns();
      unsubAuth();
    };
  }, []);

  const handleLogout = () => {
    logout();
    setProfileMenuOpen(false);
    navigate('/login');
  };

  const displayName = currentUser?.name || userName;
  const userRole = currentUser?.role || 'user';

  const handleSelectNetwork = (mode: NetworkMode) => {
    setNetworkMode(mode);
    setNetworkMenuOpen(false);
  };

  const getNetworkPill = () => {
    switch (networkMode) {
      case 'online':
        return (
          <button
            onClick={() => setNetworkMenuOpen(!networkMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 border border-green-200 text-green-800 text-xs font-bold hover:bg-green-100 transition-colors"
            title="Demo Network Mode: Online"
            aria-label="Network status menu"
          >
            <span className="w-2 h-2 rounded-full bg-green-600 animate-pulse" />
            <Wifi size={13} />
            <span className="hidden sm:inline">Online</span>
            <ChevronDown size={11} className="opacity-60" />
          </button>
        );
      case 'poor':
        return (
          <button
            onClick={() => setNetworkMenuOpen(!networkMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold hover:bg-amber-100 transition-colors"
            title="Demo Network Mode: Poor Connection"
            aria-label="Network status menu"
          >
            <span className="w-2 h-2 rounded-full bg-amber-600" />
            <AlertTriangle size={13} />
            <span className="hidden sm:inline">Poor 2G</span>
            <ChevronDown size={11} className="opacity-60" />
          </button>
        );
      case 'offline':
        return (
          <button
            onClick={() => setNetworkMenuOpen(!networkMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-800 text-xs font-bold hover:bg-red-100 transition-colors"
            title="Demo Network Mode: Offline"
            aria-label="Network status menu"
          >
            <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            <WifiOff size={13} />
            <span className="hidden sm:inline">Offline {pendingCount > 0 && `(${pendingCount})`}</span>
            <ChevronDown size={11} className="opacity-60" />
          </button>
        );
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-forest/8">
      <div className="flex items-center justify-between h-14 px-4 lg:px-6">
        {/* Left Section */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="lg:hidden w-10 h-10 rounded-xl bg-forest/5 flex items-center justify-center text-forest hover:bg-forest/10 transition-colors min-h-[44px] min-w-[44px]"
            aria-label="Toggle Navigation Menu"
          >
            <Menu size={20} />
          </button>

          <div className="hidden lg:flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-black shadow-sm ${
              userRole === 'admin'
                ? 'bg-gradient-to-br from-emerald-600 to-teal'
                : 'bg-gradient-to-br from-forest to-teal'
            }`}>
              {displayName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-1.5 leading-none mb-0.5">
                <span className="text-sm font-bold text-primary-text block">
                  {language === 'te' ? `నమస్కారం, ${displayName}!` : language === 'hi' ? `नमस्ते, ${displayName}!` : `Namaste, ${displayName}!`}
                </span>
                <span className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase tracking-wider ${
                  userRole === 'admin'
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-saffron/20 text-saffron-dark border border-saffron/30'
                }`}>
                  {userRole === 'admin' ? 'Admin' : 'User'}
                </span>
              </div>
              <span className="text-[10px] text-muted font-medium">
                {currentUser?.businessName || (language === 'te' ? 'తూర్పు గోదావరి, AP' : language === 'hi' ? 'पूर्वी गोदावरी, AP' : 'East Godavari, AP')}
              </span>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Admin Command Center Quick Jump (if Admin Role) */}
          {userRole === 'admin' && (
            <Link
              to="/admin"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bold border border-emerald-300 transition-all shadow-sm"
              title="Open Admin Command Center"
            >
              <Shield size={13} className="text-emerald-700" />
              <span className="hidden md:inline">Admin Center</span>
            </Link>
          )}

          {/* Guided Tour Trigger Button */}
          {onStartTour && (
            <button
              onClick={onStartTour}
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-saffron/15 text-saffron-dark hover:bg-saffron/25 text-xs font-bold border border-saffron/30 transition-all shadow-sm"
              title="Start Guided Demo Tour"
            >
              <Sparkles size={13} />
              <span>{language === 'te' ? 'గైడెడ్ డెమో' : language === 'hi' ? 'मार्गदर्शిత टूर' : 'Guided Tour'}</span>
            </button>
          )}

          {/* Network Mode Dropdown Pill */}
          <div className="relative">
            {getNetworkPill()}

            {networkMenuOpen && (
              <div className="absolute right-0 top-11 w-64 bg-white rounded-2xl p-2.5 shadow-2xl border border-forest/10 z-50 space-y-1 text-xs">
                <div className="px-2 py-1 border-b border-forest/5 mb-1">
                  <span className="text-[10px] font-extrabold uppercase text-muted tracking-wider block">
                    Demo Connectivity Toggle
                  </span>
                  <p className="text-[10px] text-muted">
                    Prototype network simulation
                  </p>
                </div>

                {/* 1. Online */}
                <button
                  onClick={() => handleSelectNetwork('online')}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left font-semibold transition-colors ${
                    networkMode === 'online' ? 'bg-green-50 text-green-900 font-bold' : 'hover:bg-cream text-primary-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Wifi size={14} className="text-green-700" />
                    <div>
                      <span className="block text-xs">Online</span>
                      <span className="text-[10px] text-muted">Cloud sync active</span>
                    </div>
                  </div>
                  {networkMode === 'online' && <Check size={14} className="text-green-700" />}
                </button>

                {/* 2. Poor Connection */}
                <button
                  onClick={() => handleSelectNetwork('poor')}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left font-semibold transition-colors ${
                    networkMode === 'poor' ? 'bg-amber-50 text-amber-900 font-bold' : 'hover:bg-cream text-primary-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <AlertTriangle size={14} className="text-amber-700" />
                    <div>
                      <span className="block text-xs">Poor connection</span>
                      <span className="text-[10px] text-muted">2G simulated bandwidth</span>
                    </div>
                  </div>
                  {networkMode === 'poor' && <Check size={14} className="text-amber-700" />}
                </button>

                {/* 3. Offline */}
                <button
                  onClick={() => handleSelectNetwork('offline')}
                  className={`w-full flex items-center justify-between p-2 rounded-xl text-left font-semibold transition-colors ${
                    networkMode === 'offline' ? 'bg-red-50 text-red-900 font-bold' : 'hover:bg-cream text-primary-text'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <WifiOff size={14} className="text-red-600" />
                    <div>
                      <span className="block text-xs">Offline</span>
                      <span className="text-[10px] text-muted">Queues txns in local vault</span>
                    </div>
                  </div>
                  {networkMode === 'offline' && <Check size={14} className="text-red-600" />}
                </button>
              </div>
            )}
          </div>

          {/* Notification Button */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative w-10 h-10 rounded-xl bg-cream border border-forest/8 flex items-center justify-center text-muted hover:text-forest transition-colors min-h-[44px] min-w-[44px]"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute 1.5 top-1.5 right-1.5 w-2 h-2 bg-error rounded-full ring-2 ring-white" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl p-3 shadow-2xl border border-forest/10 z-50 space-y-2 text-xs">
                <div className="flex items-center justify-between pb-1.5 border-b border-forest/5">
                  <span className="font-bold text-primary-text">Notifications</span>
                  <button onClick={() => setNotifOpen(false)} className="text-muted hover:text-primary-text">
                    <X size={13} />
                  </button>
                </div>
                <div className="space-y-1.5">
                  <div className="p-2 bg-cream/70 rounded-xl">
                    <span className="font-bold text-forest block">PMFME Subsidy Matched</span>
                    <span className="text-[11px] text-muted">Upload Udyam certificate to claim 35% capital subsidy.</span>
                  </div>
                  <div className="p-2 bg-cream/70 rounded-xl">
                    <span className="font-bold text-primary-text block">Feed Expense Alert</span>
                    <span className="text-[11px] text-muted">Feed costs increased +12.1% this month compared to July.</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Account / Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setProfileMenuOpen(!profileMenuOpen)}
              className="flex items-center gap-1.5 pl-2 pr-2.5 py-1.5 rounded-full bg-cream border border-forest/10 hover:border-forest/20 text-xs font-bold text-primary-text transition-all"
              aria-label="User profile and account settings"
            >
              <div className="w-6 h-6 rounded-full bg-forest text-white text-[11px] flex items-center justify-center font-black">
                {displayName.charAt(0)}
              </div>
              <ChevronDown size={12} className="text-muted" />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 top-12 w-64 bg-white rounded-2xl p-3 shadow-2xl border border-forest/10 z-50 space-y-2 text-xs">
                <div className="pb-2 border-b border-forest/8">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary-text text-sm block">{displayName}</span>
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                      userRole === 'admin' ? 'bg-emerald-100 text-emerald-800' : 'bg-saffron/20 text-saffron-dark'
                    }`}>
                      {userRole === 'admin' ? 'Admin Role' : 'User Role'}
                    </span>
                  </div>
                  <p className="text-[10px] text-muted truncate mt-0.5">
                    {currentUser?.phone ? `+91 ${currentUser.phone}` : 'Demo Session'}
                  </p>
                </div>

                <div className="space-y-1">
                  {userRole === 'admin' && (
                    <button
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('/admin');
                      }}
                      className="w-full flex items-center gap-2 p-2 rounded-xl text-left font-semibold text-emerald-800 hover:bg-emerald-50 transition-colors"
                    >
                      <Shield size={14} className="text-emerald-700" />
                      <span>Admin Command Center</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('/login');
                    }}
                    className="w-full flex items-center gap-2 p-2 rounded-xl text-left font-semibold text-muted hover:bg-cream hover:text-primary-text transition-colors"
                  >
                    <UserCheck size={14} />
                    <span>Switch Account / Sign In</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 p-2 rounded-xl text-left font-semibold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={14} />
                    <span>Sign Out (లాగ్ అవుట్)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Language Selector */}
          <LanguageSelector current={language} onChange={onLanguageChange} />
        </div>
      </div>
    </header>
  );
}

