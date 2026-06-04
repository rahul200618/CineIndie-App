import { GoogleGenAI } from "@google/genai";

// Always use process.env.GEMINI_API_KEY for the Gemini API
const apiKey = process.env.GEMINI_API_KEY || ''; 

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
      model: 'gemini-1.5-flash',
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

export const generateForYouFeed = async (userWatchlistIds: string[], allFilms: any[]): Promise<string[]> => {
  if (!ai || userWatchlistIds.length === 0) { 
    return allFilms.filter(f => !userWatchlistIds.includes(f._id)).slice(0, 3).map(f => f._id); 
  }
  
  try {
    const watchlistFilms = allFilms.filter(f => userWatchlistIds.includes(f._id));
    const candidateFilms = allFilms.filter(f => !userWatchlistIds.includes(f._id)).map(f => ({ id: f._id, title: f.title, genre: f.genre, synopsis: f.synopsis }));
    
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: `You are an AI recommendation engine.
      User likes these films: ${JSON.stringify(watchlistFilms.map(f => f.title + " (" + f.genre.join(", ") + ")"))}
      Return an array of the top 3 recommended film IDs from this list: ${JSON.stringify(candidateFilms)}
      Only output the JSON array of strings, e.g. ["id1", "id2"]. No markdown or surrounding text.`
    });
    const cleanJson = response.text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleanJson || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("generateForYouFeed error:", err);
    return allFilms.filter(f => !userWatchlistIds.includes(f._id)).slice(0, 3).map(f => f._id);
  }
};

export const semanticSearch = async (query: string, films: any[]): Promise<string[]> => {
  if (!ai) { return films.filter(f => f.title.toLowerCase().includes(query.toLowerCase())).map(f => f._id); }
  try {
    const filmsJson = films.map(f => ({ id: f._id, title: f.title, synopsis: f.synopsis, genre: f.genre }));
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: `You are an AI search engine for a film platform.
      User query: "${query}"
      Available films: ${JSON.stringify(filmsJson)}
      
      Return a JSON array of film IDs that match the query conceptually. Only return the matching IDs as an array of strings in JSON format. Do not include markdown formatting or ANY other text. Example: ["id1", "id2"]`
    });
    const cleanJson = response.text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleanJson || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("semanticSearch error", err);
    return [];
  }
};

export const generateMetadata = async (title: string, synopsis: string): Promise<{ keywords: string[], seoTitle: string }> => {
  if (!ai) {
    return { keywords: ['cinema', 'indie'], seoTitle: `${title} | CineIndie` };
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: `Based on this film title "${title}" and synopsis "${synopsis}", generate exactly 5 SEO keywords and a metadata title. Response must be JSON: { "keywords": ["k1", "k2"...], "seoTitle": "title" }`,
    });
    // Remove potential markdown code blocks
    const cleanJson = response.text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleanJson || '{}');
    return {
      keywords: parsed.keywords || [],
      seoTitle: parsed.seoTitle || `${title} | Indie Cinema`
    };
  } catch (error) {
    console.error("Metadata Generation Error:", error);
    return { keywords: [], seoTitle: title };
  }
};
