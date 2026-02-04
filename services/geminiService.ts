
import { GoogleGenAI } from "@google/genai";
import { Transaction } from "../types";

export const analyzeDataWithGemini = async (transactions: Transaction[], totalProfit: number): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const sampleSize = 10;
    const dataSample = transactions.slice(0, sampleSize).map(t => ({
      type: t.type,
      amount: t.amount,
      date: t.date,
      balance: t.balanceAfter,
      profit: t.profit
    }));

    const stats = {
      count: transactions.length,
      deposits: transactions.filter(t => t.type === 'DEPOSIT').reduce((acc, curr) => acc + curr.amount, 0),
      orders: transactions.filter(t => t.type === 'ORDER').reduce((acc, curr) => acc + curr.amount, 0),
      currentBalance: transactions[0]?.balanceAfter || 0,
      totalProfit: totalProfit
    };

    const prompt = `
      كمحلل مالي خبير، قم بتحليل هذه البيانات المالية المرفوعة من ملف إكسيل:
      - عدد العمليات: ${stats.count}
      - إجمالي الإيداعات: ${stats.deposits} د.ج
      - إجمالي الطلبات: ${stats.orders} د.ج
      - الرصيد الحالي: ${stats.currentBalance} د.ج
      - إجمالي الفائدة المحسوبة: ${stats.totalProfit} د.ج
      
      عينة من البيانات: ${JSON.stringify(dataSample)}

      المطلوب:
      1. تحليل مردودية الفائدة مقارنة بحجم التداولات.
      2. تقديم نصائح لرفع هامش الربح أو تحسين الإدارة.
      3. تنبيه المستخدم لأي خلل في التوازن بين الإيداعات والطلبات.
      تحدث باللغة العربية بأسلوب مهني ومختصر.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "لم نتمكن من تحليل البيانات حالياً.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "حدث خطأ أثناء محاولة تحليل البيانات بالذكاء الاصطناعي.";
  }
};
