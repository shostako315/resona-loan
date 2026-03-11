import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';
import { AIAnalysisResult } from '../../types';

interface Props {
  aiAnalysis: AIAnalysisResult;
}

const scoreColor = (s: number) =>
  s >= 80 ? '#008c4a' : s >= 65 ? '#3daf74' : s >= 45 ? '#d97706' : '#dc2626';

const scoreLabel = (s: number) =>
  s >= 80 ? '優良' : s >= 65 ? '良好' : s >= 45 ? '要注意' : '困難';

const recStyle: Record<string, { bg: string; text: string; border: string }> = {
  '承認':       { bg: 'bg-resona-50',  text: 'text-resona-700',  border: 'border-resona-200' },
  '条件付き承認': { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200'   },
  '要審査':     { bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-200'  },
  '否認':       { bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200'    },
};

export default function ScoreGauge({ aiAnalysis }: Props) {
  const score = aiAnalysis.overallScore;
  const probability = aiAnalysis.approvalProbability;
  const color = scoreColor(score);
  const label = scoreLabel(score);
  const rec = recStyle[aiAnalysis.recommendation] ?? recStyle['要審査'];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900">AI 総合スコア</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${rec.bg} ${rec.text} ${rec.border}`}>
          {aiAnalysis.recommendation}
        </span>
      </div>

      <div className="flex items-center gap-6">
        {/* Gauge */}
        <div className="relative w-44 h-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%" cy="50%"
              innerRadius="70%" outerRadius="90%"
              startAngle={225} endAngle={-45}
              data={[{ value: score, fill: color }]}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar background={{ fill: '#f1f5f9' }} dataKey="value" angleAxisId={0} cornerRadius={8} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-black" style={{ color }}>{score}</div>
            <div className="text-xs text-gray-400">/ 100</div>
            <div className="text-xs font-bold mt-0.5" style={{ color }}>{label}</div>
          </div>
        </div>

        {/* Right */}
        <div className="flex-1 space-y-4">
          {/* Probability bar */}
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-gray-600">承認見込み確率</span>
              <span className="font-bold" style={{ color }}>{probability}%</span>
            </div>
            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${probability}%`, backgroundColor: color }}
              />
            </div>
          </div>

          {/* Score breakdown */}
          <div className="space-y-2">
            <div className="text-xs text-gray-400 font-medium">スコア内訳</div>
            {[
              { label: '収入安定性', value: aiAnalysis.riskScores.incomeStability },
              { label: '返済負担',   value: aiAnalysis.riskScores.debtBurden      },
              { label: '信用履歴',   value: aiAnalysis.riskScores.creditHistory   },
              { label: '担保評価',   value: aiAnalysis.riskScores.collateralValue },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2">
                <span className="text-xs text-gray-500 w-16 shrink-0">{item.label}</span>
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${item.value}%`, backgroundColor: scoreColor(item.value) }}
                  />
                </div>
                <span className="text-xs font-medium text-gray-600 w-7 text-right">{item.value}</span>
              </div>
            ))}
          </div>

          {/* Recommended amount */}
          <div className="bg-resona-50 rounded-xl p-3">
            <div className="text-xs text-resona-600 mb-0.5">推奨借入額</div>
            <div className="text-lg font-bold text-resona-800">
              {(aiAnalysis.recommendedLoanAmount / 10000).toLocaleString()}万円
            </div>
            <div className="text-xs text-resona-400">
              上限 {(aiAnalysis.maxLoanAmount / 10000).toLocaleString()}万円（年収×7倍基準）
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
