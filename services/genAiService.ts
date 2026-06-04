import { GoogleGenAI } from "@google/genai";

// NOTE: In a real app, this key would be in process.env.API_KEY
// Since we are mocking the backend, we will check if the key exists, else handle gracefully.
const apiKey = process.env.API_KEY || ''; 

let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateSynopsis = async (title: string, roughNotes: string): Promise<string> => {
  if (!ai) {
    console.warn("Gemini API Key missing. Returning mock data.");
    return `[AI Mock] A compelling story about ${title} featuring ${roughNotes}. (Configure API_KEY to see real generation)`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a film curator for an arthouse cinema platform. 
      Write a compelling, sophisticated, 2-sentence synopsis for a film titled "${title}". 
      Here are the director's rough notes: "${roughNotes}".
      The tone should be intriguing and poetic.`,
    });
    return response.text || "Synopsis generation failed.";
  } catch (error) {
    console.error("GenAI Error:", error);
    return "Error generating synopsis. Please write manually.";
  }
};