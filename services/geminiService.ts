
import { GoogleGenAI, Type, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

async function urlToGenerativePart(url: string, mimeType: string) {
    const response = await fetch(url);
    const blob = await response.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const base64 = btoa(new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), ''));
    return {
        inlineData: {
            data: base64,
            mimeType,
        },
    };
}

function base64ToGenerativePart(base64Data: string) {
    const [header, data] = base64Data.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
    return {
        inlineData: {
            data,
            mimeType
        }
    }
}

export const generateCaptions = async (imageSrc: string): Promise<string[]> => {
    const imagePart = imageSrc.startsWith('data:') 
        ? base64ToGenerativePart(imageSrc)
        : await urlToGenerativePart(imageSrc, 'image/jpeg');

    const textPart = {
        text: `You are a witty meme expert. Analyze this image and generate 5 short, hilarious, and contextually relevant captions suitable for a viral meme. Your response must be a valid JSON array of strings. Example: ["caption 1", "caption 2", "caption 3", "caption 4", "caption 5"]`,
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.STRING
                }
            }
        }
    });
    
    try {
        const jsonText = response.text.trim();
        const captions = JSON.parse(jsonText);
        if (Array.isArray(captions) && captions.every(c => typeof c === 'string')) {
            return captions;
        }
        throw new Error('Invalid response format');
    } catch (e) {
        console.error("Failed to parse Gemini response:", response.text);
        throw new Error("AI returned an unexpected response format.");
    }
};


export const editImage = async (imageSrc: string, prompt: string): Promise<string> => {
    const imagePart = imageSrc.startsWith('data:') 
        ? base64ToGenerativePart(imageSrc)
        : await urlToGenerativePart(imageSrc, 'image/jpeg');
    
    const textPart = {
        text: prompt,
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [imagePart, textPart] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });

    const firstPart = response.candidates?.[0]?.content?.parts?.[0];
    if (firstPart && 'inlineData' in firstPart && firstPart.inlineData) {
        return firstPart.inlineData.data;
    }

    throw new Error('No image data returned from API');
};
