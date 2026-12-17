export interface User {
  id: string;
  name: string;
  nameLocal: string;
  location: string;
  district: string;
  state: string;
  language: 'te' | 'en' | 'hi';
  businessType: string;
  businessName: string;
  avatar?: string;
  onboardingComplete: boolean;
}

export interface FinancialSummary {
  monthlyRevenue: number;
  monthlyExpenses: number;
  estimatedProfit: number;
  recordConsistency: number;
  savingsBalance: number;
  pendingPayments: number;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  descriptionLocal: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  method: 'cash' | 'upi' | 'bank';
  verified: boolean;
  syncStatus?: 'synced' | 'pending';
}

export interface GovernmentScheme {
  id: string;
  name: string;
  nameLocal: string;
  ministry: string;
  description: string;
  descriptionLocal: string;
  eligibility: string[];
  benefits: string;
  benefitsLocal: string;
  matchScore: number;
  status: 'eligible' | 'applied' | 'documents-pending' | 'not-eligible';
  deadline?: string;
  category: 'credit' | 'subsidy' | 'insurance' | 'training' | 'market';
}

export interface Document {
  id: string;
  name: string;
  nameLocal: string;
  type: 'aadhaar' | 'pan' | 'bank-passbook' | 'udyam' | 'income-cert' | 'gst' | 'other';
  status: 'available' | 'missing' | 'expired' | 'pending';
  uploadDate?: string;
  expiryDate?: string;
}

export interface AdvisorMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  contentLocal: string;
  timestamp: string;
  type: 'text' | 'voice' | 'suggestion';
}

export interface CreditPassport {
  score: number;
  maxScore: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  factors: CreditFactor[];
  history: { month: string; score: number }[];
}

export interface CreditFactor {
  name: string;
  nameLocal: string;
  score: number;
  maxScore: number;
  status: 'good' | 'average' | 'needs-improvement';
  tip: string;
}

export interface SimulatorScenario {
  id: string;
  name: string;
  nameLocal: string;
  description: string;
  icon: string;
  loanAmount: number;
  interestRate: number;
  tenure: number;
  monthlyEmi: number;
  totalPayable: number;
}

export interface AppNotification {
  id: string;
  title: string;
  titleLocal: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'success' | 'warning' | 'action';
}

export type Language = 'en' | 'te' | 'hi';
