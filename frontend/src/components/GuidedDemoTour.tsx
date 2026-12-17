import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles, ArrowRight, ArrowLeft, X,
  Mic, Landmark, Bot, Calculator, FileText, User,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  language?: 'en' | 'te';
}

interface TourStep {
  stepNumber: number;
  titleEn: string;
  titleTe: string;
  subtitleEn: string;
  subtitleTe: string;
  route: string;
  icon: typeof Sparkles;
  highlightTextEn: string;
  highlightTextTe: string;
}

const tourSteps: TourStep[] = [
  {
    stepNumber: 1,
    titleEn: '1. Meet Lakshmi (Rural Dairy Entrepreneur)',
    titleTe: '1. లక్ష్మిని కలవండి (పాడి రైతు మహిళ)',
    subtitleEn: 'Lakshmi operates a 3-year-old dairy micro-enterprise in East Godavari, Andhra Pradesh, generating ₹46,800 monthly revenue with 2 workers.',
    subtitleTe: 'లక్ష్మి ఆంధ్రప్రదేశ్‌లోని తూర్పు గోదావరిలో 3 సంవత్సరాల పాడి వ్యాపారాన్ని నెలకు ₹46,800 ఆదాయంతో నడుపుతున్నారు.',
    route: '/dashboard',
    icon: User,
    highlightTextEn: 'Everything starts with Lakshmi’s real business profile and khata records.',
    highlightTextTe: 'లక్ష్మి యొక్క నిజమైన వ్యాపార ప్రొఫైల్ మరియు ఖాతా రికార్డులతో ప్రారంభమవుతుంది.',
  },
  {
    stepNumber: 2,
    titleEn: '2. Record a Transaction by Voice',
    titleTe: '2. వాయిస్ ద్వారా లావాదేవీని నమోదు చేయండి',
    subtitleEn: 'Rural micro-entrepreneurs speak naturally in Telugu or English. ArthSaarthi extracts ₹2,500 milk income and ₹800 cattle feed expense with mandatory human confirmation.',
    subtitleTe: 'తెలుగు లేదా ఇంగ్లీషులో సహజంగా మాట్లాడండి. AI స్వయంచాలకంగా మొత్తం మరియు వర్గాన్ని గుర్తిస్తుంది.',
    route: '/dashboard',
    icon: Mic,
    highlightTextEn: 'Try clicking the green microphone button on the dashboard to test live voice parsing.',
    highlightTextTe: 'డ్యాష్‌బోర్డ్‌లోని గ్రీన్ మైక్ బటన్‌ను క్లిక్ చేసి వాయిస్ ఫ్లోను పరీక్షించండి.',
  },
  {
    stepNumber: 3,
    titleEn: '3. Review Verified Financial Health',
    titleTe: '3. ఆర్థిక ఆరోగ్యాన్ని సమీక్షించండి',
    subtitleEn: 'View Lakshmi’s monthly profit of ₹17,350, 86% record consistency, and deterministic evidence explaining local Godavari mandi feed benchmarks.',
    subtitleTe: 'నెలవారీ లాభం ₹17,350 మరియు గోదావరి మార్కెట్ దాణా రేట్లతో పోల్చిన గణాంకాలను చూడండి.',
    route: '/dashboard',
    icon: Sparkles,
    highlightTextEn: 'Click "Why am I seeing this?" to inspect deterministic rule evidence.',
    highlightTextTe: '"నేను దీన్ని ఎందుకు చూస్తున్నాను?" క్లిక్ చేసి వివరణను తనిఖీ చేయండి.',
  },
  {
    stepNumber: 4,
    titleEn: '4. Discover Matching Schemes',
    titleTe: '4. సరిపోలే ప్రభుత్వ పథకాలను కనుగొనండి',
    subtitleEn: 'Explore rule-based matches for PMFME (35% subsidy), PM MUDRA, and AP YSR Cheyutha. 100% explainable with zero AI hallucinations.',
    subtitleTe: 'PMFME, ముద్రా మరియు AP YSR చేయూత పథకాల అర్హత నిబంధనలను పరిశీలించండి.',
    route: '/schemes',
    icon: Landmark,
    highlightTextEn: 'Side-by-side comparison drawer and missing document checklists unlock higher benefits.',
    highlightTextTe: 'పథకాల పోలిక మరియు పత్రాల చెక్‌లిస్ట్ సహాయంతో ప్రయోజనాలు పొందండి.',
  },
  {
    stepNumber: 5,
    titleEn: '5. Ask the Grounded AI Adviser',
    titleTe: '5. ఆధారాలతో కూడిన సలహాదారుని అడగండి',
    subtitleEn: 'Ask "Can I safely take a loan to buy another cow?". ArthSaarthi evaluates a ₹5,000 EMI against ₹17,350 profit with real DSCR 2.47x math and stress warnings.',
    subtitleTe: 'మరొక ఆవును కొనడానికి లోన్ తీసుకోవచ్చా అని అడగండి — గణాంకాలతో కూడిన ఖచ్చితమైన సలహా లభిస్తుంది.',
    route: '/advisor',
    icon: Bot,
    highlightTextEn: 'Inspect the right-hand Evidence Panel citing exact ledger entries and formulas.',
    highlightTextTe: 'ఖాతా ఆధారాలు మరియు లెక్కలను చూపే ఎవిడెన్స్ ప్యానెల్‌ను గమనించండి.',
  },
  {
    stepNumber: 6,
    titleEn: '6. What-If Business Loan Simulator',
    titleTe: '6. వ్యాపార లోన్ సిమ్యులేటర్',
    subtitleEn: 'Simulate borrowing ₹1,00,000 @ 12% for 24 months. Test seasonal revenue contraction shocks up to -40% to ensure repayment safety before applying.',
    subtitleTe: '₹1,00,000 లోన్ మరియు -40% నష్టపరిహార ఒత్తిడిని సిమ్యులేట్ చేసి భద్రతను పరీక్షించండి.',
    route: '/simulator',
    icon: Calculator,
    highlightTextEn: 'Click "Include in My Passport" to persist your active scenario to the official dossier.',
    highlightTextTe: '"పాస్‌పోర్ట్‌లో చేర్చండి" క్లిక్ చేసి మీ నివేదికలో జోడించండి.',
  },
  {
    stepNumber: 7,
    titleEn: '7. Business Health Passport',
    titleTe: '7. బిజినెస్ హెల్త్ పాస్‌పోర్ట్',
    subtitleEn: 'A presentation-grade digital verification dossier with 6-month cashflow charts, liabilities, document readiness, and instant Print / PDF export.',
    subtitleTe: 'బ్యాంకులకు సమర్పించడానికి QR కోడ్ మరియు PDF ప్రింట్ సౌకర్యంతో కూడిన పూర్తి డిజిటల్ నివేదిక.',
    route: '/passport',
    icon: FileText,
    highlightTextEn: 'Complete end-to-end journey bridging rural entrepreneurs to formal credit!',
    highlightTextTe: 'గ్రామీణ పారిశ్రామికవేత్తలను బ్యాంకింగ్ వ్యవస్థతో అనుసంధానించే పూర్తి పరిష్కారం!',
  },
];

export default function GuidedDemoTour({ isOpen, onClose, language = 'te' }: Props) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      navigate(tourSteps[currentStepIndex].route);
    }
  }, [currentStepIndex, isOpen, navigate]);

  if (!isOpen) return null;

  const currentStep = tourSteps[currentStepIndex];
  const StepIcon = currentStep.icon;

  const handleNext = () => {
    if (currentStepIndex < tourSteps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      navigate(tourSteps[nextIdx].route);
    } else {
      onClose();
    }
  };

  const handleBack = () => {
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      navigate(tourSteps[prevIdx].route);
    }
  };

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-end sm:items-center justify-center p-3 sm:p-4">
      {/* Dimmed backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-xs pointer-events-auto"
      />

      {/* Tour Card */}
      <motion.div
        initial={{ y: 50, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 50, opacity: 0, scale: 0.96 }}
        transition={{ type: 'spring', damping: 25, stiffness: 250 }}
        className="relative w-full max-w-lg bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border-2 border-forest/20 pointer-events-auto space-y-4 shadow-black/25"
      >
        {/* Top Progress Header */}
        <div className="flex items-center justify-between pb-3 border-b border-forest/8">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-forest/10 text-forest flex items-center justify-center font-bold text-xs">
              <StepIcon size={14} />
            </span>
            <div>
              <span className="text-[10px] font-extrabold uppercase text-saffron tracking-wider block">
                SIH Guided Demo Tour
              </span>
              <span className="text-xs font-bold text-primary-text">
                Step {currentStep.stepNumber} of {tourSteps.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {/* Step Dots */}
            <div className="flex items-center gap-1 mr-2">
              {tourSteps.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentStepIndex
                      ? 'w-5 bg-forest'
                      : idx < currentStepIndex
                      ? 'w-2 bg-teal'
                      : 'w-1.5 bg-cream-dark'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-cream hover:bg-forest/10 flex items-center justify-center text-muted hover:text-primary-text transition-colors"
              aria-label="Close tour"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Title & Subtitle */}
        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-extrabold text-primary-text leading-snug">
            {language === 'te' ? currentStep.titleTe : currentStep.titleEn}
          </h3>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            {language === 'te' ? currentStep.subtitleTe : currentStep.subtitleEn}
          </p>
        </div>

        {/* Spotlight Callout */}
        <div className="p-3 bg-teal/5 border border-teal/15 rounded-2xl text-xs text-teal font-semibold flex items-center gap-2">
          <Sparkles size={14} className="shrink-0 text-teal" />
          <span>{language === 'te' ? currentStep.highlightTextTe : currentStep.highlightTextEn}</span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-forest/5">
          <button
            onClick={onClose}
            className="text-xs font-bold text-muted hover:text-primary-text px-3 py-2 rounded-xl"
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            {currentStepIndex > 0 && (
              <button
                onClick={handleBack}
                className="px-3.5 py-2 rounded-xl bg-cream text-xs font-bold text-primary-text hover:bg-forest/5 transition-colors flex items-center gap-1"
              >
                <ArrowLeft size={13} />
                <span>Back</span>
              </button>
            )}

            <button
              onClick={handleNext}
              className="px-5 py-2.5 bg-forest text-white rounded-xl text-xs font-bold hover:bg-forest-light transition-all flex items-center gap-1.5 shadow-md shadow-forest/15"
            >
              <span>{currentStepIndex === tourSteps.length - 1 ? 'Finish Tour' : 'Next Step'}</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
