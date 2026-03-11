import {
  LoanApplicationData, AmortizationEntry, RiskScores, AIAnalysisResult, AnalysisResponse,
} from '../types';

export function calculateMonthlyPayment(principal: number, annualRate: number, months: number): number {
  if (annualRate === 0) return principal / months;
  const r = annualRate / 100 / 12;
  return principal * (r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

export function generateAmortizationSchedule(
  principal: number, annualRate: number, months: number,
): AmortizationEntry[] {
  const r = annualRate / 100 / 12;
  const payment = calculateMonthlyPayment(principal, annualRate, months);
  const schedule: AmortizationEntry[] = [];
  let balance = principal;
  for (let month = 1; month <= months; month++) {
    const interest = balance * r;
    const principalPart = payment - interest;
    balance -= principalPart;
    schedule.push({
      month,
      payment: Math.round(payment),
      principal: Math.round(principalPart),
      interest: Math.round(interest),
      balance: Math.max(0, Math.round(balance)),
    });
  }
  return schedule;
}

export function calculateStressTest(
  principal: number, baseRate: number, months: number,
): { rate: number; monthlyPayment: number; dti: number }[] {
  return [0, 1, 2, 3, 4, 5].map(delta => ({
    rate: Math.round((baseRate + delta) * 10) / 10,
    monthlyPayment: Math.round(calculateMonthlyPayment(principal, baseRate + delta, months)),
    dti: 0,
  }));
}

export function calculateRiskScores(data: LoanApplicationData): RiskScores {
  const { personal, property, loan, financial } = data;
  const monthlyIncome = personal.annualIncome / 12;
  const monthlyPayment = calculateMonthlyPayment(loan.loanAmount, loan.initialRate, loan.loanPeriod * 12);
  const dti = (monthlyPayment + financial.existingLoanMonthly) / monthlyIncome * 100;
  const ltv = loan.loanAmount / property.propertyPrice * 100;

  let incomeStability = 50;
  if (personal.employment === 'government') incomeStability = 95;
  else if (personal.employment === 'fulltime' && personal.companySize === 'listed') incomeStability = 90;
  else if (personal.employment === 'fulltime' && personal.companySize === 'large') incomeStability = 80;
  else if (personal.employment === 'fulltime') incomeStability = 70;
  else if (personal.employment === 'executive') incomeStability = 75;
  else if (personal.employment === 'contract') incomeStability = 55;
  else if (personal.employment === 'parttime') incomeStability = 40;
  if (personal.employmentYears >= 10) incomeStability = Math.min(100, incomeStability + 10);
  else if (personal.employmentYears >= 5) incomeStability = Math.min(100, incomeStability + 5);
  else if (personal.employmentYears < 2) incomeStability = Math.max(0, incomeStability - 15);

  let debtBurden = 100;
  if (dti > 50) debtBurden = 10;
  else if (dti > 40) debtBurden = 30;
  else if (dti > 35) debtBurden = 50;
  else if (dti > 30) debtBurden = 65;
  else if (dti > 25) debtBurden = 75;
  else if (dti > 20) debtBurden = 85;
  else debtBurden = 95;

  let collateralValue = 100;
  if (ltv > 100) collateralValue = 20;
  else if (ltv > 90) collateralValue = 40;
  else if (ltv > 80) collateralValue = 60;
  else if (ltv > 70) collateralValue = 75;
  else if (ltv > 60) collateralValue = 85;
  else collateralValue = 95;

  let creditHistoryScore = 50;
  if (financial.hasBankruptcy) creditHistoryScore = 5;
  else if (financial.hasDefaultHistory) creditHistoryScore = 20;
  else if (financial.creditHistory === 'excellent') creditHistoryScore = 95;
  else if (financial.creditHistory === 'good') creditHistoryScore = 80;
  else if (financial.creditHistory === 'fair') creditHistoryScore = 60;
  else creditHistoryScore = 35;

  const loanEndAge = personal.age + loan.loanPeriod;
  let ageRisk = 80;
  if (loanEndAge > 80) ageRisk = 30;
  else if (loanEndAge > 75) ageRisk = 50;
  else if (loanEndAge > 70) ageRisk = 65;
  else if (personal.age < 30) ageRisk = 75;
  else if (personal.age < 40) ageRisk = 90;

  const monthsOfSavings = financial.totalSavings / monthlyIncome;
  let savingsBuffer = 50;
  if (monthsOfSavings > 24) savingsBuffer = 95;
  else if (monthsOfSavings > 12) savingsBuffer = 80;
  else if (monthsOfSavings > 6) savingsBuffer = 65;
  else if (monthsOfSavings > 3) savingsBuffer = 45;
  else savingsBuffer = 25;

  return {
    incomeStability: Math.round(incomeStability),
    debtBurden: Math.round(debtBurden),
    collateralValue: Math.round(collateralValue),
    creditHistory: Math.round(creditHistoryScore),
    ageRisk: Math.round(ageRisk),
    savingsBuffer: Math.round(savingsBuffer),
  };
}

export function buildAnalysisResponse(
  data: LoanApplicationData,
  aiResult: AIAnalysisResult,
): AnalysisResponse {
  const fullSchedule = generateAmortizationSchedule(
    data.loan.loanAmount,
    data.loan.initialRate,
    data.loan.loanPeriod * 12,
  );
  const amortizationSchedule = [
    ...fullSchedule.slice(0, 12),
    ...fullSchedule.filter((_, i) => i >= 12 && (i + 1) % 12 === 0),
  ];

  const monthlyIncome = data.personal.annualIncome / 12;
  const stressTestData = calculateStressTest(
    data.loan.loanAmount,
    data.loan.initialRate,
    data.loan.loanPeriod * 12,
  ).map(item => ({
    ...item,
    dti: Math.round((item.monthlyPayment + data.financial.existingLoanMonthly) / monthlyIncome * 100 * 10) / 10,
  }));

  return { aiAnalysis: aiResult, amortizationSchedule, stressTestData };
}
