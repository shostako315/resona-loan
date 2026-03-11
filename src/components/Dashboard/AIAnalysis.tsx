import { AIAnalysisResult } from '../../types';

interface Props {
  aiAnalysis: AIAnalysisResult;
  formData: any;
}

const REC_CONFIG = {
  '承認': {
    headerBg:    'bg-resona-600',
    lightBg:     'bg-resona-50',
    border:      'border-resona-200',
    textColor:   'text-resona-800',
    desc:        'ローン申請は承認の見込みです',
  },
  '条件付き承認': {
    headerBg:    'bg-blue-600',
    lightBg:     'bg-blue-50',
    border:      'border-blue-200',
    textColor:   'text-blue-800',
    desc:        '条件を満たすことで承認の見込みです',
  },
  '要審査': {
    headerBg:    'bg-amber-500',
    lightBg:     'bg-amber-50',
    border:      'border-amber-200',
    textColor:   'text-amber-800',
    desc:        '追加審査が必要です。担当者にご相談ください',
  },
  '否認': {
    headerBg:    'bg-red-600',
    lightBg:     'bg-red-50',
    border:      'border-red-200',
    textColor:   'text-red-800',
    desc:        '現時点での承認は困難です',
  },
} as const;

export default function AIAnalysis({ aiAnalysis, formData }: Props) {
  const cfg = REC_CONFIG[aiAnalysis.recommendation as keyof typeof REC_CONFIG] ?? REC_CONFIG['要審査'];
  const loanAmount = formData?.loan?.loanAmount ?? aiAnalysis.recommendedLoanAmount;
  const maxLoan    = aiAnalysis.maxLoanAmount;

  return (
    <div className="card">
      {/* Header band */}
      <div className={`-mx-6 -mt-6 ${cfg.headerBg} rounded-t-2xl px-6 py-5 text-white mb-6`}>
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs opacity-75 mb-1">AI 審査結果</div>
            <div className="text-2xl font-black mb-1">{aiAnalysis.recommendation}</div>
            <p className="text-sm opacity-75">{cfg.desc}</p>
          </div>
          <div className="text-right">
            <div className="text-xs opacity-70 mb-1">承認確率</div>
            <div className="text-4xl font-black">{aiAnalysis.approvalProbability}%</div>
            <div className="text-xs opacity-60 mt-1">総合スコア {aiAnalysis.overallScore}/100</div>
          </div>
        </div>
        <div className="mt-4 h-1.5 bg-white/20 rounded-full">
          <div
            className="h-full bg-white rounded-full transition-all duration-1000"
            style={{ width: `${aiAnalysis.approvalProbability}%` }}
          />
        </div>
      </div>

      {/* Loan amount bar */}
      <div className="mb-6 p-4 bg-gray-50 rounded-xl">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600 font-medium">借入可能額シミュレーション</span>
          <span className="text-gray-400 text-xs">年収×7倍基準: {(maxLoan / 10000).toLocaleString()}万円</span>
        </div>
        <div className="relative h-5 bg-resona-50 rounded-full overflow-hidden border border-resona-100">
          <div
            className="absolute inset-0 bg-resona-500 rounded-full"
            style={{ width: `${Math.min(100, (loanAmount / maxLoan) * 100)}%` }}
          />
          {aiAnalysis.recommendedLoanAmount < maxLoan && (
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white opacity-60"
              style={{ left: `${(aiAnalysis.recommendedLoanAmount / maxLoan) * 100}%` }}
            />
          )}
        </div>
        <div className="flex justify-between mt-2 text-xs">
          <span className="text-resona-600 font-semibold">申込額: {(loanAmount / 10000).toLocaleString()}万円</span>
          <span className="text-gray-400 font-medium">推奨上限: {(aiAnalysis.recommendedLoanAmount / 10000).toLocaleString()}万円</span>
        </div>
      </div>

      {/* Three columns */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
        {/* Strengths */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-4 rounded-full bg-resona-500" />
            <h4 className="font-bold text-gray-800 text-sm">強み</h4>
          </div>
          <div className="space-y-2">
            {aiAnalysis.strengths.length > 0 ? aiAnalysis.strengths.map((s, i) => (
              <div key={i} className="bg-resona-50 border border-resona-100 rounded-xl px-3 py-2.5 flex items-start gap-2">
                <svg className="w-3.5 h-3.5 text-resona-500 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                <p className="text-xs text-resona-800 leading-relaxed">{s}</p>
              </div>
            )) : <p className="text-xs text-gray-400 italic">データなし</p>}
          </div>
        </div>

        {/* Concerns */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-4 rounded-full bg-red-400" />
            <h4 className="font-bold text-gray-800 text-sm">懸念点</h4>
          </div>
          <div className="space-y-2">
            {aiAnalysis.concerns.length > 0 ? aiAnalysis.concerns.map((c, i) => (
              <div key={i} className="bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 flex items-start gap-2">
                <span className="text-red-400 text-xs mt-0.5 shrink-0 font-bold">!</span>
                <p className="text-xs text-red-800 leading-relaxed">{c}</p>
              </div>
            )) : <p className="text-xs text-gray-400 italic">懸念点なし</p>}
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-4 rounded-full bg-blue-400" />
            <h4 className="font-bold text-gray-800 text-sm">改善提案</h4>
          </div>
          <div className="space-y-2">
            {aiAnalysis.recommendations.length > 0 ? aiAnalysis.recommendations.map((r, i) => (
              <div key={i} className="bg-blue-50 border border-blue-100 rounded-xl px-3 py-2.5 flex items-start gap-2">
                <span className="text-blue-500 text-xs mt-0.5 shrink-0 font-bold">{i + 1}</span>
                <p className="text-xs text-blue-800 leading-relaxed">{r}</p>
              </div>
            )) : <p className="text-xs text-gray-400 italic">提案なし</p>}
          </div>
        </div>
      </div>

      {/* Detailed analysis */}
      {aiAnalysis.detailedAnalysis && (
        <div className={`${cfg.lightBg} border ${cfg.border} rounded-xl p-4 mb-5`}>
          <div className="flex items-center justify-between mb-2">
            <h4 className={`font-bold text-sm ${cfg.textColor}`}>AI 詳細審査所見</h4>
            <span className="text-xs text-gray-400">Gemini 1.5 Pro</span>
          </div>
          <p className={`text-sm ${cfg.textColor} leading-relaxed`}>{aiAnalysis.detailedAnalysis}</p>
        </div>
      )}

      {/* Key metrics */}
      <div className="pt-4 border-t border-gray-100">
        <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">主要審査指標</h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: 'DTI',      value: `${aiAnalysis.keyMetrics.dti}%`,                              status: aiAnalysis.keyMetrics.dti <= 35 ? '良好' : '注意',         ok: aiAnalysis.keyMetrics.dti <= 35 },
            { label: 'LTV',      value: `${aiAnalysis.keyMetrics.ltv}%`,                              status: aiAnalysis.keyMetrics.ltv <= 80 ? '良好' : '高LTV',         ok: aiAnalysis.keyMetrics.ltv <= 80 },
            { label: '月額返済',  value: `${(aiAnalysis.keyMetrics.monthlyPayment / 10000).toFixed(1)}万`, status: '通常金利',                                               ok: true },
            { label: 'ストレス',  value: `${(aiAnalysis.keyMetrics.stressPayment / 10000).toFixed(1)}万`,  status: '+3%想定',                                               ok: null },
            { label: '返済負担率', value: `${aiAnalysis.keyMetrics.repaymentRatio}%`,                   status: aiAnalysis.keyMetrics.repaymentRatio <= 30 ? '適正' : '要確認', ok: aiAnalysis.keyMetrics.repaymentRatio <= 30 },
          ].map(m => (
            <div
              key={m.label}
              className={`text-center p-3 rounded-xl ${
                m.ok === null ? 'bg-purple-50' : m.ok ? 'bg-resona-50' : 'bg-red-50'
              }`}
            >
              <div className={`text-lg font-black ${
                m.ok === null ? 'text-purple-700' : m.ok ? 'text-resona-700' : 'text-red-700'
              }`}>{m.value}</div>
              <div className="text-xs text-gray-500 font-medium">{m.label}</div>
              <div className={`text-xs mt-0.5 ${
                m.ok === null ? 'text-purple-400' : m.ok ? 'text-resona-500' : 'text-red-400'
              }`}>{m.status}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <p className="mt-5 pt-4 border-t border-gray-100 text-xs text-gray-300 leading-relaxed">
        本審査結果はAIによる参考情報であり、正式な融資承認ではありません。
        実際の審査結果は当行での正式審査が適用されます。
      </p>
    </div>
  );
}
