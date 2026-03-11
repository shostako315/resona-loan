import { useState, useEffect } from 'react';
import { LoanInfo } from '../../types';
import { calculateMonthlyPayment } from '../../services/calculator';

interface Props {
  data: LoanInfo;
  onChange: (data: LoanInfo) => void;
  propertyPrice: number;
  annualIncome: number;
}

const PERIOD_OPTIONS = [10, 15, 20, 25, 30, 35];

const INTEREST_TYPE_OPTIONS = [
  { value: 'variable', label: '変動金利型',       desc: '市場に連動・低金利スタート',   default: 0.5 },
  { value: 'fixed',    label: '全期間固定金利型',  desc: '返済額一定・計画的返済',       default: 1.8 },
  { value: 'mixed',    label: '当初固定金利型',    desc: '当初期間固定後に変動',         default: 1.2 },
];

const PURPOSE_OPTIONS = [
  { value: 'purchase',   label: '新規購入' },
  { value: 'refinance',  label: '借り換え' },
  { value: 'renovation', label: 'リフォーム' },
];

export default function Step3Loan({ data, onChange, propertyPrice, annualIncome }: Props) {
  const [calcResult, setCalcResult] = useState<{
    monthlyPayment: number; totalPayment: number; totalInterest: number;
  } | null>(null);

  const update = (field: keyof LoanInfo, value: unknown) => {
    onChange({ ...data, [field]: value });
  };

  const ltv = propertyPrice > 0 ? (data.loanAmount / propertyPrice * 100) : 0;
  const monthlyIncome = annualIncome / 12;

  // フロントで直接計算（バックエンド不要）
  useEffect(() => {
    if (data.loanAmount > 0 && data.initialRate > 0 && data.loanPeriod > 0) {
      const timer = setTimeout(() => {
        const months = data.loanPeriod * 12;
        const mp = calculateMonthlyPayment(data.loanAmount, data.initialRate, months);
        setCalcResult({
          monthlyPayment: Math.round(mp),
          totalPayment: Math.round(mp * months),
          totalInterest: Math.round(mp * months - data.loanAmount),
        });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [data.loanAmount, data.initialRate, data.loanPeriod]);

  const dti = calcResult && monthlyIncome > 0
    ? (calcResult.monthlyPayment / monthlyIncome) * 100
    : 0;

  return (
    <div className="space-y-5">
      {/* Interest Type */}
      <div>
        <label className="label">金利タイプ <span className="text-red-500">*</span></label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {INTEREST_TYPE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange({ ...data, interestType: opt.value as LoanInfo['interestType'], initialRate: opt.default })}
              className={`flex flex-col items-start gap-1 py-3 px-4 rounded-xl border-2 transition-all text-left ${
                data.interestType === opt.value
                  ? 'border-resona-500 bg-resona-50'
                  : 'border-gray-200 bg-gray-50 hover:border-gray-300'
              }`}
            >
              <span className={`text-sm font-semibold ${data.interestType === opt.value ? 'text-resona-700' : 'text-gray-700'}`}>
                {opt.label}
              </span>
              <span className="text-xs text-gray-400">{opt.desc}</span>
              <span className={`text-xs font-medium ${data.interestType === opt.value ? 'text-resona-600' : 'text-gray-400'}`}>
                目安: {opt.default}%
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">適用金利 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number" className="input-field pr-8"
              value={data.initialRate} min={0.1} max={10} step={0.1}
              onChange={e => update('initialRate', Number(e.target.value))}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
          </div>
        </div>
        <div>
          <label className="label">借入期間 <span className="text-red-500">*</span></label>
          <div className="grid grid-cols-3 gap-1">
            {PERIOD_OPTIONS.map(period => (
              <button
                key={period} type="button"
                onClick={() => update('loanPeriod', period)}
                className={`py-2 rounded-lg text-sm font-medium border-2 transition-all ${
                  data.loanPeriod === period
                    ? 'border-resona-500 bg-resona-50 text-resona-700'
                    : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
                }`}
              >
                {period}年
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">借入希望額 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number" className="input-field pr-10"
              value={data.loanAmount / 10000} min={100} step={100}
              onChange={e => update('loanAmount', Number(e.target.value) * 10000)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <div className="flex-1 h-1.5 bg-gray-100 rounded-full">
              <div
                className={`h-1.5 rounded-full transition-all ${ltv > 90 ? 'bg-red-400' : ltv > 80 ? 'bg-yellow-400' : 'bg-resona-400'}`}
                style={{ width: `${Math.min(ltv, 100)}%` }}
              />
            </div>
            <span className={`text-xs font-medium ${ltv > 90 ? 'text-red-500' : ltv > 80 ? 'text-yellow-600' : 'text-resona-600'}`}>
              LTV {ltv.toFixed(0)}%
            </span>
          </div>
        </div>
        <div>
          <label className="label">頭金 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number" className="input-field pr-10"
              value={data.downPayment / 10000} min={0} step={50}
              onChange={e => update('downPayment', Number(e.target.value) * 10000)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">
            {propertyPrice > 0 ? `物件価格の ${(data.downPayment / propertyPrice * 100).toFixed(1)}%` : ''}
          </p>
        </div>
      </div>

      <div>
        <label className="label">借入目的 <span className="text-red-500">*</span></label>
        <div className="grid grid-cols-3 gap-3">
          {PURPOSE_OPTIONS.map(opt => (
            <button
              key={opt.value} type="button"
              onClick={() => update('loanPurpose', opt.value as LoanInfo['loanPurpose'])}
              className={`py-3 rounded-xl border-2 transition-all text-sm font-medium ${
                data.loanPurpose === opt.value
                  ? 'border-resona-500 bg-resona-50 text-resona-700'
                  : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Real-time calculation */}
      <div className="bg-resona-600 rounded-2xl p-5 text-white">
        <h3 className="font-bold text-sm mb-3">リアルタイム試算</h3>
        {calcResult ? (
          <>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{(calcResult.monthlyPayment / 10000).toFixed(1)}</div>
                <div className="text-xs text-resona-200">万円/月</div>
                <div className={`text-xs mt-1 font-medium ${dti > 40 ? 'text-red-300' : dti > 30 ? 'text-yellow-300' : 'text-resona-200'}`}>
                  DTI {dti.toFixed(1)}%
                </div>
              </div>
              <div className="border-x border-white/20">
                <div className="text-2xl font-bold">{(calcResult.totalPayment / 10000 / 100).toFixed(1)}</div>
                <div className="text-xs text-resona-200">億円（総返済額）</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{(calcResult.totalInterest / 10000).toFixed(0)}</div>
                <div className="text-xs text-resona-200">万円（総利息）</div>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-white/20 text-xs text-resona-200">
              {dti <= 25
                ? '返済負担率が理想的な範囲です'
                : dti <= 35
                ? '返済負担率がやや高めです'
                : '返済負担率が高い水準です（35%超）'}
            </div>
          </>
        ) : (
          <p className="text-resona-200 text-sm">金額・金利・期間を入力すると自動計算されます</p>
        )}
      </div>
    </div>
  );
}
