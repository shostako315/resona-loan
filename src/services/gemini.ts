import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  LoanApplicationData, AIAnalysisResult, RiskScores,
} from '../types';
import { calculateMonthlyPayment } from './calculator';

export async function analyzeWithGemini(
  data: LoanApplicationData,
  riskScores: RiskScores,
  apiKey: string,
): Promise<AIAnalysisResult> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

  const monthlyIncome = data.personal.annualIncome / 12;
  const monthlyPayment = calculateMonthlyPayment(
    data.loan.loanAmount, data.loan.initialRate, data.loan.loanPeriod * 12,
  );
  const dti = (monthlyPayment + data.financial.existingLoanMonthly) / monthlyIncome * 100;
  const ltv = data.loan.loanAmount / data.property.propertyPrice * 100;
  const stressPayment = calculateMonthlyPayment(
    data.loan.loanAmount, data.loan.initialRate + 3, data.loan.loanPeriod * 12,
  );
  const repaymentRatio = monthlyPayment / monthlyIncome * 100;
  const maxLoanByIncome = data.personal.annualIncome * 7;

  const overallScore = Math.round(
    riskScores.incomeStability * 0.25 +
    riskScores.debtBurden     * 0.25 +
    riskScores.collateralValue * 0.15 +
    riskScores.creditHistory  * 0.20 +
    riskScores.ageRisk        * 0.10 +
    riskScores.savingsBuffer  * 0.05,
  );

  const prompt = `
あなたはりそな銀行の住宅ローン審査AIアナリストです。以下の申込情報を元に、厳格かつ公平な審査分析を行い、JSON形式のみで回答してください。

## 申込者情報
- 年齢: ${data.personal.age}歳（完済時: ${data.personal.age + data.loan.loanPeriod}歳）
- 婚姻状況: ${data.personal.maritalStatus} / 扶養: ${data.personal.dependents}人
- 雇用形態: ${data.personal.employment} / 勤続: ${data.personal.employmentYears}年 / 規模: ${data.personal.companySize}
- 業種: ${data.personal.industry}
- 年収: ${(data.personal.annualIncome / 10000).toFixed(0)}万円${data.personal.annualIncomeSpouse ? ` / 配偶者年収: ${(data.personal.annualIncomeSpouse / 10000).toFixed(0)}万円` : ''}

## 物件情報
- ${data.property.propertyType} / ${data.property.propertyPrice / 10000}万円 / ${data.property.prefecture}${data.property.location} / ${data.property.floorArea}㎡

## ローン情報
- 借入: ${(data.loan.loanAmount / 10000).toFixed(0)}万円 / 頭金: ${(data.loan.downPayment / 10000).toFixed(0)}万円 / ${data.loan.loanPeriod}年 / ${data.loan.interestType} ${data.loan.initialRate}%

## 財務情報
- 預貯金: ${(data.financial.totalSavings / 10000).toFixed(0)}万円 / 月間支出: ${(data.financial.monthlyExpenses / 10000).toFixed(1)}万円
- 既存ローン: ${(data.financial.existingLoanMonthly / 10000).toFixed(1)}万円/月 / 信用履歴: ${data.financial.creditHistory}
- 破産歴: ${data.financial.hasBankruptcy ? 'あり' : 'なし'} / 延滞歴: ${data.financial.hasDefaultHistory ? 'あり' : 'なし'}

## 算出済み指標
- DTI: ${dti.toFixed(1)}% / LTV: ${ltv.toFixed(1)}% / 月返済: ${(monthlyPayment / 10000).toFixed(2)}万円
- ストレス返済(+3%): ${(stressPayment / 10000).toFixed(2)}万円 / 返済負担率: ${repaymentRatio.toFixed(1)}%
- AI総合スコア: ${overallScore}/100

以下のJSON形式のみで回答してください（他のテキスト一切不要）:
{
  "recommendation": "承認" | "条件付き承認" | "要審査" | "否認",
  "approvalProbability": 0〜100の整数,
  "recommendedLoanAmount": 推奨借入額（円、整数）,
  "strengths": ["強み1", "強み2", "強み3"],
  "concerns": ["懸念点1", "懸念点2"],
  "recommendations": ["改善提案1", "改善提案2", "改善提案3"],
  "detailedAnalysis": "200文字以上の詳細審査所見"
}`;

  const keyMetrics = {
    dti:             Math.round(dti * 10) / 10,
    ltv:             Math.round(ltv * 10) / 10,
    monthlyPayment:  Math.round(monthlyPayment),
    stressPayment:   Math.round(stressPayment),
    repaymentRatio:  Math.round(repaymentRatio * 10) / 10,
  };

  const fallback = (): AIAnalysisResult => {
    let recommendation: AIAnalysisResult['recommendation'] = '要審査';
    if (overallScore >= 80) recommendation = '承認';
    else if (overallScore >= 65) recommendation = '条件付き承認';
    else if (overallScore < 45) recommendation = '否認';
    return {
      recommendation, overallScore,
      maxLoanAmount: Math.round(maxLoanByIncome),
      recommendedLoanAmount: Math.round(data.loan.loanAmount * (overallScore / 100)),
      approvalProbability: overallScore,
      riskScores,
      strengths: ['安定した収入が確認できます'],
      concerns: ['詳細な審査が必要です'],
      recommendations: ['担当者にご相談ください'],
      detailedAnalysis: `総合スコア${overallScore}点。DTI ${dti.toFixed(1)}%、LTV ${ltv.toFixed(1)}%を基に算出しました。`,
      keyMetrics,
    };
  };

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return fallback();

    const g = JSON.parse(match[0]);
    return {
      recommendation:      g.recommendation        ?? '要審査',
      overallScore,
      maxLoanAmount:       Math.round(maxLoanByIncome),
      recommendedLoanAmount: g.recommendedLoanAmount ?? Math.round(data.loan.loanAmount * 0.9),
      approvalProbability: g.approvalProbability    ?? overallScore,
      riskScores,
      strengths:           g.strengths              ?? [],
      concerns:            g.concerns               ?? [],
      recommendations:     g.recommendations        ?? [],
      detailedAnalysis:    g.detailedAnalysis        ?? '',
      keyMetrics,
    };
  } catch {
    return fallback();
  }
}
