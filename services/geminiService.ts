import { GoogleGenAI, Modality } from "@google/genai";
import type { AspectRatio, VideoAspectRatio } from '../types';

const getApiKey = (): string => {
    const key = process.env.API_KEY;
    if (!key) {
        throw new Error("API_KEY environment variable not set.");
    }
    return key;
};

// We create a new instance for Veo calls inside the function to ensure the latest key is used.
// For other services, we can initialize it once.
const ai = new GoogleGenAI({ apiKey: getApiKey() });

export const generateImageWithImagen = async (prompt: string, aspectRatio: AspectRatio) => {
  const response = await ai.models.generateImages({
    model: 'imagen-4.0-generate-001',
    prompt: `Uma imagem criativa para um infoproduto digital. Foco em: ${prompt}`,
    config: {
      numberOfImages: 1,
      outputMimeType: 'image/jpeg',
      aspectRatio: aspectRatio,
    },
  });
  
  const base64ImageBytes = response.generatedImages[0].image.imageBytes;
  return `data:image/jpeg;base64,${base64ImageBytes}`;
};

export const editImageWithFlash = async (prompt: string, imageBase64: string, mimeType: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          inlineData: {
            data: imageBase64,
            mimeType: mimeType,
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      responseModalities: [Modality.IMAGE],
    },
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      const base64ImageBytes = part.inlineData.data;
      return `data:image/png;base64,${base64ImageBytes}`;
    }
  }
  throw new Error("Nenhuma imagem foi gerada na resposta.");
};

export const analyzeImageWithFlash = async (prompt: string, imageBase64: string, mimeType: string) => {
    const fullPrompt = `Analise esta imagem no contexto de marketing para um infoproduto. ${prompt}`;
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: fullPrompt },
                {
                    inlineData: {
                        mimeType: mimeType,
                        data: imageBase64,
                    },
                },
            ],
        },
    });
    return response.text;
};


export const generateVideoWithVeo = async (prompt: string, aspectRatio: VideoAspectRatio, image?: { base64: string; mimeType: string }) => {
  // Create a new instance right before the call to ensure it uses the latest key from the dialog
  const veoAI = new GoogleGenAI({ apiKey: getApiKey() });
  
  let operation = await veoAI.models.generateVideos({
    model: 'veo-3.1-fast-generate-preview',
    prompt: `Um vídeo curto e impactante para um infoproduto sobre: ${prompt}`,
    ...(image && {
      image: {
        imageBytes: image.base64,
        mimeType: image.mimeType,
      },
    }),
    config: {
      numberOfVideos: 1,
      resolution: '720p',
      aspectRatio: aspectRatio,
    },
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await veoAI.operations.getVideosOperation({ operation: operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) {
    throw new Error("Falha ao gerar o vídeo.");
  }

  const videoResponse = await fetch(`${downloadLink}&key=${getApiKey()}`);
  const videoBlob = await videoResponse.blob();
  return URL.createObjectURL(videoBlob);
};