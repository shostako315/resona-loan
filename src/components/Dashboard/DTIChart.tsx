import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';
import { AIAnalysisResult } from '../../types';

interface Props {
  aiAnalysis: AIAnalysisResult;
  formData: any;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-xs">
        <p className="font-bold text-gray-700 mb-1">{label}</p>
        <p className="text-blue-600 font-semibold">{(payload[0]?.value / 10000).toFixed(1)}万円</p>
      </div>
    );
  }
  return null;
};

export default function DTIChart({ aiAnalysis, formData }: Props) {
  const monthlyIncome = formData?.personal?.annualIncome ? formData.personal.annualIncome / 12 : 500000;
  const monthlyPayment = aiAnalysis.keyMetrics.monthlyPayment;
  const existingLoan = formData?.financial?.existingLoanMonthly || 0;
  const monthlyExpenses = formData?.financial?.monthlyExpenses || 200000;

  const totalOutgo = monthlyExpenses + existingLoan + monthlyPayment;
  const remaining = Math.max(0, monthlyIncome - totalOutgo);

  const dti = aiAnalysis.keyMetrics.dti;
  const safeDtiThreshold = monthlyIncome * 0.35;

  const barData = [
    { name: '月収', value: monthlyIncome, color: '#008c4a' },
    { name: '生活費', value: monthlyExpenses, color: '#6b7280' },
    { name: '既存ローン', value: existingLoan, color: '#f59e0b' },
    { name: '新規返済', value: monthlyPayment, color: '#3daf74' },
    { name: '残余資金', value: remaining, color: remaining > 50000 ? '#008c4a' : '#ef4444' },
  ];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-gray-900">月次キャッシュフロー分析</h3>
          <p className="text-xs text-gray-400 mt-0.5">収支バランスの可視化</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-bold ${dti <= 35 ? 'bg-resona-50 text-resona-700' : dti <= 45 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
          DTI {dti}%
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`}
            width={32}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine
            y={safeDtiThreshold}
            stroke="#ef4444"
            strokeDasharray="5 5"
            label={{ value: 'DTI 35%', position: 'right', fontSize: 10, fill: '#ef4444' }}
          />
          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
            {barData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Summary Grid */}
      <div className="mt-3 grid grid-cols-2 gap-3 border-t border-gray-100 pt-3">
        <div>
          <div className="text-xs text-gray-500 mb-1.5">月次収支内訳</div>
          {[
            { label: '月収', value: monthlyIncome, color: 'text-resona-600' },
            { label: '生活費', value: -monthlyExpenses, color: 'text-gray-600' },
            { label: '既存ローン', value: -existingLoan, color: 'text-amber-600' },
            { label: '新規返済', value: -monthlyPayment, color: 'text-resona-500' },
          ].map(item => (
            <div key={item.label} className="flex justify-between text-xs py-0.5">
              <span className="text-gray-500">{item.label}</span>
              <span className={`font-semibold ${item.color}`}>
                {item.value >= 0 ? '+' : ''}{(item.value / 10000).toFixed(1)}万円
              </span>
            </div>
          ))}
          <div className="flex justify-between text-xs py-1 border-t border-gray-100 mt-1">
            <span className="font-semibold text-gray-700">残余資金</span>
            <span className={`font-bold ${remaining >= 0 ? 'text-resona-600' : 'text-red-600'}`}>
              {(remaining / 10000).toFixed(1)}万円
            </span>
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500 mb-1.5">DTI評価</div>
          <div className="space-y-2">
            {[
              { label: '理想', range: '〜20%', color: 'bg-resona-500' },
              { label: '良好', range: '20〜25%', color: 'bg-resona-300' },
              { label: '注意', range: '25〜35%', color: 'bg-yellow-400' },
              { label: '警戒', range: '35%超', color: 'bg-red-400' },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2 text-xs">
                <div className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                <span className="text-gray-500">{item.label}</span>
                <span className="text-gray-400">{item.range}</span>
              </div>
            ))}
            <div className="mt-2 text-center">
              <span className={`text-sm font-bold ${dti <= 25 ? 'text-resona-600' : dti <= 35 ? 'text-yellow-600' : 'text-red-600'}`}>
                現在: {dti}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
