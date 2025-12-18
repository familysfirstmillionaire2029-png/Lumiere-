
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { ItemAnalysis, OutfitStyle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeItem = async (base64Image: string): Promise<ItemAnalysis> => {
  const model = "gemini-3-flash-preview";
  const prompt = "Analyze this clothing item. Provide a JSON response describing the item's name, its primary color palette, a detailed description, and its general category (e.g., top, bottom, accessory).";

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: base64Image.split(',')[1] } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          colorPalette: { type: Type.ARRAY, items: { type: Type.STRING } },
          description: { type: Type.STRING },
          category: { type: Type.STRING }
        },
        required: ["name", "colorPalette", "description", "category"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const generateOutfit = async (
  originalItemBase64: string,
  analysis: ItemAnalysis,
  style: OutfitStyle
): Promise<{ imageUrl: string; description: string }> => {
  const model = "gemini-2.5-flash-image";
  const prompt = `Create a clean, professional "flat-lay" style fashion outfit photo for a ${style} occasion. 
  The core of the outfit is this item: ${analysis.description}. 
  The outfit should feature complementary pieces (shoes, bags, other clothing) that match the ${analysis.colorPalette.join(', ')} color palette. 
  The background should be a neutral, light, minimalist surface. No people, just the clothes laid out neatly.`;

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: originalItemBase64.split(',')[1] } },
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  let imageUrl = "";
  let description = `A curated ${style} look designed around your ${analysis.name}.`;

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
    } else if (part.text) {
      // Use model's text if provided as a description
      description = part.text;
    }
  }

  return { imageUrl, description };
};

export const editOutfitImage = async (
  base64Image: string,
  prompt: string
): Promise<string> => {
  const model = "gemini-2.5-flash-image";
  
  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: base64Image.split(',')[1] } },
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1"
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("Failed to generate edited image");
};
