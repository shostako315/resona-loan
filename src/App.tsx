import { useState } from 'react';
import Header from './components/Header';
import LoanForm from './components/LoanForm';
import Dashboard from './components/Dashboard';
import { analyzeWithGemini } from './services/gemini';
import { calculateRiskScores, buildAnalysisResponse } from './services/calculator';
import { LoanApplicationData, AnalysisResponse } from './types';

type AppState = 'form' | 'loading' | 'result';

const STEPS = ['財務データ解析', 'リスクスコア算出', 'AI審査実施', 'レポート生成'];

export default function App() {
  const [state, setState] = useState<AppState>('form');
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [formData, setFormData] = useState<LoanApplicationData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');

  const handleSubmit = async (data: LoanApplicationData) => {
    if (!apiKey.trim()) {
      setError('Gemini APIキーを設定してください（ヘッダー右上の「API設定」から入力）。');
      return;
    }
    setState('loading');
    setError(null);
    setFormData(data);
    try {
      const riskScores = calculateRiskScores(data);
      const aiResult = await analyzeWithGemini(data, riskScores, apiKey.trim());
      setResult(buildAnalysisResponse(data, aiResult));
      setState('result');
    } catch (err: any) {
      const msg = err?.message ?? '';
      if (msg.includes('API_KEY') || msg.includes('403') || msg.includes('401')) {
        setError('APIキーが無効です。Google AI Studio で発行した正しいキーを確認してください。');
      } else {
        setError(`エラーが発生しました: ${msg || 'もう一度お試しください。'}`);
      }
      setState('form');
    }
  };

  const handleReset = () => {
    setState('form');
    setResult(null);
    setFormData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header apiKey={apiKey} onApiKeyChange={setApiKey} />

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        {state === 'form' && <LoanForm onSubmit={handleSubmit} />}

        {state === 'loading' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-resona-100" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-resona-500 animate-spin" />
            </div>
            <div className="text-center">
              <h2 className="text-lg font-bold text-gray-800 mb-1">AI審査を実施しています</h2>
              <p className="text-gray-400 text-sm mb-6">Gemini 1.5 Pro が包括的な分析を行っています</p>
              <div className="space-y-3 w-52 mx-auto text-left">
                {STEPS.map((step, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm text-gray-500">
                    <span
                      className="w-2 h-2 rounded-full bg-resona-400 shrink-0 animate-pulse"
                      style={{ animationDelay: `${i * 0.4}s` }}
                    />
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {state === 'result' && result && (
          <Dashboard result={result} formData={formData} onReset={handleReset} />
        )}
      </main>
    </div>
  );
}
