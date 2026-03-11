import { PropertyInfo } from '../../types';

interface Props {
  data: PropertyInfo;
  onChange: (data: PropertyInfo) => void;
}

const PREFECTURES = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県',
];

const propertyTypeOptions = [
  { value: 'mansion', label: 'マンション（区分所有）', icon: '🏢' },
  { value: 'house', label: '一戸建て', icon: '🏠' },
  { value: 'land_house', label: '土地＋建物', icon: '🌳' },
  { value: 'new', label: '新築マンション', icon: '✨' },
  { value: 'used', label: '中古物件', icon: '🔑' },
];

export default function Step2Property({ data, onChange }: Props) {
  const update = (field: keyof PropertyInfo, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const currentYear = new Date().getFullYear();
  const buildingAge = data.buildYear ? currentYear - data.buildYear : null;

  return (
    <div className="space-y-5">
      {/* Property Type Selection */}
      <div>
        <label className="label">物件種別 <span className="text-red-500">*</span></label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {propertyTypeOptions.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update('propertyType', opt.value)}
              className={`flex items-center gap-2 py-2.5 px-3 rounded-xl border-2 transition-all text-left ${
                data.propertyType === opt.value
                  ? 'border-blue-500 bg-blue-50 text-blue-700'
                  : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
              }`}
            >
              <span className="text-lg">{opt.icon}</span>
              <span className="text-xs font-medium">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">物件価格 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number"
              className="input-field pr-10"
              value={data.propertyPrice / 10000}
              min={100}
              step={100}
              onChange={e => update('propertyPrice', Number(e.target.value) * 10000)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">万円</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{(data.propertyPrice / 10000).toLocaleString()}万円</p>
        </div>
        <div>
          <label className="label">床面積 <span className="text-red-500">*</span></label>
          <div className="relative">
            <input
              type="number"
              className="input-field pr-8"
              value={data.floorArea}
              min={10}
              max={500}
              onChange={e => update('floorArea', Number(e.target.value))}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">㎡</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">約{Math.round(data.floorArea * 0.3025)}坪</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">都道府県 <span className="text-red-500">*</span></label>
          <div className="relative">
            <select
              className="select-field"
              value={data.prefecture}
              onChange={e => update('prefecture', e.target.value)}
            >
              {PREFECTURES.map(pref => (
                <option key={pref} value={pref}>{pref}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400">▼</div>
          </div>
        </div>
        <div>
          <label className="label">所在地・エリア <span className="text-red-500">*</span></label>
          <input
            type="text"
            className="input-field"
            value={data.location}
            placeholder="例: 新宿区西新宿"
            onChange={e => update('location', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label">建築年（任意）</label>
          <input
            type="number"
            className="input-field"
            value={data.buildYear || ''}
            min={1950}
            max={currentYear}
            placeholder={String(currentYear)}
            onChange={e => update('buildYear', e.target.value ? Number(e.target.value) : undefined)}
          />
          {buildingAge !== null && (
            <p className="text-xs text-gray-400 mt-1">築{buildingAge}年</p>
          )}
        </div>
        <div>
          <label className="label">新築物件</label>
          <div className="flex items-center gap-3 mt-3">
            <button
              type="button"
              onClick={() => update('isNewConstruction', !data.isNewConstruction)}
              className={`relative inline-flex h-7 w-14 items-center rounded-full transition-colors ${
                data.isNewConstruction ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow ${
                  data.isNewConstruction ? 'translate-x-8' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-600">{data.isNewConstruction ? '新築' : '既存物件'}</span>
          </div>
        </div>
      </div>

      {/* Property Summary */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
        <p className="text-xs text-blue-600 font-medium mb-2">物件概要</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">物件価格</span>
            <span className="font-semibold text-gray-800">{(data.propertyPrice / 10000).toLocaleString()}万円</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">所在地</span>
            <span className="font-semibold text-gray-800">{data.prefecture}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">床面積</span>
            <span className="font-semibold text-gray-800">{data.floorArea}㎡</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">坪単価</span>
            <span className="font-semibold text-gray-800">
              {data.floorArea > 0 ? Math.round(data.propertyPrice / (data.floorArea * 0.3025) / 10000).toLocaleString() : '-'}万円/坪
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
