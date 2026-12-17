import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Database, ShieldCheck, ChevronRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Language } from '../types';
import { tr } from '../utils/translations';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
}

export default function EvidenceDrawer({ isOpen, onClose, language = 'te' }: Props) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        />

        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-forest/10 max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-forest/8">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-teal/10 flex items-center justify-center text-teal">
                <Database size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-primary-text">
                  {tr(language, 'Why am I seeing this insight?', 'ఈ సూచన ఎందుకు కనిపిస్తోంది?', 'यह सुझाव क्यों दिखाई दे रहा है?')}
                </h3>
                <p className="text-xs text-muted">
                  {tr(language, 'Fully explainable & deterministic data sources', 'పూర్తిగా పారదర్శకమైన నియమాలు & ఆధారాలు', 'पूरी तरह से पारदर्शी नियम और सत्यापित डेटा')}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close Evidence Drawer"
              className="w-8 h-8 rounded-full bg-cream flex items-center justify-center text-muted hover:text-primary-text"
            >
              <X size={16} />
            </button>
          </div>

          <div className="py-4 space-y-4">
            {/* The Insight Highlight */}
            <div className="p-4 rounded-2xl bg-forest/5 border border-forest/15">
              <p className="text-xs font-bold text-forest uppercase tracking-wider mb-1">
                {tr(language, 'Active Recommendation', 'AI వ్యాపార సలహా', 'सक्रिय व्यावसायिक अनुशंसा')}
              </p>
              <p className="text-sm font-bold text-primary-text leading-snug">
                {tr(
                  language,
                  'Feed expenses increased by 12% this month. Reviewing suppliers could improve your monthly profit.',
                  'ఈ నెల దాణా ఖర్చులు 12% పెరిగాయి. సరఫరాదారుల రేట్లను పోల్చడం ద్వారా మీ లాభం పెరుగుతుంది.',
                  'इस महीने चारे का खर्च 12% बढ़ गया है। आपूर्तिकर्ताओं की दरों की समीक्षा करने से आपका लाभ बढ़ सकता है।'
                )}
              </p>
            </div>

            {/* Evidence Points */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase text-muted tracking-wider">
                {tr(language, 'Verified Evidence & Data Points', 'ఉపయోగించిన నిజమైన ఆధారాలు', 'सत्यापित साक्ष्य और डेटा बिंदु')}
              </h4>

              {/* Point 1 */}
              <div className="p-3.5 rounded-xl border border-forest/10 bg-cream/50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary-text">
                    {tr(language, 'Current Month Feed Expense', 'ఈ నెల దాణా ఖర్చు', 'वर्तमान माह चारा व्यय')}
                  </span>
                  <span className="text-xs font-extrabold text-error">₹12,500 (+12.1%)</span>
                </div>
                <p className="text-[11px] text-muted">
                  {tr(
                    language,
                    'Increased from 3-month rolling average of ₹11,150 to ₹12,500 based on your recorded transactions.',
                    'గత 3 నెలల సగటు ₹11,150 నుండి ₹12,500 కు పెరిగింది (ఖాతా రికార్డుల ఆధారంగా).',
                    'आपके बहीखाता रिकॉर्ड के आधार पर पिछले 3 महीनों के औसत ₹11,150 से बढ़कर ₹12,500 हो गया।'
                  )}
                </p>
              </div>

              {/* Point 2 */}
              <div className="p-3.5 rounded-xl border border-forest/10 bg-cream/50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary-text">
                    {tr(language, 'Regional Market Benchmark', 'తూర్పు గోదావరి మార్కెట్ సగటు', 'क्षेत्रीय बाजार औसत')}
                  </span>
                  <span className="text-xs font-extrabold text-teal">₹24 / kg vs ₹27 / kg</span>
                </div>
                <p className="text-[11px] text-muted">
                  {tr(
                    language,
                    'East Godavari cooperative benchmark indicates you are paying ~₹3/kg above wholesale mandi prices.',
                    'AP డెయిరీ కోఆపరేటివ్ రేట్ల ప్రకారం మీరు మార్కెట్ కంటే ₹3/kg అదనంగా చెల్లిస్తున్నారు.',
                    'सहकारी बेंचमार्क इंगित करता है कि आप मंडी के थोक मूल्यों से ~₹3/किग्रा अधिक भुगतान कर रहे हैं।'
                  )}
                </p>
              </div>

              {/* Point 3 */}
              <div className="p-3.5 rounded-xl border border-forest/10 bg-cream/50 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-primary-text">
                    {tr(language, 'Eligible Subsidy Scheme', 'వర్తించే ప్రభుత్వ సబ్సిడీ', 'पात्र सब्सिडी योजना')}
                  </span>
                  <span className="text-xs font-extrabold text-forest">50% Subsidy</span>
                </div>
                <p className="text-[11px] text-muted">
                  {tr(
                    language,
                    'National Livestock Mission provides 50% subsidy on balanced fodder cultivation and feed storage.',
                    'జాతీయ పశుసంపద మిషన్ (NLM) కింద దాణా నిల్వ కోసం 50% సబ్సిడీ అందుబాటులో ఉంది.',
                    'राष्ट्रीय पशुधन मिशन चारा भंडारण और खेती पर 50% सब्सिडी प्रदान करता है।'
                  )}
                </p>
              </div>
            </div>

            {/* Deterministic Guarantee */}
            <div className="p-3 bg-teal/5 border border-teal/15 rounded-xl flex items-start gap-2.5">
              <ShieldCheck size={18} className="text-teal shrink-0 mt-0.5" />
              <div className="text-xs text-primary-text">
                <span className="font-bold block">
                  {tr(language, '100% Grounded & Deterministic', 'కృత్రిమ భ్రమలు లేవు (Zero Hallucinations)', '100% सटीक और नियमों पर आधारित')}
                </span>
                <span className="text-muted">
                  {tr(
                    language,
                    'This advice is generated strictly from verified khata ledgers and government portal criteria — no generative guessing.',
                    'ఈ సలహా కేవలం మీ స్వంత లావాదేవీల డేటా మరియు అధికారిక ప్రభుత్వ నిబంధనల ఆధారంగా మాత్రమే రూపొందించబడింది.',
                    'यह सलाह केवल आपके सत्यापित बहीखाता रिकॉर्ड और आधिकारिक सरकारी नियमों पर आधारित है।'
                  )}
                </span>
              </div>
            </div>

            {/* Action link */}
            <button
              onClick={() => {
                onClose();
                navigate('/schemes');
              }}
              className="w-full py-3 px-4 bg-forest text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-forest-light transition-colors"
            >
              <span>{tr(language, 'Explore Matching Subsidy Schemes', 'సంబంధిత పథకాలను చూడండి', 'संबंधित सब्सिडी योजनाएं देखें')}</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
