
import { GoogleGenAI, Type } from "@google/genai";
import { InsightReport, NetworkNode, Customer } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using gemini-3-pro-preview for complex strategic analysis
export const getISPInsights = async (nodes: NetworkNode[], customers: Customer[]): Promise<InsightReport | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Analyze the following ISP network data for Tushar Online and provide a strategic report in English. 
      Nodes: ${JSON.stringify(nodes)}
      Customers: ${JSON.stringify(customers.map(c => ({ plan: c.plan, usage: c.dataUsed, status: c.status })))}
      
      Focus on identifying congestion, hardware upgrade needs, and churn risk.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            anomaliesDetected: { type: Type.NUMBER },
            projectedGrowth: { type: Type.STRING }
          },
          required: ["summary", "recommendations", "anomaliesDetected", "projectedGrowth"]
        }
      }
    });

    const jsonStr = response.text?.trim();
    return jsonStr ? JSON.parse(jsonStr) : null;
  } catch (error) {
    console.error("AI Insight Error:", error);
    return null;
  }
};

// Using gemini-3-pro-preview for complex Mikrotik security analysis
export const analyzeMikrotikConfig = async (config: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: `Analyze this Mikrotik RouterOS configuration for Tushar Online. Check for security risks, best practices, and performance issues. Provide the analysis in clear, professional English. 
      Config:
      ${config}`,
      config: {
        systemInstruction: "You are a Mikrotik Certified Network Associate (MTCNA) expert consultant working for Tushar Online. Help the user optimize their router config.",
      }
    });
    return response.text || "Analysis failed.";
  } catch (error) {
    console.error("Mikrotik AI Error:", error);
    return "Error occurred while analyzing configuration.";
  }
};

// Using gemini-3-flash-preview for general text-based chat assistance
export const chatWithAssistant = async (message: string, isCustomer: boolean = false) => {
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: isCustomer 
        ? 'You are TusharSupport, the helpful technical assistant for Tushar Online. Help the customer troubleshoot their internet, explain their bill, or guide them through router settings. Use clear, simple English.'
        : 'You are Tushar AI, an expert ISP Network Operations Consultant for Tushar Online. Help the administrator manage infrastructure and fiber expansion. Use professional English.',
    },
  });
  
  const response = await chat.sendMessage({ message });
  return response.text || "";
};
