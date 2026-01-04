
import { GoogleGenAI, Type } from "@google/genai";
import { VideoClip } from "../types";

/* Initialize the Google GenAI client correctly with an options object */
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function detectHighlights(videoName: string, duration: number): Promise<VideoClip[]> {
  const prompt = `
    Analyze a video titled "${videoName}" with a total duration of ${duration} seconds.
    Imagine you are a viral content strategist. Suggest 4-5 high-potential clips for social media (Reels/TikTok).
    Identify a 'Hook', two 'Highlights', and a 'CTA'.
    Return a list of clips with start and end timestamps in seconds.
    Ensure clips are between 15 and 60 seconds long.
  `;

  try {
    /* Using gemini-3-pro-preview for complex reasoning and strategic analysis tasks as indicated in UI */
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              start: { type: Type.NUMBER },
              end: { type: Type.NUMBER },
              label: { type: Type.STRING },
              type: { type: Type.STRING, enum: ['hook', 'highlight', 'cta', 'general'] }
            },
            required: ['id', 'start', 'end', 'label', 'type']
          }
        }
      }
    });

    /* Correctly extracting the text output from the GenerateContentResponse object */
    const text = response.text;
    if (!text) {
      throw new Error("No text content returned from the model.");
    }

    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback Mock Data if API fails or isn't set
    return [
      { id: '1', start: 5, end: 20, label: 'Viral Hook', type: 'hook' },
      { id: '2', start: 45, end: 75, label: 'Main Value Point', type: 'highlight' },
      { id: '3', start: 120, end: 150, label: 'Exciting Moment', type: 'highlight' },
      { id: '4', start: Math.max(0, duration - 15), end: Math.max(0, duration - 2), label: 'Call to Action', type: 'cta' }
    ];
  }
}
