import { GoogleGenAI } from "@google/genai";

export const getGeminiChat = () => {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are the CineIndie Assistant. You help users discover independent films, explain the platform's vision of supporting local cinema, and assist with bookings. Be sophisticated, cinematic, and helpful.",
    }
  });
};
