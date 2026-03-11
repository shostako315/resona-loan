import { AnalysisResponse } from '../../types';
import ScoreGauge from './ScoreGauge';
import AmortizationChart from './AmortizationChart';
import RiskRadar from './RiskRadar';
import DTIChart from './DTIChart';
import StressTestChart from './StressTestChart';
import PaymentBreakdown from './PaymentBreakdown';
import AIAnalysis from './AIAnalysis';

interface Props {
  result: AnalysisResponse;
  formData: any;
  onReset: () => void;
}

const RECOMMENDATION_STYLE: Record<string, string> = {
  '承認':       'text-resona-700 bg-resona-50  border-resona-200',
  '条件付き承認': 'text-blue-700   bg-blue-50   border-blue-200',
  '要審査':     'text-amber-700  bg-amber-50  border-amber-200',
  '否認':       'text-red-700    bg-red-50    border-red-200',
};

export default function Dashboard({ result, formData, onReset }: Props) {
  const { aiAnalysis, amortizationSchedule, stressTestData } = result;
  const recStyle = RECOMMENDATION_STYLE[aiAnalysis.recommendation] ?? 'text-gray-700 bg-gray-50 border-gray-200';

  return (
    <div className="animate-fade-in space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">審査結果レポート</h2>
          <p className="text-xs text-gray-400 mt-0.5">Gemini 1.5 Pro による AI 総合分析</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${recStyle}`}>
            {aiAnalysis.recommendation}
          </span>
          <button onClick={onReset} className="btn-secondary text-sm py-2 px-4">
            新規審査
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: '返済比率 DTI',
            value: `${aiAnalysis.keyMetrics.dti}%`,
            sub: aiAnalysis.keyMetrics.dti <= 35 ? '適正範囲' : '要注意',
            valueColor: aiAnalysis.keyMetrics.dti <= 35 ? 'text-resona-600' : 'text-red-600',
            bgColor: aiAnalysis.keyMetrics.dti <= 35 ? 'bg-resona-50' : 'bg-red-50',
          },
          {
            label: '担保掛目 LTV',
            value: `${aiAnalysis.keyMetrics.ltv}%`,
            sub: aiAnalysis.keyMetrics.ltv <= 80 ? '健全' : '高LTV',
            valueColor: aiAnalysis.keyMetrics.ltv <= 80 ? 'text-blue-600' : 'text-orange-600',
            bgColor: aiAnalysis.keyMetrics.ltv <= 80 ? 'bg-blue-50' : 'bg-orange-50',
          },
          {
            label: '月々返済額',
            value: `${(aiAnalysis.keyMetrics.monthlyPayment / 10000).toFixed(1)}万円`,
            sub: '通常金利時',
            valueColor: 'text-gray-800',
            bgColor: 'bg-gray-50',
          },
          {
            label: 'ストレス返済額',
            value: `${(aiAnalysis.keyMetrics.stressPayment / 10000).toFixed(1)}万円`,
            sub: '金利+3%想定',
            valueColor: 'text-purple-600',
            bgColor: 'bg-purple-50',
          },
        ].map((m, i) => (
          <div key={i} className={`rounded-2xl border border-gray-100 p-5 ${m.bgColor}`}>
            <div className="text-xs text-gray-500 mb-1">{m.label}</div>
            <div className={`text-2xl font-bold ${m.valueColor}`}>{m.value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Score + Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScoreGauge aiAnalysis={aiAnalysis} />
        <RiskRadar riskScores={aiAnalysis.riskScores} />
      </div>

      {/* Amortization + DTI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AmortizationChart schedule={amortizationSchedule} loanPeriod={formData?.loan?.loanPeriod || 35} />
        <DTIChart aiAnalysis={aiAnalysis} formData={formData} />
      </div>

      {/* Payment Breakdown + Stress Test */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PaymentBreakdown aiAnalysis={aiAnalysis} formData={formData} />
        <StressTestChart
          stressTestData={stressTestData}
          monthlyIncome={formData?.personal?.annualIncome ? formData.personal.annualIncome / 12 : 500000}
          currentRate={formData?.loan?.initialRate || 1.5}
        />
      </div>

      {/* AI Analysis */}
      <AIAnalysis aiAnalysis={aiAnalysis} formData={formData} />

      {/* Footer */}
      <div className="flex justify-center gap-4 pt-4 pb-8">
        <button onClick={onReset} className="btn-secondary">
          別の条件で審査する
        </button>
        <button onClick={() => window.print()} className="btn-primary">
          レポートを印刷
        </button>
      </div>
    </div>
  );
}
