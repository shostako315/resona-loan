import { useState } from 'react';
import Step1Personal from './Step1Personal';
import Step2Property from './Step2Property';
import Step3Loan from './Step3Loan';
import Step4Financial from './Step4Financial';
import { LoanApplicationData, PersonalInfo, PropertyInfo, LoanInfo, FinancialInfo } from '../../types';

interface LoanFormProps {
  onSubmit: (data: LoanApplicationData) => void;
}

const STEPS = [
  { id: 1, label: '個人情報' },
  { id: 2, label: '物件情報' },
  { id: 3, label: 'ローン詳細' },
  { id: 4, label: '財務状況' },
];

const defaultPersonal: PersonalInfo = {
  age: 35,
  gender: 'male',
  maritalStatus: 'married',
  dependents: 1,
  employment: 'fulltime',
  employmentYears: 8,
  companySize: 'large',
  industry: 'IT・通信',
  annualIncome: 6000000,
  annualIncomeSpouse: undefined,
  healthStatus: 'good',
};

const defaultProperty: PropertyInfo = {
  propertyType: 'mansion',
  propertyPrice: 45000000,
  location: '新宿区西新宿',
  prefecture: '東京都',
  buildYear: 2022,
  floorArea: 75,
  isNewConstruction: false,
};

const defaultLoan: LoanInfo = {
  loanAmount: 36000000,
  loanPeriod: 35,
  interestType: 'variable',
  initialRate: 0.5,
  downPayment: 9000000,
  loanPurpose: 'purchase',
};

const defaultFinancial: FinancialInfo = {
  totalSavings: 12000000,
  monthlyExpenses: 200000,
  existingLoanMonthly: 0,
  creditCardDebt: 0,
  otherDebts: 0,
  creditHistory: 'good',
  hasBankruptcy: false,
  hasDefaultHistory: false,
};

export default function LoanForm({ onSubmit }: LoanFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [personal, setPersonal] = useState<PersonalInfo>(defaultPersonal);
  const [property, setProperty] = useState<PropertyInfo>(defaultProperty);
  const [loan, setLoan] = useState<LoanInfo>(defaultLoan);
  const [financial, setFinancial] = useState<FinancialInfo>(defaultFinancial);

  const handleNext = () => { if (currentStep < 4) setCurrentStep(currentStep + 1); };
  const handleBack = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); };
  const handleSubmit = () => { onSubmit({ personal, property, loan, financial }); };

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div className="text-center mb-10">
        <div className="inline-block bg-resona-50 text-resona-600 text-xs font-semibold px-3 py-1 rounded-full mb-3 tracking-wide">
          AI 住宅ローン審査
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">必要事項を入力してください</h1>
        <p className="text-gray-400 text-sm">Gemini AIが財務状況を総合分析し、審査レポートを生成します</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center mb-8">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <button
              onClick={() => step.id < currentStep && setCurrentStep(step.id)}
              className={`flex flex-col items-center ${step.id < currentStep ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  currentStep === step.id
                    ? 'bg-resona-500 text-white ring-4 ring-resona-100'
                    : currentStep > step.id
                    ? 'bg-resona-500 text-white'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {currentStep > step.id ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  step.id
                )}
              </div>
              <span
                className={`mt-1.5 text-xs font-medium ${
                  currentStep === step.id
                    ? 'text-resona-600'
                    : currentStep > step.id
                    ? 'text-resona-500'
                    : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
            </button>
            {index < STEPS.length - 1 && (
              <div
                className={`w-14 sm:w-20 h-0.5 mx-3 mb-5 rounded transition-all duration-300 ${
                  currentStep > step.id ? 'bg-resona-400' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form Card */}
      <div className="card max-w-3xl mx-auto">
        {/* Step header */}
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900">
            {STEPS[currentStep - 1].label}
          </h2>
          <div className="h-1 bg-gray-100 rounded-full mt-3">
            <div
              className="h-1 bg-resona-500 rounded-full transition-all duration-500"
              style={{ width: `${(currentStep / 4) * 100}%` }}
            />
          </div>
        </div>

        {currentStep === 1 && <Step1Personal data={personal} onChange={setPersonal} />}
        {currentStep === 2 && <Step2Property data={property} onChange={setProperty} />}
        {currentStep === 3 && (
          <Step3Loan
            data={loan}
            onChange={setLoan}
            propertyPrice={property.propertyPrice}
            annualIncome={personal.annualIncome}
          />
        )}
        {currentStep === 4 && <Step4Financial data={financial} onChange={setFinancial} />}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-100">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className="btn-secondary disabled:opacity-0 disabled:pointer-events-none"
          >
            戻る
          </button>
          {currentStep < 4 ? (
            <button onClick={handleNext} className="btn-primary">
              次へ
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="bg-resona-500 hover:bg-resona-600 text-white font-bold py-3 px-8 rounded-xl transition-all duration-200 text-sm"
            >
              AI審査を開始する
            </button>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="max-w-3xl mx-auto mt-4 text-center text-xs text-gray-300 px-2">
        入力情報はAI分析のみに使用されます。この結果は参考情報であり、正式な審査とは異なります。
      </p>
    </div>
  );
}
