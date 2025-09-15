export interface User {
  id: string;
  email?: string;
  age: number;
  gender?: string;
  location: string;
  healthConditions: string[];
  vehicleDetails?: VehicleDetails;
  budget: number;
  currency: string;
  preferences: UserPreferences;
  intendedUse: 'family' | 'self';
  riskTolerance: 'low' | 'medium' | 'high';
  dependents: number;
  income?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface VehicleDetails {
  make: string;
  model: string;
  year: number;
  value: number;
  usage: 'personal' | 'commercial';
}

export interface UserPreferences {
  lowPremium: boolean;
  comprehensive: boolean;
  networkHospitals: boolean;
  cashless: boolean;
}

export interface InsuranceProduct {
  id: string;
  productId: string;
  insurerName: string;
  productName: string;
  productType: 'health' | 'motor' | 'life' | 'travel';
  premiumAnnual: number;
  premiumMonthly?: number;
  currency: string;
  sumAssured: number;
  deductible: number;
  coveredItems: CoveredItem[];
  exclusions: string[];
  waitingPeriods: WaitingPeriod[];
  eligibilityRules: string;
  riders: Rider[];
  tcChunks: TcChunk[];
  lastUpdated: Date;
  sourceDocumentHash: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CoveredItem {
  item: string;
  limit: number;
  sublimit?: number;
}

export interface WaitingPeriod {
  condition: string;
  periodDays: number;
}

export interface Rider {
  name: string;
  price: number;
}

export interface TcChunk {
  chunkId: string;
  text: string;
  page: number;
  offset: number;
  vectorId?: string;
}

export interface Comparison {
  id: string;
  userId: string;
  productIds: string[];
  userProfile: User;
  recommendations: Recommendation[];
  confidenceScore: number;
  explanation: string;
  tcCitations: TcCitation[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Recommendation {
  productId: string;
  rank: number;
  score: number;
  explanation: string;
  pros: string[];
  cons: string[];
  risks: string[];
  tcCitations: TcCitation[];
  confidenceScore: number;
}

export interface TcCitation {
  chunkId: string;
  text: string;
  page: number;
  source: string;
}

export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  details: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface ComparisonResult {
  topRecommendation: Recommendation;
  alternatives: Recommendation[];
  confidenceScore: number;
  explanation: string;
  tcCitations: TcCitation[];
  whyRecommended: string[];
  risks: string[];
}
