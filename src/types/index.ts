export interface PersonalInfo {
  age: number;
  gender: 'male' | 'female' | 'other';
  maritalStatus: 'single' | 'married' | 'divorced' | 'widowed';
  dependents: number;
  employment: 'fulltime' | 'parttime' | 'selfemployed' | 'contract' | 'government' | 'executive';
  employmentYears: number;
  companySize: 'small' | 'medium' | 'large' | 'listed';
  industry: string;
  annualIncome: number;
  annualIncomeSpouse?: number;
  healthStatus: 'good' | 'fair' | 'poor';
}

export interface PropertyInfo {
  propertyType: 'mansion' | 'house' | 'land_house' | 'new' | 'used';
  propertyPrice: number;
  location: string;
  prefecture: string;
  buildYear?: number;
  floorArea: number;
  isNewConstruction: boolean;
}

export interface LoanInfo {
  loanAmount: number;
  loanPeriod: number;
  interestType: 'fixed' | 'variable' | 'mixed';
  initialRate: number;
  downPayment: number;
  loanPurpose: 'purchase' | 'refinance' | 'renovation';
}

export interface FinancialInfo {
  totalSavings: number;
  monthlyExpenses: number;
  existingLoanMonthly: number;
  creditCardDebt: number;
  otherDebts: number;
  creditHistory: 'excellent' | 'good' | 'fair' | 'poor';
  hasBankruptcy: boolean;
  hasDefaultHistory: boolean;
}

export interface LoanApplicationData {
  personal: PersonalInfo;
  property: PropertyInfo;
  loan: LoanInfo;
  financial: FinancialInfo;
}

export interface AmortizationEntry {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface RiskScores {
  incomeStability: number;
  debtBurden: number;
  collateralValue: number;
  creditHistory: number;
  ageRisk: number;
  savingsBuffer: number;
}

export interface AIAnalysisResult {
  recommendation: '承認' | '条件付き承認' | '要審査' | '否認';
  overallScore: number;
  maxLoanAmount: number;
  recommendedLoanAmount: number;
  approvalProbability: number;
  riskScores: RiskScores;
  strengths: string[];
  concerns: string[];
  recommendations: string[];
  detailedAnalysis: string;
  keyMetrics: {
    dti: number;
    ltv: number;
    monthlyPayment: number;
    stressPayment: number;
    repaymentRatio: number;
  };
}

export interface AnalysisResponse {
  aiAnalysis: AIAnalysisResult;
  amortizationSchedule: AmortizationEntry[];
  stressTestData: { rate: number; monthlyPayment: number; dti: number }[];
}
