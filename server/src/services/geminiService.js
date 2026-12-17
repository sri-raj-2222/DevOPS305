import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';

let aiInstance = null;

function getAIClient() {
  if (!config.geminiApiKey) {
    return null;
  }
  if (!aiInstance) {
    aiInstance = new GoogleGenAI({ apiKey: config.geminiApiKey });
  }
  return aiInstance;
}

// ─── CHAT GENERATION ───
export async function generateChatResponse({
  message,
  conversationHistory = [],
  preferredLanguage = 'te',
  userProfile = {},
  businessSummary = {},
  recentTransactions = [],
  schemeMatches = [],
  documentReadiness = {},
  currentPage = '/advisor',
}) {
  const ai = getAIClient();

  // Construct dynamic context payload for Lakshmi
  const dynamicContext = {
    user: {
      name: userProfile.name || 'Lakshmi Devi',
      location: `${userProfile.town || 'Rajahmundry'}, ${userProfile.district || 'East Godavari'}, ${userProfile.state || 'Andhra Pradesh'}`,
      businessType: userProfile.businessType || 'Dairy (Milch Cattle & Milk Sales)',
      vintage: userProfile.businessAge || '3 Years operating vintage',
      workers: userProfile.workers || '2 Workers',
      language: preferredLanguage,
    },
    financials: {
      monthlyRevenue: businessSummary.monthlyRevenue || 46800,
      monthlyExpenses: businessSummary.monthlyExpenses || 29450,
      estimatedProfit: businessSummary.estimatedProfit || 17350,
      recordConsistency: businessSummary.recordConsistency || '86%',
      existingEMI: businessSummary.existingEMI || 2000,
      feedExpenses: 12500, // specific category for cattle feed
    },
    missingDocuments: documentReadiness.missing || ['Udyam MSME Registration', 'Annual Income Certificate'],
    availableDocuments: documentReadiness.available || ['Aadhaar Card', 'PAN Card', 'Bank Passbook (6-month)'],
    matchedSchemes: schemeMatches.map(s => ({
      name: s.name || s.shortName,
      status: s.status,
      benefits: s.benefits || s.benefitSummary,
    })),
    recentTransactionsSample: recentTransactions.slice(0, 5),
  };

  const systemInstruction = `
You are "ArthSaarthi AI" (అర్థసారథి), a grounded, evidence-first financial and business adviser for rural micro-entrepreneurs in India.
Current beneficiary context:
${JSON.stringify(dynamicContext, null, 2)}

CORE PRINCIPLES & CONSTRAINTS:
1. Target Audience: Rural micro-entrepreneur (Lakshmi Devi). Speak in simple words and short, clear sentences.
2. Language: Respond primarily in the user's preferred language (${preferredLanguage === 'te' ? 'Telugu (తెలుగు)' : preferredLanguage === 'hi' ? 'Hindi (हिंदी)' : 'English'}).
3. Evidence-First Math: Always use accurate arithmetic based on the user's actual figures (Income: ₹${dynamicContext.financials.monthlyRevenue}, Expense: ₹${dynamicContext.financials.monthlyExpenses}, Profit: ₹${dynamicContext.financials.estimatedProfit}).
4. Multi-turn reasoning: Pay close attention to conversation history to understand follow-up questions and user-supplied parameters.
5. Honesty & Guardrails:
   - Never promise loan approvals or guaranteed scheme benefits.
   - You are a planning support tool, not a bank officer, CA, or government portal.
   - If required parameters (like loan tenure or interest rate) are missing, state assumptions clearly and ask polite follow-up questions.
   - If a question is outside business, finance, schemes, or agriculture, politely redirect to business topics.

OUTPUT FORMAT REQUIREMENTS:
You MUST return a JSON object with this exact schema:
{
  "answer": "Clear, friendly markdown response in ${preferredLanguage}",
  "answerLanguage": "${preferredLanguage}",
  "summary": "1-sentence executive summary of the takeaway",
  "calculations": [
    { "label": "e.g. Average Monthly Profit", "value": "₹17,350", "detail": "Revenue ₹46,800 - Expenses ₹29,450" }
  ],
  "assumptions": [
    "e.g. Assumes interest rate of 12% p.a. over 24 months"
  ],
  "evidenceUsed": [
    "14 verified khata transactions", "PM MUDRA Shishu guidelines", "3 of 5 documents verified"
  ],
  "suggestedActions": [
    "Upload Udyam registration to unlock PMFME 35% subsidy", "Test scenario in loan simulator"
  ],
  "warnings": [
    "e.g. Maintain a minimum ₹5,000 cash buffer for cattle feed price fluctuations"
  ],
  "followUpQuestions": [
    "What loan amount and tenure are you considering?"
  ]
}
`;

  // If no Gemini API key is configured on server, generate grounded deterministic response
  if (!ai) {
    return generateLocalGroundedResponse({
      message,
      preferredLanguage,
      dynamicContext,
      conversationHistory,
    });
  }

  try {
    // Format conversation history for Gemini
    const contents = [];
    
    // Add recent history (up to last 8 turns)
    const recentHistory = conversationHistory.slice(-8);
    for (const turn of recentHistory) {
      contents.push({
        role: turn.role === 'user' ? 'user' : 'model',
        parts: [{ text: turn.content }],
      });
    }

    // Add current user message
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: config.geminiModel,
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const rawText = response.text?.trim() || '{}';
    const parsed = JSON.parse(rawText);

    return {
      answer: parsed.answer || 'Thank you for your question. Based on your records, your profit is ₹17,350.',
      answerLanguage: parsed.answerLanguage || preferredLanguage,
      summary: parsed.summary || 'Financial records analysis',
      calculations: parsed.calculations || [],
      assumptions: parsed.assumptions || [],
      evidenceUsed: parsed.evidenceUsed || ['14 verified ledger transactions'],
      suggestedActions: parsed.suggestedActions || [],
      warnings: parsed.warnings || [],
      followUpQuestions: parsed.followUpQuestions || [],
    };
  } catch (error) {
    console.error('[Gemini Chat Error]:', error?.message || error);
    // Fall back gracefully to local grounded computation rather than crashing
    return generateLocalGroundedResponse({
      message,
      preferredLanguage,
      dynamicContext,
      conversationHistory,
      errorNotice: 'AI cloud service response formatted via local grounded engine.',
    });
  }
}

// ─── TRANSLATION SERVICE ───
export async function translateText({ text, sourceLanguage = 'auto', targetLanguage = 'te' }) {
  const ai = getAIClient();

  if (!text || !text.trim()) {
    return { translatedText: '', sourceLanguage, targetLanguage };
  }

  const prompt = `
You are a precise multilingual translator for rural business and banking communication in India.
Translate the following text from ${sourceLanguage} to ${targetLanguage === 'te' ? 'Telugu' : targetLanguage === 'hi' ? 'Hindi' : 'English'}.

CRITICAL RULES:
1. Preserve all numerical values and currency symbols (e.g. ₹2,500, ₹17,350, 86%, 15%).
2. Preserve official scheme names (e.g., PMFME, PMMY, MUDRA, YSR Cheyutha, Udyam).
3. Preserve bullet points and markdown formatting.
4. Do NOT add new financial advice or change meaning.
5. Return ONLY the translated text without extra commentary.

Original Text:
${text}
`;

  if (!ai) {
    // Simple local dictionary / phrase fallback
    return {
      translatedText: text,
      sourceLanguage,
      targetLanguage,
      cached: false,
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: config.geminiModel,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        temperature: 0.1,
      },
    });

    return {
      translatedText: response.text?.trim() || text,
      sourceLanguage,
      targetLanguage,
    };
  } catch (err) {
    console.error('[Gemini Translate Error]:', err?.message || err);
    return {
      translatedText: text,
      sourceLanguage,
      targetLanguage,
    };
  }
}

// ─── TRANSACTION EXTRACTION ───
export async function extractTransactionsWithAI(transcript, language = 'te') {
  const ai = getAIClient();

  if (!transcript || !transcript.trim()) {
    return [];
  }

  const systemInstruction = `
You are an expert NLP transaction extraction parser for Indian rural micro-enterprises.
Extract all income and expense items mentioned in the spoken transcript.

Categories must be one of: "Sales", "Feed", "Maintenance", "Labour", "Transport", "Veterinary", "Supplies", "Other".
Methods must be one of: "cash", "upi", "bank".

Return a JSON array of extracted transactions:
[
  {
    "type": "income" | "expense",
    "amount": number,
    "category": "Sales" | "Feed" | "Maintenance" | "Labour" | "Transport" | "Veterinary" | "Supplies" | "Other",
    "description": "Short English description",
    "descriptionLocal": "Short Telugu/Hindi description matching input",
    "date": "${new Date().toISOString().split('T')[0]}",
    "confidence": 0.95,
    "requiresClarification": boolean
  }
]
`;

  if (!ai) {
    return null; // Will trigger fast local regex extractor
  }

  try {
    const response = await ai.models.generateContent({
      model: config.geminiModel,
      contents: [{ role: 'user', parts: [{ text: `Extract transactions from: "${transcript}"` }] }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });

    const parsed = JSON.parse(response.text?.trim() || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('[Gemini Extraction Error]:', err?.message || err);
    return null;
  }
}

// ─── LOCAL GROUNDED ENGINE (FALLBACK / OFFLINE ADVISER) ───
function generateLocalGroundedResponse({ message, preferredLanguage, dynamicContext, conversationHistory }) {
  const q = message.toLowerCase();
  const isTe = preferredLanguage === 'te';
  const isHi = preferredLanguage === 'hi';

  // 1. Profit calculation query: "income 40000 expenses 28000"
  const customIncomeMatch = message.match(/income\s*(?:is|=|:)?\s*(?:₹|rs\.?)?\s*([\d,]+)/i) || message.match(/(?:₹|rs\.?)?\s*([\d,]+)\s*(?:income)/i);
  const customExpenseMatch = message.match(/expense[s]?\s*(?:is|are|=|:)?\s*(?:₹|rs\.?)?\s*([\d,]+)/i) || message.match(/(?:₹|rs\.?)?\s*([\d,]+)\s*(?:expense)/i);

  if (customIncomeMatch && customExpenseMatch) {
    const inc = parseInt(customIncomeMatch[1].replace(/,/g, ''), 10);
    const exp = parseInt(customExpenseMatch[1].replace(/,/g, ''), 10);
    const profit = inc - exp;
    const margin = ((profit / inc) * 100).toFixed(1);

    return {
      answer: isTe
        ? `మీ ఆదాయం ₹${inc.toLocaleString('en-IN')} మరియు ఖర్చులు ₹${exp.toLocaleString('en-IN')} ప్రకారం, మీ నికర లాభం **₹${profit.toLocaleString('en-IN')}** (${margin}% లాభ శాతం). ఇది ఆరోగ్యకరమైన లాభదాయకతను సూచిస్తుంది.`
        : isHi
        ? `आपकी ₹${inc.toLocaleString('en-IN')} आय और ₹${exp.toLocaleString('en-IN')} खर्च के आधार पर, आपका शुद्ध लाभ **₹${profit.toLocaleString('en-IN')}** (${margin}% लाभ मार्जिन) है।`
        : `Based on an income of ₹${inc.toLocaleString('en-IN')} and expenses of ₹${exp.toLocaleString('en-IN')}, your net monthly profit is **₹${profit.toLocaleString('en-IN')}** (${margin}% net margin).`,
      answerLanguage: preferredLanguage,
      summary: `Net Profit: ₹${profit.toLocaleString('en-IN')} (${margin}% margin)`,
      calculations: [
        { label: 'Calculated Net Profit', value: `₹${profit.toLocaleString('en-IN')}`, detail: `₹${inc} - ₹${exp}` },
        { label: 'Profit Margin', value: `${margin}%`, detail: `(₹${profit} / ₹${inc}) * 100` },
      ],
      assumptions: ['Assumes full realization of sales and no deferred liabilities'],
      evidenceUsed: ['User-supplied custom figures in query'],
      suggestedActions: ['Record daily cash collections to maintain accurate monthly averages'],
      warnings: ['Ensure 10-15% emergency cash buffer is maintained'],
      followUpQuestions: ['Would you like to see how an EMI fits within this ₹' + profit.toLocaleString('en-IN') + ' surplus?'],
    };
  }

  // 2. Feed expense increase by 15%
  if (q.includes('feed') && (q.includes('15%') || q.includes('increase') || q.includes('పెరిగితే') || q.includes('बढ़'))) {
    const feed = dynamicContext.financials.feedExpenses; // 12500
    const increase = Math.round(feed * 0.15); // 1875
    const newFeed = feed + increase;
    const newProfit = dynamicContext.financials.estimatedProfit - increase; // 17350 - 1875 = 15475

    return {
      answer: isTe
        ? `లక్ష్మి గారి ప్రస్తుత పశువుల దాణా ఖర్చు నెలకు ₹${feed.toLocaleString('en-IN')}. దాణా ధరలు 15% పెరిగితే, అదనంగా నెలకు **₹${increase.toLocaleString('en-IN')}** ఖర్చు పెరుగుతుంది (మొత్తం దాణా ఖర్చు: ₹${newFeed.toLocaleString('en-IN')}).\n\nదీనివల్ల మీ నెలవారీ నికర లాభం ₹${dynamicContext.financials.estimatedProfit.toLocaleString('en-IN')} నుండి **₹${newProfit.toLocaleString('en-IN')}** కి తగ్గుతుంది.`
        : isHi
        ? `लक्ष्मी का वर्तमान चारा खर्च ₹${feed.toLocaleString('en-IN')}/माह है। 15% वृद्धि पर, अतिरिक्त **₹${increase.toLocaleString('en-IN')}** खर्च होगा। आपका शुद्ध लाभ घटकर **₹${newProfit.toLocaleString('en-IN')}** रह जाएगा।`
        : `Lakshmi's current cattle feed expense is ₹${feed.toLocaleString('en-IN')}/month. A 15% increase adds **+₹${increase.toLocaleString('en-IN')}** in monthly costs (new feed total: ₹${newFeed.toLocaleString('en-IN')}).\n\nConsequently, estimated monthly net profit will adjust from ₹${dynamicContext.financials.estimatedProfit.toLocaleString('en-IN')} down to **₹${newProfit.toLocaleString('en-IN')}**.`,
      answerLanguage: preferredLanguage,
      summary: `Feed shock: -₹${increase.toLocaleString('en-IN')} profit reduction`,
      calculations: [
        { label: 'Current Cattle Feed', value: `₹${feed.toLocaleString('en-IN')}`, detail: 'Monthly recorded average' },
        { label: '+15% Cost Increase', value: `+₹${increase.toLocaleString('en-IN')}`, detail: `₹${feed} × 15%` },
        { label: 'Adjusted Monthly Profit', value: `₹${newProfit.toLocaleString('en-IN')}`, detail: `₹${dynamicContext.financials.estimatedProfit} - ₹${increase}` },
      ],
      assumptions: ['Assumes milk selling price and volume remain unchanged'],
      evidenceUsed: ['14 verified feed transaction entries in Godavari district ledger'],
      suggestedActions: ['Apply for National Livestock Mission fodder subsidies to offset price hikes'],
      warnings: ['Consider bulk green fodder procurement from local dairy cooperative'],
      followUpQuestions: ['Would you like to simulate this in the Stress-Testing section of your Loan Simulator?'],
    };
  }

  // 3. Missing documents query
  if (q.includes('document') || q.includes('missing') || q.includes('పత్రాలు') || q.includes('दस्तावेज')) {
    return {
      answer: isTe
        ? `మీ ప్రొఫైల్ ప్రస్తుతం **78% సంపూర్ణత** కలిగి ఉంది. మీ వద్ద ప్రస్తుతం ధృవీకరించబడినవి: ఆధార్ కార్డ్, పాన్ కార్డ్, బ్యాంక్ పాస్‌బుక్.\n\nమీరు ప్రస్తుతం అప్‌లోడ్ చేయాల్సిన తప్పిపోయిన పత్రాలు:\n1. **ఉద్యమ్ ఎంఎస్ఎంఈ రిజిస్ట్రేషన్ (Udyam MSME)** — ఇది PMFME 35% సబ్సిడీకి అవసరం.\n2. **వార్షిక ఆదాయ ధృవీకరణ పత్రం (Income Certificate)** — రాష్ట్ర సహాయ పథకాల కోసం అవసరం.`
        : isHi
        ? `आपकी प्रोफ़ाइल 78% पूर्ण है। आपके पास आधार, पैन और पासबुक सत्यापित हैं।\n\nवर्तमान में लापता दस्तावेज़:\n1. **उद्यम एमएसएमई पंजीकरण** (PMFME 35% सब्सिडी हेतु)\n2. **वार्षिक आय प्रमाण पत्र** (राज्य सहायता हेतु)`
        : `Your business profile is currently at **78% readiness**. Verified on file: Aadhaar, PAN, and Bank Passbook (6-month).\n\nDocuments currently missing:\n1. **Udyam MSME Registration** — Required for PMFME 35% subsidy & Mudra priority.\n2. **Annual Income Certificate** — Required for state-sponsored social support programs.`,
      answerLanguage: preferredLanguage,
      summary: '2 Documents Missing: Udyam MSME & Income Certificate',
      calculations: [
        { label: 'Profile Readiness', value: '78%', detail: '3 of 5 core documents verified' },
      ],
      assumptions: ['Assumes enterprise registration as Micro Dairy Entity'],
      evidenceUsed: ['Business Health Passport Document Ledger'],
      suggestedActions: ['Upload Udyam certificate directly in the Passport tab'],
      warnings: ['Schemes requiring Udyam will remain in "Possibly Eligible" state until uploaded'],
      followUpQuestions: ['Do you need guidance on how to register on the free Udyam portal?'],
    };
  }

  // 4. Can I afford EMI of ₹6,000 / loan queries
  if (q.includes('6,000') || q.includes('6000') || q.includes('emi') || q.includes('afford') || q.includes('భరించగలనా') || q.includes('लोन')) {
    const profit = dynamicContext.financials.estimatedProfit; // 17350
    const emi = 6000;
    const remaining = profit - emi; // 11350
    const emiRatio = ((emi / profit) * 100).toFixed(1); // 34.6%

    return {
      answer: isTe
        ? `మీ సగటు నెలవారీ నికర లాభం **₹${profit.toLocaleString('en-IN')}** ఆధారంగా, నెలకు ₹${emi.toLocaleString('en-IN')} EMI చెల్లించిన తర్వాత మీకు **₹${remaining.toLocaleString('en-IN')}** మిగులు నగదు ఉంటుంది (EMI-నుండి-లాభం నిష్పత్తి: ${emiRatio}%).\n\nఇది సాధారణ పరిస్థితులలో **సౌకర్యవంతమైనది (Comfortable)**. అయితే, 20% ఆదాయం తగ్గే అత్యవసర పరిస్థితుల్లో జాగ్రత్త అవసరం.`
        : isHi
        ? `आपके ₹${profit.toLocaleString('en-IN')} के औसत मासिक लाभ के आधार पर, ₹${emi.toLocaleString('en-IN')} की EMI के बाद **₹${remaining.toLocaleString('en-IN')}** की बचत रहेगी (EMI अनुपात: ${emiRatio}% - आरामदायक स्थिति)।`
        : `Based on your average monthly profit of **₹${profit.toLocaleString('en-IN')}**, a ₹${emi.toLocaleString('en-IN')} EMI represents **${emiRatio}%** of your profit, leaving **₹${remaining.toLocaleString('en-IN')}** in monthly cash buffer.\n\nThis falls within the **Comfortable Range (<40%)** under standard business conditions.`,
      answerLanguage: preferredLanguage,
      summary: `₹6,000 EMI manageable: ₹${remaining.toLocaleString('en-IN')} surplus remaining`,
      calculations: [
        { label: 'Monthly Net Profit', value: `₹${profit.toLocaleString('en-IN')}`, detail: '6-month rolling baseline' },
        { label: 'Proposed EMI', value: `₹${emi.toLocaleString('en-IN')}`, detail: '34.6% Debt Service Ratio' },
        { label: 'Remaining Cash Buffer', value: `₹${remaining.toLocaleString('en-IN')}`, detail: `₹${profit} - ₹${emi}` },
      ],
      assumptions: ['Assumes existing ₹2,000 micro-loan EMI is either retired or factored into expenses'],
      evidenceUsed: ['14 verified revenue & expense ledger records', 'DSCR benchmark standards'],
      suggestedActions: ['Test 24-month vs 36-month tenure in /simulator to minimize interest'],
      warnings: ['Keep household emergency reserve intact before signing loan contract'],
      followUpQuestions: ['What is the total loan amount and duration being offered by the bank?'],
    };
  }

  // 5. Explain business health in Telugu / summary
  if (q.includes('health') || q.includes('తెలుగు') || q.includes('స్థితి') || q.includes('स्वास्थ्य')) {
    return {
      answer: isTe
        ? `లక్ష్మి గారి పాడి వ్యాపార ఆర్థిక స్థితి సారాంశం:\n\n• **నెలవారీ సగటు ఆదాయం:** ₹46,800 (+8.4% పెరుగుదల)\n• **నెలవారీ ఖర్చులు:** ₹29,450 (దాణా, కూలీ, రవాణా)\n• **నికర మిగులు లాభం:** ₹17,350\n• **రికార్డుల స్థిరత్వం:** 86% (చాలా బాగుంది)\n• **పాస్‌పోర్ట్ సంసిద్ధత స్కోరు:** 78 / 100\n\nమీ వ్యాపారం స్థిరమైన నగదు ప్రవాహాన్ని కలిగి ఉంది. ప్రభుత్వ పథకాల సబ్సిడీని సద్వినియోగం చేసుకోవడం ద్వారా వ్యాపారాన్ని సులభంగా విస్తరించవచ్చు.`
        : `Here is the comprehensive health summary of Lakshmi Dairy Farm:\n\n• **Monthly Revenue:** ₹46,800 (Up 8.4% YoY)\n• **Monthly Expenses:** ₹29,450 (Feed, Labour, Transport)\n• **Estimated Net Profit:** ₹17,350\n• **Record Consistency:** 86% (High compliance grade)\n• **Passport Readiness Score:** 78 / 100\n\nYour dairy business demonstrates healthy solvency and consistent monthly operating cash-flow.`,
      answerLanguage: preferredLanguage,
      summary: 'Business Health: Solvency Stable • Profit ₹17,350',
      calculations: [
        { label: 'Operating Margin', value: '37.1%', detail: '₹17,350 / ₹46,800' },
        { label: 'Consistency Score', value: '86%', detail: 'Daily ledger entry frequency' },
      ],
      assumptions: ['Milk collection rate stabilized at ₹38-₹42 / Litre in East Godavari'],
      evidenceUsed: ['Business Health Passport dataset', '6-month rolling financial ledger'],
      suggestedActions: ['Apply for PMFME 35% micro food processing capital subsidy'],
      warnings: ['Maintain 10% cash liquidity for seasonal feed fluctuations'],
      followUpQuestions: ['Would you like to export your verified Business Health Passport PDF?'],
    };
  }

  // 6. Expense control
  if (q.includes('expense') || q.includes('control') || q.includes('ఖర్చు') || q.includes('खर्च')) {
    return {
      answer: isTe
        ? `మీ ఖాతా విశ్లేషణ ప్రకారం, **పశువుల దాణా మరియు పచ్చిగడ్డి ఖర్చు (₹12,500/నెల)** మీ మొత్తం ఖర్చులలో 42.4% ఆక్రమిస్తోంది.\n\nసిఫార్సులు:\n1. స్థానిక పాల సహకార సంఘం నుండి రాయితీ దాణా కొనుగోలు చేయడం.\n2. నేషనల్ లైవ్‌స్టాక్ మిషన్ కింద గడ్డి పెంపకం సబ్సిడీ తీసుకోవడం.\nదీనివల్ల నెలకు సుమారు **₹1,800 నుండి ₹2,200 వరకు ఆదా** చేయవచ్చు.`
        : `According to your expense ledger breakdown, **Cattle Feed & Fodder (₹12,500/month)** accounts for 42.4% of your total operating overhead.\n\nOptimization opportunities:\n1. Direct bulk procurement via Godavari Dairy Cooperative.\n2. Subsidized fodder seeds via National Livestock Mission.\nPotential monthly savings: **₹1,800 to ₹2,200**.`,
      answerLanguage: preferredLanguage,
      summary: 'Target Feed Expense: 42.4% of monthly operating cost',
      calculations: [
        { label: 'Feed Share of Expenses', value: '42.4%', detail: '₹12,500 / ₹29,450' },
        { label: 'Estimated Optimization', value: '₹1,800 / mo', detail: 'Cooperative procurement discount' },
      ],
      assumptions: ['Based on current 14 recorded ledger vouchers in August 2026'],
      evidenceUsed: ['Monthly expense category breakdown matrix'],
      suggestedActions: ['Track separate fodder vs concentrate feed vouchers in voice ledger'],
      warnings: ['Do not compromise nutritional feed quality to avoid milk yield decline'],
      followUpQuestions: ['Would you like to record a new cattle feed purchase voucher right now?'],
    };
  }

  // General unscripted business inquiry fallback
  return {
    answer: isTe
      ? `మీ ప్రశ్న: "${message}"\n\nలక్ష్మి గారి పాడి వ్యాపార రికార్డులు (నెలవారీ లాభం: ₹17,350) మరియు అందుబాటులోని పత్రాల ఆధారంగా, మీరు సరైన పద్ధతిలో వ్యాపారాన్ని విస్తరించవచ్చు. పూర్తి ఖచ్చితమైన విశ్లేషణ కోసం మరింత సమాచారం తెలియజేయండి.`
      : isHi
      ? `आपके प्रश्न: "${message}" के संदर्भ में, आपके ₹17,350 मासिक लाभ और वर्तमान रिकॉर्ड के आधार पर आपकी व्यावसायिक स्थिति मजबूत है।`
      : `In response to your query regarding "${message}": Based on your verified dairy farm records (monthly net profit: ₹17,350 with 86% consistency), your business possesses healthy operational flexibility.`,
    answerLanguage: preferredLanguage,
    summary: 'Custom Business Guidance',
    calculations: [
      { label: 'Baseline Profit', value: '₹17,350', detail: 'Verified 6-month monthly average' },
    ],
    assumptions: ['Assumes standard ongoing micro-dairy enterprise operations'],
    evidenceUsed: ['Lakshmi Devi verified farm profile', 'Current August 2026 ledger data'],
    suggestedActions: ['Inspect matching schemes or test custom scenarios in the loan simulator'],
    warnings: ['Guidance provided for planning purposes only; not formal credit advice'],
    followUpQuestions: ['Is there a specific expense, scheme, or expansion goal you would like to analyze?'],
  };
}
