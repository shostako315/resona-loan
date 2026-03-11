import { PersonalInfo } from '../../types';

interface Props {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
}

const employmentOptions = [
  { value: 'fulltime', label: '正社員' },
  { value: 'parttime', label: 'パートタイム' },
  { value: 'selfemployed', label: '自営業' },
  { value: 'contract', label: '契約社員' },
  { value: 'government', label: '公務員' },
  { value: 'executive', label: '役員・経営者' },
];

const companySizeOptions = [
  { value: 'small', label: '中小企業（従業員300人未満）' },
  { value: 'medium', label: '中堅企業（従業員300〜1000人）' },
  { value: 'large', label: '大企業（従業員1000人以上）' },
  { value: 'listed', label: '上場企業' },
];

const industryOptions = [
  'IT・通信', '金融・保険', '製造業', '建設・不動産', '医療・福祉',
  '教育', '小売・流通', '飲食・宿泊', '公務員・官公庁', 'サービス業',
  'メディア・広告', '運輸・物流', 'エネルギー', '農林水産', 'その他',
];

export default function Step1Personal({ data, onChange }: Props) {
  const update = (field: keyof PersonalInfo, value: any) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">年齢 <span className="text-red-500">*</span></label>
          <input
            type="number"
            className="input-field"
            value={data.age}
            min={18}
            max={70}
            onChange={e => update('age', Number(e.target.value))}
          />
          <p className="text-xs text-gray-400 mt-1">18〜70歳</p>
        </div>
        <div>
          <label className="label">性別 <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              className="select-field"
              value={data.gender}
              onChange={e => update('gender', e.target.value)}
            >
              <option value="male">男性</option>
              <option value="female">女性</option>
              <option value="other">その他</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">▼</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">婚姻状況 <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              className="select-field"
              value={data.maritalStatus}
              onChange={e => update('maritalStatus', e.target.value)}
            >
              <option value="single">独身</option>
              <option value="married">既婚</option>
              <option value="divorced">離婚</option>
              <option value="widowed">死別</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">▼</div>
          </div>
        </div>
        <div>
          <label className="label">扶養家族数 <span className="text-red-500">*</span></label>
          <input
            type="number"
            className="input-field"
            value={data.dependents}
            min={0}
            max={10}
            onChange={e => update('dependents', Number(e.target.value))}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">雇用形態 <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              className="select-field"
              value={data.employment}
              onChange={e => update('employment', e.target.value)}
            >
              {employmentOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">▼</div>
          </div>
        </div>
        <div>
          <label className="label">勤続年数 <span className="text-red-500">*</span></label>
          <input
            type="number"
            className="input-field"
            value={data.employmentYears}
            min={0}
            max={50}
            onChange={e => update('employmentYears', Number(e.target.value))}
          />
          <p className="text-xs text-gray-400 mt-1">年</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">会社規模 <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              className="select-field"
              value={data.companySize}
              onChange={e => update('companySize', e.target.value)}
            >
              {companySizeOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">▼</div>
          </div>
        </div>
        <div>
          <label className="label">業種 <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              className="select-field"
              value={data.industry}
              onChange={e => update('industry', e.target.value)}
            >
              {industryOptions.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">▼</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">年収 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number"
              className="input-field pr-10"
              value={data.annualIncome / 10000}
              min={0}
              step={10}
              onChange={e => update('annualIncome', Number(e.target.value) * 10000)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{(data.annualIncome / 10000).toFixed(0)}万円 / 月 {(data.annualIncome / 12 / 10000).toFixed(1)}万円</p>
        </div>
        <div>
          <label className="label">配偶者年収（任意）</label>
          <div className="relative">
            <input
              type="number"
              className="input-field pr-10"
              value={data.annualIncomeSpouse ? data.annualIncomeSpouse / 10000 : ''}
              min={0}
              step={10}
              placeholder="0"
              onChange={e => update('annualIncomeSpouse', e.target.value ? Number(e.target.value) * 10000 : undefined)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
        </div>
      </div>

      <div>
        <label className="label">健康状態 <span className="text-red-500">*</span></label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: 'good', label: '良好', icon: '💪', color: 'green' },
            { value: 'fair', label: '普通', icon: '😐', color: 'yellow' },
            { value: 'poor', label: '要注意', icon: '⚠️', color: 'red' },
          ].map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update('healthStatus', opt.value)}
              className={`flex flex-col items-center gap-1 py-3 px-4 rounded-xl border-2 transition-all ${
                data.healthStatus === opt.value
                  ? opt.color === 'green'
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : opt.color === 'yellow'
                    ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                    : 'border-red-500 bg-red-50 text-red-700'
                  : 'border-gray-200 bg-gray-50 text-gray-500 hover:border-gray-300'
              }`}
            >
              <span className="text-xl">{opt.icon}</span>
              <span className="text-sm font-medium">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Summary Box */}
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
        <p className="text-xs text-blue-600 font-medium mb-1">入力サマリー</p>
        <p className="text-sm text-blue-800">
          {data.age}歳・{data.employment === 'fulltime' ? '正社員' : data.employment}・年収{(data.annualIncome / 10000).toFixed(0)}万円・勤続{data.employmentYears}年
        </p>
      </div>
    </div>
  );
}
