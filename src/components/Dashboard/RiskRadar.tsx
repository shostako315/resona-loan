import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import { RiskScores } from '../../types';

interface Props {
  riskScores: RiskScores;
}

const scoreColor = (s: number) =>
  s >= 80 ? '#008c4a' : s >= 60 ? '#3daf74' : s >= 40 ? '#d97706' : '#dc2626';

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const score = payload[0]?.value;
  const label = score >= 80 ? '優良' : score >= 60 ? '良好' : score >= 40 ? '要注意' : '要改善';
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-3 py-2 text-xs">
      <p className="font-bold text-gray-700">{payload[0]?.payload?.subject}</p>
      <p style={{ color: scoreColor(score) }}>{score}点 — {label}</p>
    </div>
  );
};

export default function RiskRadar({ riskScores }: Props) {
  const data = [
    { subject: '収入安定性', value: riskScores.incomeStability },
    { subject: '返済負担',   value: riskScores.debtBurden      },
    { subject: '担保評価',   value: riskScores.collateralValue  },
    { subject: '信用履歴',   value: riskScores.creditHistory    },
    { subject: '年齢リスク', value: riskScores.ageRisk          },
    { subject: '預貯金',     value: riskScores.savingsBuffer    },
  ];

  const avg = Math.round(data.reduce((s, d) => s + d.value, 0) / data.length);
  const weakest  = data.reduce((min, d) => d.value < min.value ? d : min, data[0]);
  const strongest = data.reduce((max, d) => d.value > max.value ? d : max, data[0]);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900">リスク評価レーダー</h3>
          <p className="text-xs text-gray-400 mt-0.5">6軸リスク分析</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400">平均スコア</div>
          <div className="text-lg font-bold" style={{ color: scoreColor(avg) }}>{avg}/100</div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={240}>
        <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#6b7280' }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#9ca3af' }} tickCount={4} />
          <Radar
            name="スコア"
            dataKey="value"
            stroke="#008c4a"
            fill="#008c4a"
            fillOpacity={0.18}
            strokeWidth={2}
            dot={{ fill: '#008c4a', strokeWidth: 2, r: 4 }}
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>

      {/* Score grid */}
      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-gray-100 pt-3">
        {data.map(item => (
          <div key={item.subject} className="text-center">
            <div className="text-base font-bold" style={{ color: scoreColor(item.value) }}>{item.value}</div>
            <div className="text-xs text-gray-400 leading-tight">{item.subject}</div>
          </div>
        ))}
      </div>

      {/* Insights */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="bg-resona-50 rounded-xl p-2.5 text-xs">
          <span className="text-resona-600 font-medium">強み: </span>
          <span className="text-gray-600">{strongest.subject}（{strongest.value}点）</span>
        </div>
        <div className="bg-red-50 rounded-xl p-2.5 text-xs">
          <span className="text-red-500 font-medium">改善点: </span>
          <span className="text-gray-600">{weakest.subject}（{weakest.value}点）</span>
        </div>
      </div>
    </div>
  );
}
