import type { User, FinancialSummary, Transaction, GovernmentScheme, Document, AdvisorMessage, CreditPassport, AppNotification } from '../types';

export const mockUser: User = {
  id: 'usr_lakshmi_001',
  name: 'Lakshmi Devi',
  nameLocal: 'లక్ష్మీ దేవి',
  location: 'Rajahmundry',
  district: 'East Godavari',
  state: 'Andhra Pradesh',
  language: 'te',
  businessType: 'Dairy',
  businessName: 'Lakshmi Dairy Farm',
  onboardingComplete: true,
};

export const mockFinancials: FinancialSummary = {
  monthlyRevenue: 46800,
  monthlyExpenses: 29450,
  estimatedProfit: 17350,
  recordConsistency: 86,
  savingsBalance: 52400,
  pendingPayments: 4200,
};

export const mockTransactions: Transaction[] = [
  { id: 'txn_001', date: '2026-08-30', description: 'Milk sale — Morning batch', descriptionLocal: 'పాల అమ్మకం — ఉదయం బ్యాచ్', amount: 2400, type: 'income', category: 'Sales', method: 'cash', verified: true },
  { id: 'txn_002', date: '2026-08-30', description: 'Cattle feed purchase', descriptionLocal: 'పశువుల దాణా కొనుగోలు', amount: 1800, type: 'expense', category: 'Feed', method: 'upi', verified: true },
  { id: 'txn_003', date: '2026-08-29', description: 'Milk sale — Evening batch', descriptionLocal: 'పాల అమ్మకం — సాయంత్రం బ్యాచ్', amount: 1950, type: 'income', category: 'Sales', method: 'cash', verified: true },
  { id: 'txn_004', date: '2026-08-29', description: 'Veterinary check-up', descriptionLocal: 'పశువైద్య పరీక్ష', amount: 850, type: 'expense', category: 'Healthcare', method: 'cash', verified: false },
  { id: 'txn_005', date: '2026-08-28', description: 'Milk sale — Full day', descriptionLocal: 'పాల అమ్మకం — పూర్తి రోజు', amount: 3200, type: 'income', category: 'Sales', method: 'upi', verified: true },
  { id: 'txn_006', date: '2026-08-28', description: 'Electricity bill payment', descriptionLocal: 'విద్యుత్ బిల్లు చెల్లింపు', amount: 1250, type: 'expense', category: 'Utilities', method: 'bank', verified: true },
  { id: 'txn_007', date: '2026-08-27', description: 'Curd and buttermilk sales', descriptionLocal: 'పెరుగు మరియు మజ్జిగ అమ్మకాలు', amount: 1600, type: 'income', category: 'Sales', method: 'cash', verified: true },
  { id: 'txn_008', date: '2026-08-27', description: 'Labour wages — Ramu', descriptionLocal: 'కూలి జీతం — రాము', amount: 3500, type: 'expense', category: 'Labour', method: 'cash', verified: true },
  { id: 'txn_009', date: '2026-08-26', description: 'Bulk milk supply to cooperative', descriptionLocal: 'సహకార సంఘానికి పాల సరఫరా', amount: 5800, type: 'income', category: 'Sales', method: 'bank', verified: true },
  { id: 'txn_010', date: '2026-08-26', description: 'Water tanker', descriptionLocal: 'నీటి ట్యాంకర్', amount: 600, type: 'expense', category: 'Utilities', method: 'cash', verified: true },
  { id: 'txn_011', date: '2026-08-25', description: 'Milk sale — Morning batch', descriptionLocal: 'పాల అమ్మకం — ఉదయం బ్యాచ్', amount: 2200, type: 'income', category: 'Sales', method: 'cash', verified: true },
  { id: 'txn_012', date: '2026-08-25', description: 'Medicine for cow', descriptionLocal: 'ఆవుకు మందు', amount: 450, type: 'expense', category: 'Healthcare', method: 'upi', verified: true },
];

export const mockSchemes: GovernmentScheme[] = [
  {
    id: 'sch_001', name: 'PM MUDRA Yojana — Shishu', nameLocal: 'PM ముద్ర యోజన — శిశు',
    ministry: 'Ministry of Finance',
    description: 'Micro loans up to ₹50,000 for small business owners with minimal documentation requirements.',
    descriptionLocal: 'చిన్న వ్యాపార యజమానులకు కనీస డాక్యుమెంటేషన్ అవసరాలతో ₹50,000 వరకు మైక్రో రుణాలు.',
    eligibility: ['Small business owner', 'Annual turnover under ₹10 lakh', 'Indian citizen'],
    benefits: 'Collateral-free loan up to ₹50,000 at subsidised rates',
    benefitsLocal: 'రాయితీ రేట్ల వద్ద ₹50,000 వరకు హామీ-రహిత రుణం',
    matchScore: 94, status: 'eligible', deadline: '2027-03-31', category: 'credit',
  },
  {
    id: 'sch_002', name: 'National Livestock Mission', nameLocal: 'జాతీయ పశుసంపద మిషన్',
    ministry: 'Ministry of Agriculture',
    description: 'Financial support for dairy entrepreneurs to improve cattle breed, infrastructure and productivity.',
    descriptionLocal: 'పశు జాతిని, మౌలిక సదుపాయాలను మరియు ఉత్పాదకతను మెరుగుపరచడానికి పాడి పారిశ్రామికవేత్తలకు ఆర్థిక సహాయం.',
    eligibility: ['Dairy farmer', 'Minimum 2 milch animals', 'Valid ID proof'],
    benefits: 'Up to 50% subsidy on dairy infrastructure investment',
    benefitsLocal: 'పాడి మౌలిక సదుపాయాల పెట్టుబడిపై 50% వరకు సబ్సిడీ',
    matchScore: 91, status: 'documents-pending', deadline: '2026-12-31', category: 'subsidy',
  },
  {
    id: 'sch_003', name: 'Stand-Up India', nameLocal: 'స్టాండ్-అప్ ఇండియా',
    ministry: 'Ministry of Finance',
    description: 'Loans between ₹10 lakh and ₹1 crore for SC/ST and women entrepreneurs.',
    descriptionLocal: 'SC/ST మరియు మహిళా వ్యాపారవేత్తలకు ₹10 లక్షల నుండి ₹1 కోటి వరకు రుణాలు.',
    eligibility: ['Woman entrepreneur', 'First-time borrower', 'Manufacturing or service sector'],
    benefits: 'Composite loan for business setup including working capital',
    benefitsLocal: 'వర్కింగ్ క్యాపిటల్‌తో సహా వ్యాపార సెటప్ కోసం కాంపోజిట్ లోన్',
    matchScore: 82, status: 'eligible', deadline: '2027-03-31', category: 'credit',
  },
  {
    id: 'sch_004', name: 'PM Kisan Samman Nidhi', nameLocal: 'PM కిసాన్ సమ్మాన్ నిధి',
    ministry: 'Ministry of Agriculture',
    description: 'Direct income support of ₹6,000 per year to small and marginal farmer families.',
    descriptionLocal: 'చిన్న మరియు సన్నకారు రైతు కుటుంబాలకు సంవత్సరానికి ₹6,000 ప్రత్యక్ష ఆదాయ మద్దతు.',
    eligibility: ['Land-holding farmer', 'Valid Aadhaar', 'Bank account linked'],
    benefits: '₹6,000 per year in 3 installments',
    benefitsLocal: '3 వాయిదాల్లో సంవత్సరానికి ₹6,000',
    matchScore: 78, status: 'applied', category: 'subsidy',
  },
  {
    id: 'sch_005', name: 'PMFBY — Crop Insurance', nameLocal: 'PMFBY — పంట భీమా',
    ministry: 'Ministry of Agriculture',
    description: 'Affordable crop insurance scheme to protect against natural calamities.',
    descriptionLocal: 'ప్రకృతి వైపరీత్యాల నుండి రక్షించడానికి అందుబాటులో ఉన్న పంట భీమా పథకం.',
    eligibility: ['All farmers', 'Crop season registered', 'Premium payment'],
    benefits: 'Full insurance cover at 1.5-2% premium',
    benefitsLocal: '1.5-2% ప్రీమియంపై పూర్తి భీమా కవర్',
    matchScore: 65, status: 'not-eligible', category: 'insurance',
  },
];

export const mockDocuments: Document[] = [
  { id: 'doc_001', name: 'Aadhaar Card', nameLocal: 'ఆధార్ కార్డ్', type: 'aadhaar', status: 'available', uploadDate: '2026-01-15' },
  { id: 'doc_002', name: 'PAN Card', nameLocal: 'PAN కార్డ్', type: 'pan', status: 'available', uploadDate: '2026-01-15' },
  { id: 'doc_003', name: 'Bank Passbook', nameLocal: 'బ్యాంక్ పాస్‌బుక్', type: 'bank-passbook', status: 'available', uploadDate: '2026-02-10' },
  { id: 'doc_004', name: 'Udyam Registration', nameLocal: 'ఉద్యమ్ నమోదు', type: 'udyam', status: 'missing' },
  { id: 'doc_005', name: 'Annual Income Certificate', nameLocal: 'వార్షిక ఆదాయ ధృవీకరణ పత్రం', type: 'income-cert', status: 'missing' },
];

export const mockAdvisorMessages: AdvisorMessage[] = [
  {
    id: 'msg_001', role: 'assistant',
    content: 'Namaste Lakshmi! I am your ArthSaarthi assistant. How can I help you today? You can ask me about your finances, government schemes, or loan options.',
    contentLocal: 'నమస్తే లక్ష్మీ! నేను మీ అర్థసారథి సహాయకుడిని. ఈ రోజు నేను మీకు ఎలా సహాయం చేయగలను? మీ ఆర్థిక విషయాలు, ప్రభుత్వ పథకాలు లేదా రుణ ఎంపికల గురించి అడగవచ్చు.',
    timestamp: '2026-08-30T09:00:00', type: 'text',
  },
  {
    id: 'msg_002', role: 'user',
    content: 'What schemes am I eligible for?',
    contentLocal: 'నేను ఏ పథకాలకు అర్హత కలిగి ఉన్నాను?',
    timestamp: '2026-08-30T09:01:00', type: 'voice',
  },
  {
    id: 'msg_003', role: 'assistant',
    content: 'Based on your dairy business profile, you are eligible for 3 government schemes: PM MUDRA Yojana (94% match), National Livestock Mission (91% match), and Stand-Up India (82% match). The MUDRA scheme can provide up to ₹50,000 without collateral. Would you like me to help you apply?',
    contentLocal: 'మీ పాడి వ్యాపార ప్రొఫైల్ ఆధారంగా, మీరు 3 ప్రభుత్వ పథకాలకు అర్హులు: PM ముద్ర యోజన (94% సరిపోలిక), జాతీయ పశుసంపద మిషన్ (91% సరిపోలిక), మరియు స్టాండ్-అప్ ఇండియా (82% సరిపోలిక). ముద్ర పథకం హామీ లేకుండా ₹50,000 వరకు అందించగలదు. దరఖాస్తు చేసుకోవడంలో మీకు సహాయం చేయమంటారా?',
    timestamp: '2026-08-30T09:01:30', type: 'text',
  },
];

export const mockCreditPassport: CreditPassport = {
  score: 685,
  maxScore: 900,
  tier: 'silver',
  factors: [
    { name: 'Business Consistency', nameLocal: 'వ్యాపార స్థిరత్వం', score: 82, maxScore: 100, status: 'good', tip: 'Keep recording transactions daily to improve this score.' },
    { name: 'Revenue Trend', nameLocal: 'ఆదాయ ధోరణి', score: 75, maxScore: 100, status: 'good', tip: 'Your revenue has grown 12% in the last quarter.' },
    { name: 'Document Readiness', nameLocal: 'పత్ర సిద్ధత', score: 60, maxScore: 100, status: 'average', tip: 'Upload your Udyam Registration to improve by 15 points.' },
    { name: 'Savings Habit', nameLocal: 'పొదుపు అలవాటు', score: 68, maxScore: 100, status: 'average', tip: 'Try to save at least 20% of your monthly profit.' },
    { name: 'Repayment History', nameLocal: 'తిరిగి చెల్లింపు చరిత్ర', score: 90, maxScore: 100, status: 'good', tip: 'Excellent! You have never missed a payment.' },
  ],
  history: [
    { month: 'Mar', score: 620 },
    { month: 'Apr', score: 635 },
    { month: 'May', score: 648 },
    { month: 'Jun', score: 660 },
    { month: 'Jul', score: 672 },
    { month: 'Aug', score: 685 },
  ],
};

export const mockNotifications: AppNotification[] = [
  { id: 'not_001', title: 'MUDRA Yojana Deadline', titleLocal: 'ముద్ర యోజన గడువు', message: 'Apply before March 31, 2027 to avail the Shishu category benefits.', timestamp: '2026-08-30T08:00:00', read: false, type: 'action' },
  { id: 'not_002', title: 'Document Reminder', titleLocal: 'పత్రం రిమైండర్', message: 'Upload your Udyam Registration to unlock 2 more scheme benefits.', timestamp: '2026-08-29T10:00:00', read: false, type: 'warning' },
  { id: 'not_003', title: 'Credit Score Update', titleLocal: 'క్రెడిట్ స్కోర్ అప్‌డేట్', message: 'Your credit passport score improved by 13 points this month!', timestamp: '2026-08-28T15:00:00', read: true, type: 'success' },
];

export const monthlyRevenueData = [
  { month: 'Mar', revenue: 38200, expenses: 25800 },
  { month: 'Apr', revenue: 40500, expenses: 26900 },
  { month: 'May', revenue: 42100, expenses: 27200 },
  { month: 'Jun', revenue: 43800, expenses: 28100 },
  { month: 'Jul', revenue: 45200, expenses: 28800 },
  { month: 'Aug', revenue: 46800, expenses: 29450 },
];

export const expenseBreakdown = [
  { name: 'Feed', value: 12500, color: '#166534' },
  { name: 'Labour', value: 7000, color: '#0F766E' },
  { name: 'Utilities', value: 3200, color: '#F59E0B' },
  { name: 'Healthcare', value: 2800, color: '#16A34A' },
  { name: 'Transport', value: 2100, color: '#647067' },
  { name: 'Other', value: 1850, color: '#DC2626' },
];

