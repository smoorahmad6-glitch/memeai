import { GoogleGenAI } from "@google/genai";

// Ensure API key is available
const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

// Using a model that supports multimodal input (images + text)
// The guidelines suggest 'gemini-flash-latest' for common "gemini flash" requests.
// Since we need vision capabilities, the 2.5/1.5 flash series are best. 
// "gemini-flash-latest" points to the newest stable flash model.
const MODEL_NAME = 'gemini-flash-latest'; 

/**
 * Generates a meme caption based on an image and optional context.
 */
export const generateMemeCaption = async (
  imageBase64: string,
  tone: string,
  context: string
): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please set REACT_APP_GEMINI_API_KEY or provided process.env.API_KEY.");
  }

  try {
    // Strip the data URL prefix if present (e.g., "data:image/jpeg;base64,")
    const base64Data = imageBase64.split(',')[1] || imageBase64;

    const prompt = `
      You are a professional meme creator and comedian. 
      Analyze this image and generate a SINGLE, short, hilarious meme caption in Arabic.
      
      Tone/Style: ${tone}
      Additional Context: ${context ? context : 'General funny context relating to the image visual.'}
      
      Rules:
      1. Output ONLY the caption text. No quotes, no explanations.
      2. If the tone is 'Egyptian', use Egyptian slang. If 'Saudi', use Saudi slang.
      3. Make it relatable and viral-worthy.
      4. Keep it short (under 15 words).
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming JPEG for simplicity, works with PNG too usually
              data: base64Data
            }
          },
          {
            text: prompt
          }
        ]
      }
    });

    return response.text?.trim() || "فشل في توليد تعليق، حاول مرة أخرى!";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("حدث خطأ أثناء الاتصال بالذكاء الاصطناعي.");
  }
};
