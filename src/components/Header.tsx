import { useState } from 'react';

interface Props {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
}

export default function Header({ apiKey, onApiKeyChange }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(apiKey);

  const handleSave = () => {
    onApiKeyChange(draft.trim());
    setOpen(false);
  };

  const masked = apiKey ? apiKey.slice(0, 8) + '••••••••••••' : '';

  return (
    <>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div className="w-7 h-7 bg-resona-500 rounded-md" />
                <div className="w-2 h-7 bg-resona-300 rounded-sm" />
              </div>
              <div>
                <span className="font-bold text-gray-900 text-base tracking-tight">りそな銀行</span>
                <span className="ml-2 text-gray-400 text-sm font-normal">住宅ローン審査サービス</span>
              </div>
            </div>

            {/* Right: API key status + settings */}
            <div className="flex items-center gap-3">
              {apiKey ? (
                <span className="hidden sm:flex items-center gap-1.5 text-xs text-resona-600 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-resona-500 inline-block" />
                  {masked}
                </span>
              ) : (
                <span className="hidden sm:block text-xs text-amber-600 font-medium">
                  APIキー未設定
                </span>
              )}
              <button
                onClick={() => { setDraft(apiKey); setOpen(!open); }}
                className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
              >
                {open ? '閉じる' : 'API設定'}
              </button>
            </div>
          </div>
        </div>

        {/* API Key Panel */}
        {open && (
          <div className="border-t border-gray-100 bg-gray-50">
            <div className="container mx-auto px-6 max-w-6xl py-4">
              <p className="text-xs text-gray-500 mb-3">
                Gemini APIキーを入力してください。キーは本ブラウザのリクエストにのみ使用され、サーバーには保存されません。
                取得先: <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-resona-600 underline">Google AI Studio</a>
              </p>
              <div className="flex gap-2 max-w-xl">
                <input
                  type="password"
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSave()}
                  placeholder="AIzaSy..."
                  className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-resona-400 bg-white font-mono"
                />
                <button
                  onClick={handleSave}
                  className="btn-primary text-sm py-2.5 px-5"
                >
                  保存
                </button>
                {apiKey && (
                  <button
                    onClick={() => { onApiKeyChange(''); setDraft(''); setOpen(false); }}
                    className="btn-secondary text-sm py-2.5 px-4"
                  >
                    削除
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Alert banner when key is not set */}
      {!apiKey && !open && (
        <div className="bg-amber-50 border-b border-amber-100">
          <div className="container mx-auto px-6 max-w-6xl py-2.5 flex items-center justify-between">
            <p className="text-xs text-amber-700">
              Gemini APIキーが設定されていません。AI審査機能を使用するには、右上の「API設定」からキーを入力してください。
            </p>
            <button
              onClick={() => { setDraft(''); setOpen(true); }}
              className="text-xs text-amber-700 font-semibold underline ml-4 shrink-0"
            >
              今すぐ設定
            </button>
          </div>
        </div>
      )}
    </>
  );
}
