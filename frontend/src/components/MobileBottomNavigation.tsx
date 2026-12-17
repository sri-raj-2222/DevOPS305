import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ArrowLeftRight, Landmark, MessageCircle, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Language } from '../types';

interface Props {
  language?: Language;
}

const mobileNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, labelEn: 'Home', labelTe: 'హోమ్', labelHi: 'होम' },
  { to: '/transactions', icon: ArrowLeftRight, labelEn: 'Records', labelTe: 'ఖాతా', labelHi: 'खाता' },
  { to: '/schemes', icon: Landmark, labelEn: 'Schemes', labelTe: 'పథకాలు', labelHi: 'योजनाएं' },
  { to: '/advisor', icon: MessageCircle, labelEn: 'Advisor', labelTe: 'సలహాదారు', labelHi: 'सलाहकार' },
  { to: '/passport', icon: Shield, labelEn: 'Passport', labelTe: 'పాస్‌పోర్ట్', labelHi: 'पासपोर्ट' },
];

export default function MobileBottomNavigation({ language = 'te' }: Props) {
  const getLabel = (item: typeof mobileNavItems[0]) => {
    if (language === 'te') return item.labelTe;
    if (language === 'hi') return item.labelHi;
    return item.labelEn;
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-t border-forest/8 safe-area-bottom">
      <div className="flex items-center justify-around h-16 px-1">
        {mobileNavItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1 px-3 rounded-xl text-xs font-medium transition-all min-w-[56px] ${
                isActive ? 'text-forest font-bold' : 'text-muted'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <item.icon size={22} />
                  {isActive && (
                    <motion.div
                      layoutId="mobile-nav-dot"
                      className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 bg-saffron rounded-full"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </div>
                <span>{getLabel(item)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

