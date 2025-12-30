
import { GoogleGenAI, Type } from "@google/genai";
import { SearchParams, TradeAnalysis } from "../types";

export const getTradeReport = async (params: SearchParams): Promise<TradeAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Analyze the ${params.type} trade of '${params.product}' for the country '${params.country}'.
    As an expert trade analyst, please provide:
    1. A detailed executive summary based on the latest UN Comtrade data.
    2. Key historical trends (last 5 years).
    3. Strategic recommendations for businesses in this sector.
    
    Format the response as JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            trends: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            recommendations: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            }
          },
          required: ["summary", "trends", "recommendations"]
        }
      },
    });

    const jsonStr = response.text.trim();
    const data = JSON.parse(jsonStr);
    
    // Extract sources from grounding metadata if available
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Trade Source",
      uri: chunk.web?.uri || "#"
    })) || [];

    return {
      ...data,
      sources
    };
  } catch (error) {
    console.error("Error generating trade report:", error);
    throw error;
  }
};

// Simulated historical data generator based on parameters
export const getHistoricalTradeData = async (params: SearchParams) => {
  // In a real app, this would be a fetch to UN Comtrade API
  // Here we generate realistic-looking trend data for visualization
  const startYear = 2019;
  const data = [];
  let baseValue = 50 + Math.random() * 500; // In Millions USD
  
  for (let i = 0; i < 6; i++) {
    const year = startYear + i;
    const fluctuation = 0.8 + Math.random() * 0.4;
    baseValue = baseValue * fluctuation;
    data.push({
      year,
      value: Math.round(baseValue * 100) / 100
    });
  }
  
  return data;
};
