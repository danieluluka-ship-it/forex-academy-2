
import { GoogleGenAI } from "@google/genai";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIExplanation = async (topic: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a professional Forex trading mentor. Briefly explain the concept of "${topic}" in a simple, engaging way for a beginner. Include one practical example and a risk warning. Keep it under 200 words.`,
      config: {
        temperature: 0.7,
      }
    });
    // Ensure response.text (property) is returned with a fallback
    return { text: response.text || "No explanation available at this time." };
  } catch (error) {
    console.error("AI Error:", error);
    return { text: "I'm having trouble connecting to my financial wisdom center. Please try again later!" };
  }
};

export const getMarketAnalysis = async (symbol: string, currentPrice: number) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Perform a mock technical analysis for ${symbol} currently at ${currentPrice}. Suggest a possible scenario (bullish/bearish) based on common patterns and what a trader should watch out for today. Disclaimer: This is simulated educational analysis.`,
    });
    // Use response.text property
    return response.text || "Analysis is currently unavailable.";
  } catch (error) {
    return "Market analysis is currently unavailable.";
  }
};

export const getDailyOutlook = async () => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "Provide a comprehensive daily market outlook for major Forex pairs (EUR/USD, GBP/USD, USD/JPY). Discuss current market sentiment, key economic drivers for today, and significant technical levels to watch. Format the response in professional financial report style with sections.",
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    // Extracting URLs from groundingChunks as required by search grounding rules
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title,
      uri: chunk.web?.uri
    })).filter((s: any) => s.title && s.uri) || [];

    return {
      text: response.text || "Daily outlook content is currently unavailable.",
      sources
    };
  } catch (error) {
    console.error("Outlook Error:", error);
    return { text: "Could not fetch live daily outlook. Please check back shortly.", sources: [] };
  }
};
