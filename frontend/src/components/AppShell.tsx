import { Outlet } from 'react-router-dom';
import { useState, useEffect } from 'react';
import TopHeader from './TopHeader';
import DesktopSidebar from './DesktopSidebar';
import MobileBottomNavigation from './MobileBottomNavigation';
import OfflineBanner from './OfflineBanner';
import GuidedDemoTour from './GuidedDemoTour';
import { ToastProvider } from './ToastProvider';
import type { Language } from '../types';

export default function AppShell() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('arthsaarthi_lang');
    return (saved === 'en' || saved === 'te' || saved === 'hi') ? saved : 'te';
  });
  const [tourOpen, setTourOpen] = useState(false);

  const handleSetLanguage = (newLang: Language) => {
    setLanguage(newLang);
    localStorage.setItem('arthsaarthi_lang', newLang);
    window.dispatchEvent(new CustomEvent('arthsaarthi_lang_change', { detail: newLang }));
  };

  useEffect(() => {
    const handleLangSync = (e: any) => {
      if (e.detail && (e.detail === 'en' || e.detail === 'te' || e.detail === 'hi')) {
        setLanguage(e.detail);
      }
    };
    window.addEventListener('arthsaarthi_lang_change', handleLangSync);
    return () => window.removeEventListener('arthsaarthi_lang_change', handleLangSync);
  }, []);

  // Allow child pages or buttons to trigger tour globally via custom event
  useEffect(() => {
    const handleTriggerTour = () => setTourOpen(true);
    window.addEventListener('arthsaarthi_start_tour', handleTriggerTour);
    return () => window.removeEventListener('arthsaarthi_start_tour', handleTriggerTour);
  }, []);

  return (
    <ToastProvider>
      <div className="min-h-screen bg-cream bg-pattern flex flex-col">
        {/* Network State Banner */}
        <OfflineBanner />

        <div className="flex flex-1">
          {/* Desktop Navigation Sidebar */}
          <DesktopSidebar language={language} />

          <div className="flex-1 min-w-0 flex flex-col">
            {/* Top Header */}
            <TopHeader
              userName="Lakshmi"
              language={language}
              onLanguageChange={handleSetLanguage}
              onStartTour={() => setTourOpen(true)}
            />

            {/* Main Page Viewport */}
            <main className="flex-1 p-4 lg:p-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
              <Outlet context={{ language, setLanguage: handleSetLanguage, onStartTour: () => setTourOpen(true) }} />
            </main>
          </div>
        </div>

        {/* Mobile Navigation */}
        <MobileBottomNavigation language={language} />

        {/* Guided Demo Tour */}
        <GuidedDemoTour
          isOpen={tourOpen}
          onClose={() => setTourOpen(false)}
          language={language === 'en' ? 'en' : 'te'}
        />
      </div>
    </ToastProvider>
  );
}
