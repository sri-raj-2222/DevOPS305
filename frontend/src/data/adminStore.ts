// Centralized Admin Data Store for UdyamVaani AI / ArthSaarthi AI Administration Command Center

export interface AdminUser {
  id: string;
  name: string;
  nameLocal?: string;
  email?: string;
  phone: string;
  aadhaarMasked: string;
  panMasked: string;
  location: string;
  district: string;
  state: string;
  language: 'te' | 'en' | 'hi' | 'kn' | 'mr';
  businessType: string;
  businessName: string;
  monthlyRevenue: number;
  monthlyExpenses: number;
  profileCompletion: number;
  accountStatus: 'Active' | 'Under Review' | 'Suspended' | 'Assisted Support';
  consentStatus: 'Verified' | 'Pending' | 'Revoked';
  registeredDate: string;
  lastActive: string;
  availableDocs: string[];
  missingDocs: string[];
  matchedSchemesCount: number;
  flaggedForSupport?: boolean;
  supportNotes?: string[];
  suspensionReason?: string;
}

export interface AdminScheme {
  id: string;
  name: string;
  shortName: string;
  nameLocal: string;
  description: string;
  ministry: string;
  type: 'central' | 'state';
  state?: string;
  applicableDistricts: string[];
  categories: string[];
  maxBenefitAmount: number;
  subsidyPercentage?: number;
  benefitSummary: string;
  officialSourceUrl: string;
  officialSourceDomain: string;
  officialCircularUrl?: string;
  ruleVersion: string;
  lastReviewedDate: string;
  nextReviewDate: string;
  assignedReviewer: string;
  verificationScore: number; // 0 to 100
  status: 'Active' | 'Under Review' | 'Draft' | 'Expired' | 'Archived';
  verificationStatus: 'Verified' | 'Pending Review' | 'Source Changed' | 'Broken Source';
  rulesCount: number;
  affectedUsersEstimate: number;
  requiredDocs: string[];
  genderCondition?: 'All' | 'Women Only' | 'Men & Women';
  socialCategory?: string[];
  minAge?: number;
  maxAge?: number;
  maxAnnualTurnover?: number;
  minOperatingVintageMonths?: number;
  internalNotes?: string;
  changeReason?: string;
  versionHistory?: {
    version: string;
    updatedAt: string;
    updatedBy: string;
    reason: string;
  }[];
}

export interface VerificationItem {
  id: string;
  schemeId: string;
  schemeName: string;
  sourceUrl: string;
  sourceType: 'Official Portal' | 'Gazette Notification' | 'Ministry Circular' | 'State Order';
  assignedReviewer: string;
  lastVerifiedDate: string;
  verificationDeadline: string;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Verified' | 'Pending Review' | 'Source Changed' | 'Broken Source' | 'Expired Info';
  existingSnippet: string;
  proposedSnippet: string;
  reviewerNotes?: string;
  checklist: {
    officialDomain: boolean;
    schemeActive: boolean;
    rulesConfirmed: boolean;
    benefitsConfirmed: boolean;
    docsConfirmed: boolean;
    datesConfirmed: boolean;
    internallyArchived: boolean;
  };
}

export interface AdminDocument {
  id: string;
  title: string;
  docNumber: string;
  schemeId?: string;
  schemeName: string;
  issuingAuthority: string;
  sourceUrl: string;
  category: 'Gazette' | 'Guidelines' | 'Application Form' | 'Circular' | 'Amendment' | 'State Order';
  publishedDate: string;
  uploadedAt: string;
  uploadedBy: string;
  verificationStatus: 'Verified' | 'Pending Review' | 'Superseded';
  fileSize: string;
  version: string;
  notes?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  adminName: string;
  adminRole: string;
  action: string;
  actionType: 'CREATE' | 'UPDATE' | 'DELETE' | 'ARCHIVE' | 'RESTORE' | 'VERIFY' | 'SUSPEND' | 'SUPPORT_SESSION' | 'SETTINGS';
  resourceType: 'SCHEME' | 'USER' | 'RULE' | 'SOURCE' | 'ADMIN' | 'SYSTEM';
  resourceName: string;
  resourceId: string;
  previousValue?: string;
  newValue?: string;
  reason?: string;
  result: 'Success' | 'Warning' | 'Failed';
  ipAddress: string;
}

export interface AdminTeamMember {
  id: string;
  name: string;
  email: string;
  role: 'Super Administrator' | 'Scheme Manager' | 'Scheme Reviewer' | 'Support Officer' | 'Analytics Viewer';
  department: string;
  status: 'Active' | 'Invited' | 'Disabled';
  lastActive: string;
  actionsCount: number;
}

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  type: 'urgent' | 'warning' | 'info' | 'success';
  timestamp: string;
  read: boolean;
  link?: string;
}

// ─── INITIAL DATA ───

export const initialAdminUserAuth = {
  name: 'Ananya Rao',
  email: 'ananya.rao@udyamvaani.gov.in',
  role: 'Super Administrator',
  department: 'Scheme Verification & Operations Team',
  status: 'Verified Administrator',
  avatar: 'AR',
};

const initialSchemes: AdminScheme[] = [
  {
    id: 'pmfme',
    name: 'PM Formalisation of Micro Food Processing Enterprises (PMFME)',
    shortName: 'PMFME',
    nameLocal: 'పీఎం ఎఫ్.ఎం.పి.ఈ (మైక్రో ఫుడ్ ప్రాసెసింగ్ సబ్సిడీ)',
    description: 'Credit-linked capital subsidy of 35% of eligible project cost with a maximum ceiling of ₹10 lakh for micro food and dairy processing enterprises.',
    ministry: 'Ministry of Food Processing Industries (MoFPI)',
    type: 'central',
    applicableDistricts: ['All Districts', 'East Godavari', 'West Godavari', 'Krishna', 'Guntur'],
    categories: ['Dairy', 'Food Processing', 'Allied Agriculture', 'Agri-Business'],
    maxBenefitAmount: 1000000,
    subsidyPercentage: 35,
    benefitSummary: '35% capital subsidy up to ₹10 Lakh on dairy/food processing machinery & cold storage.',
    officialSourceUrl: 'https://pmfme.mofpi.gov.in',
    officialSourceDomain: 'pmfme.mofpi.gov.in',
    officialCircularUrl: 'https://pmfme.mofpi.gov.in/guidelines/operational-guidelines-2024.pdf',
    ruleVersion: 'v2.4.1',
    lastReviewedDate: '24 Aug 2026',
    nextReviewDate: '24 Nov 2026',
    assignedReviewer: 'Ananya Rao',
    verificationScore: 98,
    status: 'Active',
    verificationStatus: 'Verified',
    rulesCount: 4,
    affectedUsersEstimate: 842,
    requiredDocs: ['Aadhaar Card', 'PAN Card', 'Bank Passbook (6 mo.)', 'Udyam Registration', 'FSSAI Basic'],
    genderCondition: 'All',
    minAge: 18,
    maxAnnualTurnover: 5000000,
    minOperatingVintageMonths: 12,
    internalNotes: 'ODOP district alignment: Milk/Dairy processing for East Godavari confirmed.',
  },
  {
    id: 'mudra-shishu',
    name: 'Pradhan Mantri MUDRA Yojana (PMMY — Shishu & Kishore)',
    shortName: 'PMMY MUDRA',
    nameLocal: 'పీఎం ముద్ర యోజన — శిశు & కిశోర్',
    description: 'Collateral-free institutional micro-credit up to ₹50,000 (Shishu) and ₹5,00,000 (Kishore) for micro-enterprises at concessional interest rates.',
    ministry: 'Department of Financial Services, Ministry of Finance',
    type: 'central',
    applicableDistricts: ['All Districts (Pan-India)'],
    categories: ['Dairy', 'Livestock', 'Retail', 'Artisan', 'Food Processing', 'Services'],
    maxBenefitAmount: 500000,
    subsidyPercentage: 0,
    benefitSummary: 'Collateral-free working capital loan up to ₹50,000 to ₹5,00,000 with 0% processing fee.',
    officialSourceUrl: 'https://www.mudra.org.in',
    officialSourceDomain: 'mudra.org.in',
    ruleVersion: 'v3.1.0',
    lastReviewedDate: '26 Aug 2026',
    nextReviewDate: '26 Feb 2027',
    assignedReviewer: 'Kavita Menon',
    verificationScore: 100,
    status: 'Active',
    verificationStatus: 'Verified',
    rulesCount: 3,
    affectedUsersEstimate: 2150,
    requiredDocs: ['Aadhaar Card', 'PAN Card', 'Bank Account Statement (6 mo.)', 'Business Address Proof'],
    genderCondition: 'All',
    minAge: 18,
    maxAge: 65,
    minOperatingVintageMonths: 0,
    internalNotes: 'No collateral required by RBI mandate; Shishu processed in under 7 days.',
  },
  {
    id: 'standup-india',
    name: 'Stand-Up India Scheme for Women Entrepreneurs',
    shortName: 'Stand-Up India',
    nameLocal: 'స్టాండ్‌-అప్ ఇండియా (మహిళా & ఎస్సీ/ఎస్టీ వ్యాపారాలు)',
    description: 'Composite loan between ₹10 lakh and ₹1 crore for greenfield enterprises set up by women or SC/ST micro-entrepreneurs.',
    ministry: 'Ministry of Finance / SIDBI',
    type: 'central',
    applicableDistricts: ['All Districts (Pan-India)'],
    categories: ['Dairy', 'Agri-Processing', 'Manufacturing', 'Services'],
    maxBenefitAmount: 10000000,
    subsidyPercentage: 15,
    benefitSummary: 'Composite term loan + working capital between ₹10 Lakh and ₹1 Crore for expansion.',
    officialSourceUrl: 'https://www.standupmitra.in',
    officialSourceDomain: 'standupmitra.in',
    ruleVersion: 'v1.8.2',
    lastReviewedDate: '19 Aug 2026',
    nextReviewDate: '19 Nov 2026',
    assignedReviewer: 'Vikram Joshi',
    verificationScore: 84,
    status: 'Under Review',
    verificationStatus: 'Pending Review',
    rulesCount: 5,
    affectedUsersEstimate: 310,
    requiredDocs: ['Aadhaar Card', 'PAN Card', 'Project Report / DPR', 'Bank Statement (12 mo.)', 'Udyam Registration'],
    genderCondition: 'Women Only',
    minAge: 18,
    minOperatingVintageMonths: 0,
    internalNotes: 'Requires greenfield definition verification for existing dairy expansions.',
  },
  {
    id: 'ap-ysr-cheyutha',
    name: 'AP YSR Cheyutha & Dairy Development Incentive Scheme',
    shortName: 'AP YSR Cheyutha',
    nameLocal: 'వైఎస్సార్ చేయూత & పాడి అభివృద్ధి ప్రోత్సాహకం',
    description: 'Direct financial assistance of ₹18,750 per year for rural women entrepreneurs to establish and scale sustainable dairy, goat rearing, or grocery ventures.',
    ministry: 'Animal Husbandry & Dairy Dept, Govt. of Andhra Pradesh',
    type: 'state',
    state: 'Andhra Pradesh',
    applicableDistricts: ['East Godavari', 'West Godavari', 'All AP Districts'],
    categories: ['Dairy', 'Livestock', 'Retail', 'Women SHG'],
    maxBenefitAmount: 75000,
    subsidyPercentage: 50,
    benefitSummary: 'Direct grant ₹18,750/yr (₹75,000 over 4 yrs) + APDDCF cattle feed subsidy at 40% rebate.',
    officialSourceUrl: 'https://ahd.ap.gov.in',
    officialSourceDomain: 'ahd.ap.gov.in',
    ruleVersion: 'v2.0.4',
    lastReviewedDate: '28 Aug 2026',
    nextReviewDate: '28 Nov 2026',
    assignedReviewer: 'Ananya Rao',
    verificationScore: 96,
    status: 'Active',
    verificationStatus: 'Verified',
    rulesCount: 4,
    affectedUsersEstimate: 620,
    requiredDocs: ['Aadhaar Card', 'AP Rice Card / Ration Card', 'Bank Account Linked to Aadhaar'],
    genderCondition: 'Women Only',
    minAge: 45,
    maxAge: 60,
    internalNotes: 'AP state pilot alignment verified with Rythu Bharosa Kendras (RBKs).',
  },
  {
    id: 'nlm-fodder',
    name: 'National Livestock Mission (NLM — Dairy Fodder & Feed Infrastructure)',
    shortName: 'NLM Feed Subsidy',
    nameLocal: 'జాతీయ పశుసంవర్ధక మిషన్ — పశుగ్రాసం & దాణా సబ్సిడీ',
    description: '50% capital subsidy up to ₹50 lakh for establishment of modern silage making, total mixed ration (TMR) units, and fodder processing.',
    ministry: 'Department of Animal Husbandry and Dairying (DAHD)',
    type: 'central',
    applicableDistricts: ['All Districts'],
    categories: ['Dairy', 'Livestock', 'Fodder Processing'],
    maxBenefitAmount: 5000000,
    subsidyPercentage: 50,
    benefitSummary: '50% capital subsidy on cattle feed processing equipment, silage packers & chaff cutters.',
    officialSourceUrl: 'https://nlm.udyamimitra.in',
    officialSourceDomain: 'nlm.udyamimitra.in',
    ruleVersion: 'v1.4.0',
    lastReviewedDate: '15 Aug 2026',
    nextReviewDate: '15 Nov 2026',
    assignedReviewer: 'Vikram Joshi',
    verificationScore: 78,
    status: 'Under Review',
    verificationStatus: 'Source Changed',
    rulesCount: 4,
    affectedUsersEstimate: 415,
    requiredDocs: ['Aadhaar Card', 'Land Ownership / Lease Proof', 'Bank Statement', 'Detailed Project Report'],
    genderCondition: 'All',
    minAge: 18,
    internalNotes: 'Official portal updated online application flow in August 2026.',
  },
  {
    id: 'pm-kisan-allied',
    name: 'PM Kisan Samman Nidhi (Allied Dairy & Animal Husbandry Component)',
    shortName: 'PM-KISAN Allied',
    nameLocal: 'పీఎం కిసాన్ సమ్మాన్ నిధి (పాడి రైతు ప్రయోజనం)',
    description: 'Income support of ₹6,000 per year in three equal installments to rural landholding and allied farmer households.',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    type: 'central',
    applicableDistricts: ['All Districts (Pan-India)'],
    categories: ['Dairy', 'Allied Agriculture', 'Livestock'],
    maxBenefitAmount: 6000,
    benefitSummary: 'Direct benefit transfer of ₹6,000 per year directly to bank account.',
    officialSourceUrl: 'https://pmkisan.gov.in',
    officialSourceDomain: 'pmkisan.gov.in',
    ruleVersion: 'v4.0.1',
    lastReviewedDate: '29 Aug 2026',
    nextReviewDate: '29 Feb 2027',
    assignedReviewer: 'Ananya Rao',
    verificationScore: 100,
    status: 'Active',
    verificationStatus: 'Verified',
    rulesCount: 2,
    affectedUsersEstimate: 1980,
    requiredDocs: ['Aadhaar Card', 'Land / RBK Verification Record', 'Aadhaar Seeded Bank Account'],
    genderCondition: 'All',
    minAge: 18,
    internalNotes: 'Integrated with NPCI eKYC direct transfer registry.',
  },
];

const initialUsers: AdminUser[] = [
  {
    id: 'usr_lakshmi_01',
    name: 'Lakshmi Devi',
    nameLocal: 'లక్ష్మి దేవి',
    phone: '+91 ••••• ••482',
    aadhaarMasked: '•••• •••• 1832',
    panMasked: 'ABC•••12F',
    location: 'Rajahmundry Rural, East Godavari',
    district: 'East Godavari',
    state: 'Andhra Pradesh',
    language: 'te',
    businessType: 'Dairy Farming & Milk Supply',
    businessName: 'Lakshmi Dairy Farm',
    monthlyRevenue: 46800,
    monthlyExpenses: 29450,
    profileCompletion: 78,
    accountStatus: 'Active',
    consentStatus: 'Verified',
    registeredDate: '12 Jan 2026',
    lastActive: 'Just now (Today)',
    availableDocs: ['Aadhaar Card', 'PAN Card', 'Bank Passbook (SBI 6 mo.)', 'Local Gram Panchayat Certificate'],
    missingDocs: ['Udyam Registration Certificate', 'FSSAI Basic Milk Registration'],
    matchedSchemesCount: 4,
    flaggedForSupport: false,
    supportNotes: ['Assisted during voice entry onboarding on 15 Aug.'],
  },
  {
    id: 'usr_ramesh_02',
    name: 'Ramesh Naidu',
    nameLocal: 'రమేష్ నాయుడు',
    phone: '+91 ••••• ••891',
    aadhaarMasked: '•••• •••• 9924',
    panMasked: 'XYZ•••99K',
    location: 'Kakinada Rural',
    district: 'Kakinada',
    state: 'Andhra Pradesh',
    language: 'te',
    businessType: 'Poultry & Cattle Feed Retail',
    businessName: 'Naidu Agro Feeds',
    monthlyRevenue: 62000,
    monthlyExpenses: 44100,
    profileCompletion: 92,
    accountStatus: 'Active',
    consentStatus: 'Verified',
    registeredDate: '04 Feb 2026',
    lastActive: '3 hours ago',
    availableDocs: ['Aadhaar Card', 'PAN Card', 'Bank Passbook', 'Udyam Registration', 'GST Registration'],
    missingDocs: [],
    matchedSchemesCount: 5,
    flaggedForSupport: false,
  },
  {
    id: 'usr_sunita_03',
    name: 'Sunita Rathore',
    phone: '+91 ••••• ••331',
    aadhaarMasked: '•••• •••• 4412',
    panMasked: 'BOP•••88M',
    location: 'Warangal Urban',
    district: 'Warangal',
    state: 'Telangana',
    language: 'te',
    businessType: 'Handloom & Textile Crafts',
    businessName: 'Rathore Handloom Weaves',
    monthlyRevenue: 34000,
    monthlyExpenses: 18500,
    profileCompletion: 65,
    accountStatus: 'Under Review',
    consentStatus: 'Verified',
    registeredDate: '18 Mar 2026',
    lastActive: 'Yesterday',
    availableDocs: ['Aadhaar Card', 'Bank Passbook'],
    missingDocs: ['PAN Card', 'Udyam Registration', 'Weaver Artisan Card'],
    matchedSchemesCount: 3,
    flaggedForSupport: true,
    supportNotes: ['User requested help finding Weaver Artisan Subsidy documents.'],
  },
  {
    id: 'usr_manjunath_04',
    name: 'Manjunath Gowda',
    phone: '+91 ••••• ••772',
    aadhaarMasked: '•••• •••• 6619',
    panMasked: 'GOW•••44P',
    location: 'Mandya Rural',
    district: 'Mandya',
    state: 'Karnataka',
    language: 'kn',
    businessType: 'Sugarcane & Jaggery Processing',
    businessName: 'Gowda Organic Jaggery',
    monthlyRevenue: 85000,
    monthlyExpenses: 52000,
    profileCompletion: 85,
    accountStatus: 'Active',
    consentStatus: 'Verified',
    registeredDate: '22 Jan 2026',
    lastActive: '2 days ago',
    availableDocs: ['Aadhaar Card', 'PAN Card', 'Bank Passbook', 'FSSAI License'],
    missingDocs: ['Udyam Certificate'],
    matchedSchemesCount: 4,
  },
  {
    id: 'usr_priya_05',
    name: 'Priya Shinde',
    phone: '+91 ••••• ••109',
    aadhaarMasked: '•••• •••• 3381',
    panMasked: 'SHI•••77R',
    location: 'Kolhapur',
    district: 'Kolhapur',
    state: 'Maharashtra',
    language: 'mr',
    businessType: 'Dairy Cooperative Member',
    businessName: 'Shinde Dairy Collective',
    monthlyRevenue: 41000,
    monthlyExpenses: 25000,
    profileCompletion: 70,
    accountStatus: 'Active',
    consentStatus: 'Verified',
    registeredDate: '01 Mar 2026',
    lastActive: 'Today',
    availableDocs: ['Aadhaar Card', 'Bank Passbook', 'SHG Membership Certificate'],
    missingDocs: ['PAN Card', 'Udyam Registration'],
    matchedSchemesCount: 4,
  },
  {
    id: 'usr_debashis_06',
    name: 'Debashis Mohapatra',
    phone: '+91 ••••• ••943',
    aadhaarMasked: '•••• •••• 8820',
    panMasked: 'MOH•••11S',
    location: 'Puri District',
    district: 'Puri',
    state: 'Odisha',
    language: 'en',
    businessType: 'Fisheries & Cold Storage',
    businessName: 'Puri Coastal Fisheries',
    monthlyRevenue: 73000,
    monthlyExpenses: 49000,
    profileCompletion: 58,
    accountStatus: 'Under Review',
    consentStatus: 'Pending',
    registeredDate: '10 Apr 2026',
    lastActive: '5 days ago',
    availableDocs: ['Aadhaar Card', 'Boat Registration'],
    missingDocs: ['Bank Passbook', 'PAN Card', 'Udyam Certificate'],
    matchedSchemesCount: 2,
    flaggedForSupport: true,
  },
];

const initialVerifications: VerificationItem[] = [
  {
    id: 'ver_01',
    schemeId: 'pmfme',
    schemeName: 'PM Formalisation of Micro Food Processing Enterprises (PMFME)',
    sourceUrl: 'https://pmfme.mofpi.gov.in/circulars/2026-annexure-iv.pdf',
    sourceType: 'Ministry Circular',
    assignedReviewer: 'Ananya Rao',
    lastVerifiedDate: '24 Aug 2026',
    verificationDeadline: '15 Sep 2026',
    riskLevel: 'Medium',
    status: 'Verified',
    existingSnippet: 'Subsidy ceiling: ₹10,00,000 at 35% of eligible project cost.',
    proposedSnippet: 'Subsidy ceiling: ₹10,00,000 at 35% of eligible project cost with priority to ODOP clusters.',
    reviewerNotes: 'Verified against Gazette of India notification dated 12 July 2026.',
    checklist: {
      officialDomain: true,
      schemeActive: true,
      rulesConfirmed: true,
      benefitsConfirmed: true,
      docsConfirmed: true,
      datesConfirmed: true,
      internallyArchived: true,
    },
  },
  {
    id: 'ver_02',
    schemeId: 'nlm-fodder',
    schemeName: 'National Livestock Mission (NLM — Fodder & Feed)',
    sourceUrl: 'https://nlm.udyamimitra.in/guidelines-update-aug2026.pdf',
    sourceType: 'Official Portal',
    assignedReviewer: 'Vikram Joshi',
    lastVerifiedDate: '15 Aug 2026',
    verificationDeadline: '02 Sep 2026',
    riskLevel: 'High',
    status: 'Source Changed',
    existingSnippet: 'Online applications routed via state animal husbandry commissioner.',
    proposedSnippet: 'Online applications now routed through centralized NLM Udyam portal with DigiLocker verification.',
    reviewerNotes: 'Official portal updated URL structure on 18 August 2026. Needs second review.',
    checklist: {
      officialDomain: true,
      schemeActive: true,
      rulesConfirmed: true,
      benefitsConfirmed: true,
      docsConfirmed: false,
      datesConfirmed: true,
      internallyArchived: false,
    },
  },
  {
    id: 'ver_03',
    schemeId: 'standup-india',
    schemeName: 'Stand-Up India Scheme for Women Entrepreneurs',
    sourceUrl: 'https://www.standupmitra.in/new-guidelines-2026.pdf',
    sourceType: 'Gazette Notification',
    assignedReviewer: 'Kavita Menon',
    lastVerifiedDate: '19 Aug 2026',
    verificationDeadline: '10 Sep 2026',
    riskLevel: 'Medium',
    status: 'Pending Review',
    existingSnippet: 'Margin money requirement 15% with CGFSIL credit guarantee.',
    proposedSnippet: 'Margin money requirement reduced to 10% for women dairy entrepreneurs in priority districts.',
    reviewerNotes: 'Clarification sought from SIDBI regarding dairy greenfield definitions.',
    checklist: {
      officialDomain: true,
      schemeActive: true,
      rulesConfirmed: false,
      benefitsConfirmed: true,
      docsConfirmed: true,
      datesConfirmed: true,
      internallyArchived: true,
    },
  },
];

const initialDocuments: AdminDocument[] = [
  {
    id: 'doc_01',
    title: 'PMFME National Operational Guidelines 2026',
    docNumber: 'MoFPI/PMFME/2026/08/GZ-104',
    schemeId: 'pmfme',
    schemeName: 'PM Formalisation of Micro Food Processing Enterprises',
    issuingAuthority: 'Ministry of Food Processing Industries (MoFPI)',
    sourceUrl: 'https://pmfme.mofpi.gov.in/docs/guidelines-2026.pdf',
    category: 'Guidelines',
    publishedDate: '14 Jan 2026',
    uploadedAt: '20 Jan 2026',
    uploadedBy: 'Ananya Rao',
    verificationStatus: 'Verified',
    fileSize: '3.4 MB',
    version: 'v2.4',
  },
  {
    id: 'doc_02',
    title: 'PMMY Master Circular — RBI Priority Sector Lending Norms',
    docNumber: 'RBI/2026-27/FIDD.MSME.No.09',
    schemeId: 'mudra-shishu',
    schemeName: 'Pradhan Mantri MUDRA Yojana',
    issuingAuthority: 'Reserve Bank of India & DFS',
    sourceUrl: 'https://www.mudra.org.in/circulars/master-circular-2026.pdf',
    category: 'Circular',
    publishedDate: '01 Apr 2026',
    uploadedAt: '04 Apr 2026',
    uploadedBy: 'Kavita Menon',
    verificationStatus: 'Verified',
    fileSize: '1.8 MB',
    version: 'v3.1',
  },
  {
    id: 'doc_03',
    title: 'AP YSR Cheyutha Phase IV Official Govt Order (G.O.Ms.No. 42)',
    docNumber: 'AP-AHD-GOMS-42-2026',
    schemeId: 'ap-ysr-cheyutha',
    schemeName: 'AP YSR Cheyutha & Dairy Development Incentive',
    issuingAuthority: 'Govt. of Andhra Pradesh (Animal Husbandry Dept.)',
    sourceUrl: 'https://ahd.ap.gov.in/orders/goms42.pdf',
    category: 'State Order',
    publishedDate: '05 May 2026',
    uploadedAt: '08 May 2026',
    uploadedBy: 'Ananya Rao',
    verificationStatus: 'Verified',
    fileSize: '2.1 MB',
    version: 'v2.0',
  },
  {
    id: 'doc_04',
    title: 'National Livestock Mission Operational Guidelines Draft Revision',
    docNumber: 'DAHD/NLM/2026/REV-03',
    schemeId: 'nlm-fodder',
    schemeName: 'National Livestock Mission (NLM)',
    issuingAuthority: 'DAHD, Ministry of Fisheries, Animal Husbandry & Dairying',
    sourceUrl: 'https://nlm.udyamimitra.in/drafts/revision-2026.pdf',
    category: 'Guidelines',
    publishedDate: '10 Aug 2026',
    uploadedAt: '15 Aug 2026',
    uploadedBy: 'Vikram Joshi',
    verificationStatus: 'Pending Review',
    fileSize: '4.7 MB',
    version: 'v1.4',
  },
];

const initialAuditLogs: AuditLogEntry[] = [
  {
    id: 'aud_01',
    timestamp: '30 Aug 2026, 21:45 IST',
    adminName: 'Ananya Rao',
    adminRole: 'Super Administrator',
    action: 'Published Scheme Ruleset',
    actionType: 'UPDATE',
    resourceType: 'SCHEME',
    resourceName: 'PMFME Dairy Processing',
    resourceId: 'pmfme',
    previousValue: 'Ruleset v2.4.0',
    newValue: 'Ruleset v2.4.1 (ODOP Cluster East Godavari)',
    reason: 'Incorporated latest MoFPI subsidy ceiling circular',
    result: 'Success',
    ipAddress: '10.24.180.44 (NIC VPN Gateway)',
  },
  {
    id: 'aud_02',
    timestamp: '30 Aug 2026, 18:20 IST',
    adminName: 'Vikram Joshi',
    adminRole: 'Scheme Manager',
    action: 'Flagged Source URL Change',
    actionType: 'UPDATE',
    resourceType: 'SOURCE',
    resourceName: 'NLM Dairy Fodder Portal',
    resourceId: 'nlm-fodder',
    previousValue: 'https://nlm.nic.in/apply',
    newValue: 'https://nlm.udyamimitra.in',
    reason: 'Ministry migrated application system to UdyamMitra',
    result: 'Warning',
    ipAddress: '10.24.180.52',
  },
  {
    id: 'aud_03',
    timestamp: '30 Aug 2026, 15:10 IST',
    adminName: 'Ananya Rao',
    adminRole: 'Super Administrator',
    action: 'Conducted Assisted Support Session',
    actionType: 'SUPPORT_SESSION',
    resourceType: 'USER',
    resourceName: 'Lakshmi Devi (usr_lakshmi_01)',
    resourceId: 'usr_lakshmi_01',
    reason: 'Verified user consent for Udyam readiness assistance',
    result: 'Success',
    ipAddress: '10.24.180.44',
  },
  {
    id: 'aud_04',
    timestamp: '29 Aug 2026, 11:35 IST',
    adminName: 'Kavita Menon',
    adminRole: 'Scheme Reviewer',
    action: 'Verified Gazette Source',
    actionType: 'VERIFY',
    resourceType: 'SCHEME',
    resourceName: 'PM Kisan Samman Nidhi',
    resourceId: 'pm-kisan-allied',
    newValue: 'Verified against DBT Gazette No. 418',
    reason: 'Scheduled bi-annual gazette verification audit',
    result: 'Success',
    ipAddress: '10.24.180.61',
  },
  {
    id: 'aud_05',
    timestamp: '28 Aug 2026, 09:15 IST',
    adminName: 'Ananya Rao',
    adminRole: 'Super Administrator',
    action: 'Updated AP YSR Cheyutha Rule Matrix',
    actionType: 'UPDATE',
    resourceType: 'RULE',
    resourceName: 'AP YSR Cheyutha Rule 4',
    resourceId: 'ap-ysr-cheyutha',
    previousValue: 'Age 45-60 General',
    newValue: 'Age 45-60 with RBK Milk Collection Verification',
    reason: 'State Animal Husbandry Department update',
    result: 'Success',
    ipAddress: '10.24.180.44',
  },
];

const initialTeam: AdminTeamMember[] = [
  {
    id: 'tm_01',
    name: 'Ananya Rao',
    email: 'ananya.rao@udyamvaani.gov.in',
    role: 'Super Administrator',
    department: 'Scheme Verification & Operations Team',
    status: 'Active',
    lastActive: 'Just now (Today)',
    actionsCount: 348,
  },
  {
    id: 'tm_02',
    name: 'Vikram Joshi',
    email: 'vikram.joshi@udyamvaani.gov.in',
    role: 'Scheme Manager',
    department: 'Central Ministry Liaison',
    status: 'Active',
    lastActive: '2 hours ago',
    actionsCount: 192,
  },
  {
    id: 'tm_03',
    name: 'Kavita Menon',
    email: 'kavita.menon@udyamvaani.gov.in',
    role: 'Scheme Reviewer',
    department: 'Legal & Gazette Compliance',
    status: 'Active',
    lastActive: 'Yesterday',
    actionsCount: 145,
  },
  {
    id: 'tm_04',
    name: 'Rahul Deshmukh',
    email: 'rahul.d@udyamvaani.gov.in',
    role: 'Support Officer',
    department: 'Rural Outreach & Assisted Helpdesk',
    status: 'Active',
    lastActive: 'Today',
    actionsCount: 88,
  },
  {
    id: 'tm_05',
    name: 'Dr. S. K. Patnaik',
    email: 'sk.patnaik@udyamvaani.gov.in',
    role: 'Analytics Viewer',
    department: 'Policy Research & Impact Assessment',
    status: 'Active',
    lastActive: '3 days ago',
    actionsCount: 12,
  },
];

const initialNotifications: AdminNotification[] = [
  {
    id: 'notif_01',
    title: 'Source URL Change Detected',
    message: 'National Livestock Mission application portal was migrated to udyamimitra.in. Re-audit requested.',
    type: 'warning',
    timestamp: '2 hours ago',
    read: false,
    link: '/admin/verifications',
  },
  {
    id: 'notif_02',
    title: 'Eligibility Rule Pending Approval',
    message: 'Stand-Up India margin money rule reduction to 10% awaits Super Administrator sign-off.',
    type: 'urgent',
    timestamp: '5 hours ago',
    read: false,
    link: '/admin/schemes',
  },
  {
    id: 'notif_03',
    title: 'User Profile Escalation',
    message: 'Sunita Rathore (usr_sunita_03) requested help finding Weaver Artisan Subsidy documents.',
    type: 'info',
    timestamp: 'Yesterday',
    read: true,
    link: '/admin/users',
  },
  {
    id: 'notif_04',
    title: 'Bi-Annual Gazette Audit Completed',
    message: 'PM Kisan Samman Nidhi verified with 100% compliance score.',
    type: 'success',
    timestamp: '2 days ago',
    read: true,
    link: '/admin/audit-logs',
  },
];

// ─── LOCAL STORAGE REPOSITORY FUNCTIONS ───

const STORAGE_KEYS = {
  AUTH: 'udyamvaani_admin_auth',
  SCHEMES: 'udyamvaani_admin_schemes',
  USERS: 'udyamvaani_admin_users',
  VERIFICATIONS: 'udyamvaani_admin_verifications',
  DOCUMENTS: 'udyamvaani_admin_documents',
  AUDIT_LOGS: 'udyamvaani_admin_audit_logs',
  TEAM: 'udyamvaani_admin_team',
  NOTIFICATIONS: 'udyamvaani_admin_notifications',
  ASSISTED_SESSION: 'udyamvaani_admin_assisted_session',
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(`admin_store_${key}`, { detail: value }));
  } catch (err) {
    console.error(`Failed to save ${key} in localStorage`, err);
  }
}

// ─── AUTHENTICATION ───
export function getAdminAuth(): typeof initialAdminUserAuth | null {
  return load<typeof initialAdminUserAuth | null>(STORAGE_KEYS.AUTH, null);
}

export function setAdminAuth(user: typeof initialAdminUserAuth | null) {
  save(STORAGE_KEYS.AUTH, user);
}

// ─── SCHEMES ───
export function getAdminSchemes(): AdminScheme[] {
  return load(STORAGE_KEYS.SCHEMES, initialSchemes);
}

export function saveAdminSchemes(schemes: AdminScheme[]) {
  save(STORAGE_KEYS.SCHEMES, schemes);
}

export function addOrUpdateScheme(scheme: AdminScheme, changeReason?: string) {
  const current = getAdminSchemes();
  const existingIdx = current.findIndex(s => s.id === scheme.id);
  const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  let updatedSchemes: AdminScheme[];
  const historyEntry = changeReason
    ? {
        version: scheme.ruleVersion,
        updatedAt: now,
        updatedBy: initialAdminUserAuth.name,
        reason: changeReason,
      }
    : undefined;

  if (existingIdx >= 0) {
    const prev = current[existingIdx];
    const newHistory = historyEntry ? [historyEntry, ...(prev.versionHistory || [])] : prev.versionHistory;
    updatedSchemes = current.map(s => (s.id === scheme.id ? { ...scheme, versionHistory: newHistory } : s));
  } else {
    updatedSchemes = [
      {
        ...scheme,
        versionHistory: historyEntry ? [historyEntry] : [],
      },
      ...current,
    ];
  }

  saveAdminSchemes(updatedSchemes);

  // Add audit log
  addAuditLog({
    action: existingIdx >= 0 ? 'Updated Scheme & Rules' : 'Created New Scheme',
    actionType: existingIdx >= 0 ? 'UPDATE' : 'CREATE',
    resourceType: 'SCHEME',
    resourceName: scheme.name,
    resourceId: scheme.id,
    reason: changeReason || 'Direct administrator action in Scheme Wizard',
    result: 'Success',
  });

  return updatedSchemes;
}

export function deleteOrArchiveScheme(schemeId: string, reason: string, permanent = false) {
  const current = getAdminSchemes();
  const target = current.find(s => s.id === schemeId);
  if (!target) return current;

  let updated: AdminScheme[];
  if (permanent) {
    updated = current.filter(s => s.id !== schemeId);
  } else {
    updated = current.map(s => (s.id === schemeId ? { ...s, status: 'Archived' as const } : s));
  }

  saveAdminSchemes(updated);

  addAuditLog({
    action: permanent ? 'Permanently Deleted Scheme' : 'Archived Scheme',
    actionType: permanent ? 'DELETE' : 'ARCHIVE',
    resourceType: 'SCHEME',
    resourceName: target.name,
    resourceId: target.id,
    reason,
    result: 'Success',
  });

  return updated;
}

export function restoreScheme(schemeId: string) {
  const current = getAdminSchemes();
  const updated = current.map(s => (s.id === schemeId ? { ...s, status: 'Active' as const } : s));
  saveAdminSchemes(updated);

  const target = current.find(s => s.id === schemeId);
  if (target) {
    addAuditLog({
      action: 'Restored Archived Scheme',
      actionType: 'RESTORE',
      resourceType: 'SCHEME',
      resourceName: target.name,
      resourceId: target.id,
      reason: 'Administrator undo / restore action',
      result: 'Success',
    });
  }

  return updated;
}

// ─── USERS ───
export function getAdminUsers(): AdminUser[] {
  return load(STORAGE_KEYS.USERS, initialUsers);
}

export function saveAdminUsers(users: AdminUser[]) {
  save(STORAGE_KEYS.USERS, users);
}

export function updateAdminUser(user: AdminUser, reason?: string) {
  const current = getAdminUsers();
  const updated = current.map(u => (u.id === user.id ? user : u));
  saveAdminUsers(updated);

  if (reason) {
    addAuditLog({
      action: `Updated User Profile Status to ${user.accountStatus}`,
      actionType: user.accountStatus === 'Suspended' ? 'SUSPEND' : 'UPDATE',
      resourceType: 'USER',
      resourceName: user.name,
      resourceId: user.id,
      reason,
      result: 'Success',
    });
  }

  return updated;
}

// ─── ASSISTED SESSION STATE ───
export interface AssistedSession {
  userId: string;
  userName: string;
  startTime: string;
  adminName: string;
  purpose: string;
  consentVerified: boolean;
}

export function getActiveAssistedSession(): AssistedSession | null {
  return load(STORAGE_KEYS.ASSISTED_SESSION, null);
}

export function startAssistedSession(session: AssistedSession) {
  save(STORAGE_KEYS.ASSISTED_SESSION, session);
  addAuditLog({
    action: `Started Assisted Support Session with ${session.userName}`,
    actionType: 'SUPPORT_SESSION',
    resourceType: 'USER',
    resourceName: session.userName,
    resourceId: session.userId,
    reason: session.purpose,
    result: 'Success',
  });
}

export function endAssistedSession() {
  const current = getActiveAssistedSession();
  save(STORAGE_KEYS.ASSISTED_SESSION, null);
  if (current) {
    addAuditLog({
      action: `Ended Assisted Support Session with ${current.userName}`,
      actionType: 'SUPPORT_SESSION',
      resourceType: 'USER',
      resourceName: current.userName,
      resourceId: current.userId,
      reason: 'Session completed by administrator',
      result: 'Success',
    });
  }
}

// ─── VERIFICATIONS ───
export function getAdminVerifications(): VerificationItem[] {
  return load(STORAGE_KEYS.VERIFICATIONS, initialVerifications);
}

export function saveAdminVerifications(items: VerificationItem[]) {
  save(STORAGE_KEYS.VERIFICATIONS, items);
}

export function updateVerificationItem(item: VerificationItem, reason?: string) {
  const current = getAdminVerifications();
  const updated = current.map(v => (v.id === item.id ? item : v));
  saveAdminVerifications(updated);

  addAuditLog({
    action: `Updated Source Verification Status to ${item.status}`,
    actionType: 'VERIFY',
    resourceType: 'SOURCE',
    resourceName: item.schemeName,
    resourceId: item.id,
    reason: reason || item.reviewerNotes || 'Verification checklist audit completed',
    result: 'Success',
  });

  return updated;
}

// ─── DOCUMENTS ───
export function getAdminDocuments(): AdminDocument[] {
  return load(STORAGE_KEYS.DOCUMENTS, initialDocuments);
}

export function saveAdminDocuments(docs: AdminDocument[]) {
  save(STORAGE_KEYS.DOCUMENTS, docs);
}

export function addAdminDocument(doc: AdminDocument) {
  const current = getAdminDocuments();
  const updated = [doc, ...current];
  saveAdminDocuments(updated);

  addAuditLog({
    action: 'Uploaded Official Source Document',
    actionType: 'CREATE',
    resourceType: 'SOURCE',
    resourceName: doc.title,
    resourceId: doc.id,
    reason: `Linked to ${doc.schemeName}`,
    result: 'Success',
  });

  return updated;
}

// ─── AUDIT LOGS ───
export function getAdminAuditLogs(): AuditLogEntry[] {
  return load(STORAGE_KEYS.AUDIT_LOGS, initialAuditLogs);
}

export function addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'adminName' | 'adminRole' | 'ipAddress'>) {
  const current = getAdminAuditLogs();
  const now = new Date();
  const timestamp = `${now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}, ${now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })} IST`;

  const newEntry: AuditLogEntry = {
    id: `aud_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    timestamp,
    adminName: initialAdminUserAuth.name,
    adminRole: initialAdminUserAuth.role,
    ipAddress: '10.24.180.44 (NIC VPN Gateway)',
    ...entry,
  };

  const updated = [newEntry, ...current];
  save(STORAGE_KEYS.AUDIT_LOGS, updated);
  return updated;
}

// ─── TEAM ───
export function getAdminTeam(): AdminTeamMember[] {
  return load(STORAGE_KEYS.TEAM, initialTeam);
}

export function saveAdminTeam(team: AdminTeamMember[]) {
  save(STORAGE_KEYS.TEAM, team);
}

export function updateTeamMember(member: AdminTeamMember, reason?: string) {
  const current = getAdminTeam();
  const updated = current.map(t => (t.id === member.id ? member : t));
  saveAdminTeam(updated);

  addAuditLog({
    action: `Updated Admin Role for ${member.name} to ${member.role}`,
    actionType: 'UPDATE',
    resourceType: 'ADMIN',
    resourceName: member.name,
    resourceId: member.id,
    reason: reason || 'Super Administrator role modification',
    result: 'Success',
  });

  return updated;
}

export function addTeamMember(member: AdminTeamMember) {
  const current = getAdminTeam();
  const updated = [member, ...current];
  saveAdminTeam(updated);

  addAuditLog({
    action: `Invited New Administrator ${member.name} (${member.role})`,
    actionType: 'CREATE',
    resourceType: 'ADMIN',
    resourceName: member.name,
    resourceId: member.id,
    reason: 'Team expansion request',
    result: 'Success',
  });

  return updated;
}

// ─── NOTIFICATIONS ───
export function getAdminNotifications(): AdminNotification[] {
  return load(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
}

export function markNotificationRead(id: string) {
  const current = getAdminNotifications();
  const updated = current.map(n => (n.id === id ? { ...n, read: true } : n));
  save(STORAGE_KEYS.NOTIFICATIONS, updated);
  return updated;
}

export function markAllNotificationsRead() {
  const current = getAdminNotifications();
  const updated = current.map(n => ({ ...n, read: true }));
  save(STORAGE_KEYS.NOTIFICATIONS, updated);
  return updated;
}

// ─── RESET DEMO DATA ───
export function resetAdminDemoData() {
  localStorage.removeItem(STORAGE_KEYS.SCHEMES);
  localStorage.removeItem(STORAGE_KEYS.USERS);
  localStorage.removeItem(STORAGE_KEYS.VERIFICATIONS);
  localStorage.removeItem(STORAGE_KEYS.DOCUMENTS);
  localStorage.removeItem(STORAGE_KEYS.AUDIT_LOGS);
  localStorage.removeItem(STORAGE_KEYS.TEAM);
  localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
  localStorage.removeItem(STORAGE_KEYS.ASSISTED_SESSION);

  addAuditLog({
    action: 'Reset Admin Prototype Data to Defaults',
    actionType: 'SETTINGS',
    resourceType: 'SYSTEM',
    resourceName: 'UdyamVaani Admin Engine',
    resourceId: 'sys_core',
    reason: 'User triggered factory demo reset',
    result: 'Warning',
  });
}
