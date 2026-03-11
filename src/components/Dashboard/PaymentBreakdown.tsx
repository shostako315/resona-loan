import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AIAnalysisResult } from '../../types';

interface Props {
  aiAnalysis: AIAnalysisResult;
  formData: any;
}

const RADIAN = Math.PI / 180;
const renderCustomizedLabel = ({
  cx, cy, midAngle, innerRadius, outerRadius, percent, name,
}: any) => {
  if (percent < 0.08) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight="bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
        <p className="font-bold text-gray-700 mb-1">{payload[0]?.name}</p>
        <p style={{ color: payload[0]?.payload?.color }}>
          {(payload[0]?.value / 10000).toLocaleString()}万円
        </p>
      </div>
    );
  }
  return null;
};

export default function PaymentBreakdown({ aiAnalysis, formData }: Props) {
  const loanAmount = formData?.loan?.loanAmount || aiAnalysis.recommendedLoanAmount;
  const downPayment = formData?.loan?.downPayment || 0;
  const loanPeriod = formData?.loan?.loanPeriod || 35;
  const rate = formData?.loan?.initialRate || aiAnalysis.keyMetrics.repaymentRatio;

  // Calculate total interest
  const monthlyRate = rate / 100 / 12;
  const months = loanPeriod * 12;
  const monthlyPayment = monthlyRate === 0
    ? loanAmount / months
    : loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  const totalInterest = monthlyPayment * months - loanAmount;
  const propertyPrice = formData?.property?.propertyPrice || loanAmount + downPayment;

  const pieData = [
    { name: '頭金', value: downPayment, color: '#008c4a' },
    { name: '元本（借入額）', value: loanAmount, color: '#3daf74' },
    { name: '総利息支払', value: Math.max(0, Math.round(totalInterest)), color: '#f59e0b' },
  ].filter(d => d.value > 0);

  const totalCost = downPayment + loanAmount + Math.max(0, totalInterest);
  const interestRatio = totalInterest > 0 ? (totalInterest / loanAmount * 100) : 0;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900">購入コスト内訳</h3>
          <p className="text-xs text-gray-400 mt-0.5">総支払額の構成</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400">総支払額</div>
          <div className="text-sm font-bold text-gray-700">{(totalCost / 10000).toLocaleString()}万円</div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <ResponsiveContainer width={180} height={180}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                labelLine={false}
                label={renderCustomizedLabel}
                dataKey="value"
                strokeWidth={2}
                stroke="#fff"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Center label */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <div className="text-xs text-gray-400">利息比率</div>
            <div className="text-base font-bold text-amber-600">{interestRatio.toFixed(0)}%</div>
          </div>
        </div>

        {/* Legend & Details */}
        <div className="flex-1 space-y-3">
          {pieData.map(item => (
            <div key={item.name}>
              <div className="flex items-center justify-between text-sm mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-gray-600 text-xs">{item.name}</span>
                </div>
                <span className="font-bold text-gray-800 text-xs">{(item.value / 10000).toLocaleString()}万円</span>
              </div>
              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${(item.value / totalCost * 100)}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          ))}

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-gray-100">
            <div className="text-center bg-gray-50 rounded-lg p-2">
              <div className="text-sm font-bold text-gray-800">{(propertyPrice / 10000).toLocaleString()}万円</div>
              <div className="text-xs text-gray-400">物件価格</div>
            </div>
            <div className="text-center bg-amber-50 rounded-lg p-2">
              <div className="text-sm font-bold text-amber-700">{(Math.max(0, totalInterest) / 10000).toLocaleString()}万円</div>
              <div className="text-xs text-gray-400">利息総額</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
