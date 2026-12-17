import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, Landmark, MessageCircle,
  Calculator, Shield, LogOut, ShieldCheck,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { getCurrentUser, subscribeAuth, logout, type AuthUser } from '../data/userAuthStore';
import type { Language } from '../types';

interface Props {
  language?: Language;
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, labelEn: 'Dashboard', labelTe: 'డ్యాష్‌బోర్డ్', labelHi: 'डैशबोर्ड' },
  { to: '/transactions', icon: ArrowLeftRight, labelEn: 'Transactions', labelTe: 'లావాదేవీలు', labelHi: 'लेन-देन' },
  { to: '/schemes', icon: Landmark, labelEn: 'Schemes', labelTe: 'పథకాలు', labelHi: 'యोजनाएं' },
  { to: '/advisor', icon: MessageCircle, labelEn: 'AI Advisor', labelTe: 'AI సలహాదారు', labelHi: 'AI सलाहकार' },
  { to: '/simulator', icon: Calculator, labelEn: 'Loan Simulator', labelTe: 'రుణ సిమ్యులేటర్', labelHi: 'ऋण सिम्युलेटर' },
  { to: '/passport', icon: Shield, labelEn: 'Credit Passport', labelTe: 'క్రెడిట్ పాస్‌పోర్ట్', labelHi: 'क्रेडिट पासपोर्ट' },
];

export default function DesktopSidebar({ language = 'te' }: Props) {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(getCurrentUser());

  useEffect(() => {
    const unsub = subscribeAuth(setCurrentUser);
    return () => unsub();
  }, []);

  const getItemLabel = (item: typeof navItems[0]) => {
    if (language === 'te') return item.labelTe;
    if (language === 'hi') return item.labelHi;
    return item.labelEn;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-forest/8 h-screen sticky top-0">
      <div className="p-5 border-b border-forest/8">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-forest to-teal flex items-center justify-center shadow-md shadow-forest/15">
            <span className="text-white font-bold text-lg">A</span>
          </div>
          <div>
            <h1 className="text-base font-bold text-forest leading-tight">ArthSaarthi</h1>
            <p className="text-[11px] text-muted font-medium">
              {language === 'te' ? 'AI వ్యాపార సహాయకుడు' : language === 'hi' ? 'AI व्यापार सहायक' : 'AI Business Assistant'}
            </p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-forest text-white shadow-md shadow-forest/20'
                  : 'text-muted hover:bg-forest/5 hover:text-primary-text'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={20} />
                <span>{getItemLabel(item)}</span>
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 w-1 h-6 bg-saffron rounded-r-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}

        {/* If user has admin role, show dedicated Admin command center entry */}
        {currentUser?.role === 'admin' && (
          <div className="pt-2 mt-2 border-t border-forest/8">
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-emerald-800 text-white shadow-md shadow-emerald-900/20'
                    : 'text-emerald-800 bg-emerald-50/70 hover:bg-emerald-100/80 border border-emerald-200/60'
                }`
              }
            >
              <ShieldCheck size={20} className="text-emerald-600" />
              <span>{language === 'te' ? 'అడ్మిన్ కమాండ్ సెంటర్' : language === 'hi' ? 'व्यवस्थापक केंद्र' : 'Admin Center'}</span>
            </NavLink>
          </div>
        )}
      </nav>
      <div className="p-3 border-t border-forest/8">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-muted hover:bg-error/5 hover:text-error transition-all"
        >
          <LogOut size={20} />
          <span>{language === 'te' ? 'లాగ్ అవుట్' : language === 'hi' ? 'लॉग आउट' : 'Log out'}</span>
        </button>
      </div>
    </aside>
  );
}


