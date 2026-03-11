import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, ReferenceArea, Legend,
} from 'recharts';

interface StressDataPoint {
  rate: number;
  monthlyPayment: number;
  dti: number;
}

interface Props {
  stressTestData: StressDataPoint[];
  monthlyIncome: number;
  currentRate: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
        <p className="font-bold text-gray-700 mb-2">金利 {Number(label).toFixed(1)}%</p>
        {payload.map((entry: any) => (
          <div key={entry.name} className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-gray-600">{entry.name}:</span>
            <span className="font-semibold">
              {entry.name === '月返済額' ? `${(entry.value / 10000).toFixed(2)}万円` : `${entry.value}%`}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function StressTestChart({ stressTestData, monthlyIncome, currentRate }: Props) {
  const dangerPayment = monthlyIncome * 0.35;
  const criticalPayment = monthlyIncome * 0.45;

  const chartData = stressTestData.map(d => ({
    rate: d.rate,
    monthlyPayment: d.monthlyPayment,
    dti: d.dti,
  }));

  const maxRate = chartData[chartData.length - 1]?.rate || currentRate + 5;
  const dangerRate = chartData.find(d => d.monthlyPayment > dangerPayment)?.rate;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900">金利ストレステスト</h3>
          <p className="text-xs text-gray-400 mt-0.5">金利上昇シナリオ分析</p>
        </div>
        <div className="bg-resona-50 border border-resona-200 text-resona-700 text-xs font-medium px-3 py-1 rounded-full">
          現在 {currentRate}%
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={chartData} margin={{ top: 5, right: 15, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />

          {/* Danger zone */}
          <ReferenceArea
            y1={dangerPayment}
            y2={criticalPayment}
            fill="#fef3c7"
            fillOpacity={0.5}
          />
          <ReferenceArea
            y1={criticalPayment}
            fill="#fee2e2"
            fillOpacity={0.5}
          />

          <XAxis
            dataKey="rate"
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            tickLine={false}
            tickFormatter={(v) => `${v.toFixed(1)}%`}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${(v / 10000).toFixed(1)}万`}
            width={38}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => <span style={{ fontSize: 11, color: '#6b7280' }}>{value}</span>}
          />

          {/* DTI 35% threshold line */}
          <ReferenceLine
            y={dangerPayment}
            stroke="#f59e0b"
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{ value: 'DTI 35%', position: 'right', fontSize: 10, fill: '#f59e0b' }}
          />
          <ReferenceLine
            y={criticalPayment}
            stroke="#ef4444"
            strokeDasharray="6 3"
            strokeWidth={1.5}
            label={{ value: 'DTI 45%', position: 'right', fontSize: 10, fill: '#ef4444' }}
          />

          {/* Current rate marker */}
          <ReferenceLine
            x={currentRate}
            stroke="#8b5cf6"
            strokeDasharray="4 4"
            strokeWidth={2}
          />

          <Line
            type="monotone"
            dataKey="monthlyPayment"
            name="月返済額"
            stroke="#008c4a"
            strokeWidth={3}
            dot={{ fill: '#008c4a', r: 5, strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>

      {/* Stress Test Summary */}
      <div className="mt-3 border-t border-gray-100 pt-3">
        <div className="grid grid-cols-3 gap-3 text-center">
          {stressTestData.slice(0, 3).map((d, i) => {
            const isDanger = d.monthlyPayment > dangerPayment;
            return (
              <div key={i} className={`rounded-xl p-2 ${isDanger ? 'bg-red-50' : 'bg-resona-50'}`}>
                <div className={`text-sm font-bold ${isDanger ? 'text-red-600' : 'text-resona-600'}`}>
                  {(d.monthlyPayment / 10000).toFixed(1)}万円
                </div>
                <div className="text-xs text-gray-500">金利 {d.rate.toFixed(1)}%</div>
                <div className={`text-xs font-medium ${isDanger ? 'text-red-500' : 'text-resona-500'}`}>
                  DTI {d.dti}%
                </div>
              </div>
            );
          })}
        </div>
        {dangerRate !== undefined && (
          <div className="mt-3 bg-amber-50 rounded-lg p-2.5 text-xs text-amber-700 flex items-center gap-2">
            <span className="font-bold">!</span>
            <span>金利が <strong>{dangerRate.toFixed(1)}%</strong> を超えると返済負担率35%を上回ります</span>
          </div>
        )}
        {!dangerRate && (
          <div className="mt-3 bg-green-50 rounded-lg p-2.5 text-xs text-green-700 flex items-center gap-2">
            <span className="font-bold">✓</span>
            <span>金利が5%上昇しても返済負担率35%以内を維持できます</span>
          </div>
        )}
      </div>
    </div>
  );
}
