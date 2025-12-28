
import { GoogleGenAI } from "@google/genai";

// Fix: Always initialize GoogleGenAI with the current process.env.API_KEY inside the function to ensure the correct key is used.
export const generateContent = async (prompt: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
    });
    return response.text ?? '';
  } catch (error) {
    console.error("Error generating content with Gemini API:", error);
    return "An error occurred while generating content.";
  }
};

export const analyzeMarketValue = async (title: string, price: number, location: string): Promise<string> => {
  const prompt = `En tant qu'expert immobilier en Algérie, analyse si le prix de ${price} DA pour un bien intitulé "${title}" à ${location} est compétitif. Réponds en 3 phrases courtes avec un verdict (Bonne affaire, Prix du Marché, ou Premium).`;
  return generateContent(prompt);
};
