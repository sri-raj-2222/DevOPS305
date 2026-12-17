import type { Language } from '../types';

/**
 * Universal Multilingual Translation helper for ArthSaarthi AI.
 * Handles Telugu ('te'), Hindi ('hi'), and English ('en').
 */
export function tr(lang: Language = 'te', en: string, te: string, hi?: string): string {
  if (lang === 'hi') {
    return hi || te || en;
  }
  if (lang === 'en') {
    return en;
  }
  return te || en;
}

// Common dictionary for quick lookups
export const dict = {
  // Navigation & Modules
  dashboard: { en: 'Dashboard', te: 'డ్యాష్‌బోర్డ్', hi: 'डैशबोर्ड' },
  transactions: { en: 'Transactions', te: 'లావాదేవీలు', hi: 'लेन-देन' },
  schemes: { en: 'Schemes', te: 'పథకాలు', hi: 'सरकारी योजनाएं' },
  advisor: { en: 'AI Advisor', te: 'AI సలహాదారు', hi: 'AI सलाहकार' },
  simulator: { en: 'Loan Simulator', te: 'రుణ సిమ్యులేటర్', hi: 'ऋण सिम्युलेटर' },
  passport: { en: 'Credit Passport', te: 'క్రెడిట్ పాస్‌పోర్ట్', hi: 'क्रेडिट पासपोर्ट' },
  home: { en: 'Home', te: 'హోమ్', hi: 'होम' },
  records: { en: 'Records', te: 'ఖాతా', hi: 'खाता' },

  // Common Actions
  save: { en: 'Save', te: 'సేవ్ చేయండి', hi: 'सहेजें' },
  confirm: { en: 'Confirm & Save', te: 'నిర్ధారించి సేవ్ చేయండి', hi: 'पुष्टि करें और सहेजें' },
  cancel: { en: 'Cancel', te: 'రద్దు చేయండి', hi: 'रद्द करें' },
  back: { en: 'Back', te: 'వెనుకకు', hi: 'वापस' },
  continue: { en: 'Continue', te: 'కొనసాగించు', hi: 'जारी रखें' },
  filter: { en: 'Filter', te: 'ఫిల్టర్', hi: 'फ़िल्टर' },
  search: { en: 'Search', te: 'శోధించండి', hi: 'खोजें' },
  download: { en: 'Download PDF', te: 'PDF డౌన్‌లోడ్ చేయండి', hi: 'PDF डाउनलोड करें' },
  share: { en: 'Share', te: 'భాగస్వామ్యం చేయండి', hi: 'साझा करें' },
  print: { en: 'Print', te: 'ప్రింట్ చేయండి', hi: 'प्रिंट करें' },
  speak: { en: 'Speak to record income or expense', te: 'ఆదాయం లేదా ఖర్చును రికార్డ్ చేయడానికి మాట్లాడండి', hi: 'आय या खर्च दर्ज करने के लिए बोलें' },
  typeInstead: { en: 'Type Instead', te: 'టైప్ చేయండి', hi: 'टाइप करें' },
  extract: { en: 'Extract & Preview', te: 'లావాదేవీలను సంగ్రహించండి', hi: 'लेन-देन निकालें और देखें' },

  // Financial Terms
  monthlyRevenue: { en: 'Monthly Income', te: 'నెలవారీ ఆదాయం', hi: 'मासिक आय' },
  monthlyExpenses: { en: 'Monthly Expenses', te: 'నెలవారీ ఖర్చులు', hi: 'मासिक खर्च' },
  estimatedProfit: { en: 'Estimated Profit', te: 'అంచనా లాభం', hi: 'अनुमानित लाभ' },
  consistency: { en: 'Record Consistency', te: 'ఖాతా స్థిరత్వం', hi: 'रिकॉर्ड निरंतरता' },
  income: { en: 'Income', te: 'ఆదాయం', hi: 'आय' },
  expense: { en: 'Expense', te: 'ఖర్చు', hi: 'खर्च' },
  profit: { en: 'Net Profit', te: 'నికర లాభం', hi: 'शुद्ध लाभ' },
  savings: { en: 'Savings Balance', te: 'పొదుపు నిల్వ', hi: 'बचत राशि' },
  pendingPayments: { en: 'Pending to Collect', te: 'రావాల్సిన బకాయిలు', hi: 'प्राप्य बकाया' },
  
  // Statuses
  likelyEligible: { en: 'Likely Eligible', te: 'అర్హత ఉండే అవకాశం ఉంది', hi: 'संभावित पात्र' },
  possiblyEligible: { en: 'Possibly Eligible — Info Missing', te: 'సమాచారం అసంపూర్ణం', hi: 'जानकारी अधूरी है' },
  notEligible: { en: 'Not Currently Eligible', te: 'ప్రస్తుతం అర్హత లేదు', hi: 'वर्तमान में पात्र नहीं' },
  verified: { en: 'Verified', te: 'ధృవీకరించబడింది', hi: 'सत्यापित' },
  pending: { en: 'Waiting to sync', te: 'సింక్ కోసం వేచి ఉంది', hi: 'सिंक के लिए प्रतीक्षारत' },
  synced: { en: 'Synced', te: 'సింక్ చేయబడింది', hi: 'सिंक हो गया' },
  comfortable: { en: 'Comfortable', te: 'సౌకర్యవంతమైనది', hi: 'आरामदायक' },
  caution: { en: 'Caution', te: 'జాగ్రత్త అవసరం', hi: 'सावधानी' },
  highRisk: { en: 'High Risk', te: 'అధిక ప్రమాదం', hi: 'उच्च जोखिम' },

  // Greetings
  greetingLakshmi: { en: 'Namaste, Lakshmi', te: 'నమస్కారం, లక్ష్మి', hi: 'नमस्ते, लक्ष्मी' },
  greetingSub: { en: 'Here is how your dairy business is doing.', te: 'మీ పాడి వ్యాపార ఆర్థిక స్థితి వివరాలు ఇక్కడ ఉన్నాయి.', hi: 'यहाँ आपके डेयरी व्यवसाय की वर्तमान स्थिति है।' },
};
