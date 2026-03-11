import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { AmortizationEntry } from '../../types';

interface Props {
  schedule: AmortizationEntry[];
  loanPeriod: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
        <p className="font-bold text-gray-700 mb-2">{label}ヶ月目</p>
        {payload.map((entry: any) => (
          <div key={entry.name} className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-gray-600">{entry.name}:</span>
            <span className="font-semibold">{(entry.value / 10000).toFixed(0)}万円</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AmortizationChart({ schedule, loanPeriod }: Props) {
  // Build chart data: yearly snapshots
  const yearlyData: { year: number; balance: number; totalPrincipalPaid: number; totalInterestPaid: number }[] = [];
  let totalPrincipal = 0;
  let totalInterest = 0;

  const initialBalance = schedule[0]?.balance + schedule[0]?.principal || 0;

  for (let year = 0; year <= loanPeriod; year++) {
    if (year === 0) {
      yearlyData.push({ year: 0, balance: initialBalance, totalPrincipalPaid: 0, totalInterestPaid: 0 });
      continue;
    }
    const endMonth = year * 12;
    const monthsUpTo = schedule.filter(e => e.month <= endMonth);
    totalPrincipal = monthsUpTo.reduce((sum, e) => sum + e.principal, 0);
    totalInterest = monthsUpTo.reduce((sum, e) => sum + e.interest, 0);
    const lastEntry = monthsUpTo[monthsUpTo.length - 1];
    yearlyData.push({
      year,
      balance: lastEntry?.balance ?? 0,
      totalPrincipalPaid: totalPrincipal,
      totalInterestPaid: totalInterest,
    });
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900">返済スケジュール</h3>
          <p className="text-xs text-gray-400 mt-0.5">元本・利息・残高の推移</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400">返済期間</div>
          <div className="text-sm font-bold text-gray-700">{loanPeriod}年</div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={yearlyData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <defs>
            <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#9dd5b4" stopOpacity={0.6} />
              <stop offset="95%" stopColor="#9dd5b4" stopOpacity={0.1} />
            </linearGradient>
            <linearGradient id="principalGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#008c4a" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#008c4a" stopOpacity={0.2} />
            </linearGradient>
            <linearGradient id="interestGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.7} />
              <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="year"
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            tickLine={false}
            tickFormatter={(v) => `${v}年`}
            interval={Math.floor(loanPeriod / 6)}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${(v / 10000 / 100).toFixed(0)}億`}
            width={40}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => <span style={{ fontSize: 11, color: '#6b7280' }}>{value}</span>}
          />
          <Area
            type="monotone"
            dataKey="balance"
            name="残債残高"
            stroke="#9dd5b4"
            fill="url(#balanceGrad)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="totalPrincipalPaid"
            name="累計元本返済"
            stroke="#008c4a"
            fill="url(#principalGrad)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="totalInterestPaid"
            name="累計利息支払"
            stroke="#f59e0b"
            fill="url(#interestGrad)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Legend Info */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-center border-t border-gray-100 pt-3">
        {[
          { label: '最終残債', value: 0, color: 'text-resona-300' },
          { label: '元本累計', value: yearlyData[yearlyData.length - 1]?.totalPrincipalPaid || 0, color: 'text-resona-600' },
          { label: '利息累計', value: yearlyData[yearlyData.length - 1]?.totalInterestPaid || 0, color: 'text-amber-500' },
        ].map(item => (
          <div key={item.label}>
            <div className={`text-sm font-bold ${item.color}`}>{(item.value / 10000).toFixed(0)}万円</div>
            <div className="text-xs text-gray-400">{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
