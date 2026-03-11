import { FinancialInfo } from '../../types';

interface Props {
  data: FinancialInfo;
  onChange: (data: FinancialInfo) => void;
}

export default function Step4Financial({ data, onChange }: Props) {
  const update = (field: keyof FinancialInfo, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const totalDebt = data.existingLoanMonthly * 12 + data.creditCardDebt + data.otherDebts;

  return (
    <div className="space-y-5">
      {/* Warning Banner */}
      {(data.hasBankruptcy || data.hasDefaultHistory) && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2">
          <span className="text-red-500 text-lg">⚠️</span>
          <p className="text-sm text-red-700">
            破産歴または延滞歴がある場合、審査が大幅に不利になります。詳細は担当者にご相談ください。
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">預貯金総額 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number"
              className="input-field pr-10"
              value={data.totalSavings / 10000}
              min={0}
              step={50}
              onChange={e => update('totalSavings', Number(e.target.value) * 10000)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">定期・普通預金・投資信託等の合計</p>
        </div>
        <div>
          <label className="label">月間生活費 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number"
              className="input-field pr-10"
              value={data.monthlyExpenses / 10000}
              min={0}
              step={1}
              onChange={e => update('monthlyExpenses', Number(e.target.value) * 10000)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">住居費・食費・光熱費・教育費等</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">既存ローン月額返済 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number"
              className="input-field pr-10"
              value={data.existingLoanMonthly / 10000}
              min={0}
              step={0.1}
              onChange={e => update('existingLoanMonthly', Number(e.target.value) * 10000)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">カーローン・教育ローン等</p>
        </div>
        <div>
          <label className="label">クレジットカード債務残高</label>
          <div className="relative">
            <input
              type="number"
              className="input-field pr-10"
              value={data.creditCardDebt / 10000}
              min={0}
              step={10}
              onChange={e => update('creditCardDebt', Number(e.target.value) * 10000)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
        </div>
      </div>

      <div>
        <label className="label">その他の借入残高</label>
        <div className="relative">
          <input
            type="number"
            className="input-field pr-10"
            value={data.otherDebts / 10000}
            min={0}
            step={10}
            onChange={e => update('otherDebts', Number(e.target.value) * 10000)}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
        </div>
      </div>

      {/* Credit History */}
      <div>
        <label className="label">信用履歴 <span className="text-red-500">*</span></label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { value: 'excellent', label: '非常に良好', color: 'green', desc: '延滞なし・優良' },
            { value: 'good', label: '良好', color: 'blue', desc: '問題なし' },
            { value: 'fair', label: '普通', color: 'yellow', desc: '軽微な遅延あり' },
            { value: 'poor', label: '要注意', color: 'red', desc: '延滞履歴あり' },
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update('creditHistory', opt.value as FinancialInfo['creditHistory'])}
              className={`flex flex-col items-center gap-0.5 py-2.5 px-2 rounded-xl border-2 transition-all ${
                data.creditHistory === opt.value
                  ? opt.color === 'green'
                    ? 'border-green-500 bg-green-50'
                    : opt.color === 'blue'
                    ? 'border-blue-500 bg-blue-50'
                    : opt.color === 'yellow'
                    ? 'border-yellow-500 bg-yellow-50'
                    : 'border-red-500 bg-red-50'
                  : 'border-gray-200 bg-gray-50 hover:border-gray-300'
              }`}
            >
              <span className={`text-xs font-semibold ${
                data.creditHistory === opt.value
                  ? opt.color === 'green' ? 'text-green-700' : opt.color === 'blue' ? 'text-blue-700' : opt.color === 'yellow' ? 'text-yellow-700' : 'text-red-700'
                  : 'text-gray-600'
              }`}>{opt.label}</span>
              <span className="text-xs text-gray-400">{opt.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* History Checkboxes */}
      <div className="grid grid-cols-2 gap-4">
        <div
          className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
            data.hasBankruptcy ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 hover:border-gray-300'
          }`}
          onClick={() => update('hasBankruptcy', !data.hasBankruptcy)}
        >
          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
            data.hasBankruptcy ? 'border-red-500 bg-red-500' : 'border-gray-300'
          }`}>
            {data.hasBankruptcy && <span className="text-white text-xs">✓</span>}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">破産歴あり</p>
            <p className="text-xs text-gray-400">自己破産・民事再生等</p>
          </div>
        </div>
        <div
          className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
            data.hasDefaultHistory ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 hover:border-gray-300'
          }`}
          onClick={() => update('hasDefaultHistory', !data.hasDefaultHistory)}
        >
          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
            data.hasDefaultHistory ? 'border-red-500 bg-red-500' : 'border-gray-300'
          }`}>
            {data.hasDefaultHistory && <span className="text-white text-xs">✓</span>}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">延滞歴あり</p>
            <p className="text-xs text-gray-400">3ヶ月以上の延滞履歴</p>
          </div>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="bg-gradient-to-r from-slate-50 to-gray-50 rounded-xl p-4 border border-gray-200">
        <p className="text-xs text-gray-500 font-medium mb-3">財務サマリー</p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">預貯金</span>
            <span className="font-semibold">{(data.totalSavings / 10000).toLocaleString()}万円</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">月間支出</span>
            <span className="font-semibold">{(data.monthlyExpenses / 10000).toFixed(1)}万円</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">既存月額返済</span>
            <span className={`font-semibold ${data.existingLoanMonthly > 0 ? 'text-orange-600' : ''}`}>
              {(data.existingLoanMonthly / 10000).toFixed(1)}万円
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">総債務残高</span>
            <span className={`font-semibold ${totalDebt > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {(totalDebt / 10000).toLocaleString()}万円
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
