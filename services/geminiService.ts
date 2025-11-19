import { GoogleGenAI } from "@google/genai";
import { FetchResult, NewsItem, Source } from "../types";
import { SYSTEM_INSTRUCTION, USER_PROMPT } from "../constants";

// Initialize the Gemini client
// Note: API_KEY is expected to be available in process.env from the runtime environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const fetchLatestAINews = async (): Promise<FetchResult> => {
  try {
    const model = 'gemini-2.5-flash';

    // We use search grounding to get real-time data
    const response = await ai.models.generateContent({
      model: model,
      contents: USER_PROMPT,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }], // Enable Google Search Grounding
        // Note: responseMimeType and responseSchema are NOT allowed when using googleSearch
      },
    });

    const text = response.text;
    
    // Parse the grounding chunks to get sources
    const sources: Source[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web?.uri && chunk.web?.title) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri,
          });
        }
      });
    }

    // Remove duplicates from sources based on URI
    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    // Manual parsing of the text response based on our "### " delimiter strategy
    // We do this because we cannot use JSON mode with Search Grounding
    const rawItems = text ? text.split('### ') : [];
    const items: NewsItem[] = [];

    rawItems.forEach((rawItem, index) => {
      const trimmed = rawItem.trim();
      if (!trimmed) return;

      // Split title line and content
      const firstLineEnd = trimmed.indexOf('\n');
      if (firstLineEnd === -1) return;

      const titleLine = trimmed.substring(0, firstLineEnd);
      const content = trimmed.substring(firstLineEnd + 1).trim();

      // Extract tags from title line if present (Title | [Tag, Tag])
      const pipeIndex = titleLine.indexOf('|');
      let title = titleLine;
      let tags: string[] = ['AI News'];

      if (pipeIndex !== -1) {
        title = titleLine.substring(0, pipeIndex).trim();
        const tagsStr = titleLine.substring(pipeIndex + 1).trim();
        tags = tagsStr.split(',').map(t => t.trim());
      }

      items.push({
        id: `news-${Date.now()}-${index}`,
        title,
        content,
        timestamp: Date.now(),
        tags,
      });
    });

    return {
      items,
      sources: uniqueSources,
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};