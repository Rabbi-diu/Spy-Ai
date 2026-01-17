
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { ModelType, GroundingLink, Attachment, Message } from "../types";

export const getGeminiResponse = async (
  prompt: string,
  history: Message[],
  onChunk: (text: string) => void,
  options: { 
    useGrounding?: boolean; 
    useImageGen?: boolean;
    location?: { latitude: number; longitude: number };
    attachments?: Attachment[];
    modelMode?: 'speed' | 'reasoning';
    customInstructions?: string;
    referenceImage?: Attachment;
    imageConfig?: {
      aspectRatio?: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
      imageSize?: "1K" | "2K" | "4K";
      isPro?: boolean;
    }
  } = {}
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Decide model based on prompt or options.
  const isImageRequest = options.useImageGen || prompt.toLowerCase().match(/^(generate|create|make|draw|show me|paint) (an image|a picture|a photo|a drawing)/);

  if (isImageRequest) {
    const modelName = options.imageConfig?.isPro ? 'gemini-3-pro-image-preview' : ModelType.IMAGE;
    
    const config: any = {
      imageConfig: {
        aspectRatio: options.imageConfig?.aspectRatio || "1:1",
      },
      systemInstruction: options.customInstructions || "You are a professional image generator and editor. When provided with a reference image, modify it according to the user prompt while maintaining structural consistency."
    };

    if (options.imageConfig?.isPro) {
      config.imageConfig.imageSize = options.imageConfig.imageSize || "1K";
      if (options.useGrounding) {
        config.tools = [{ googleSearch: {} }];
      }
    }

    const parts: any[] = [{ text: prompt }];
    
    // Add reference image if provided for image-to-image/editing
    if (options.referenceImage) {
      parts.push({
        inlineData: {
          mimeType: options.referenceImage.type,
          data: options.referenceImage.data.split(',')[1] || options.referenceImage.data
        }
      });
    }
    
    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config
    });

    let imageUrls: string[] = [];
    let text = "";

    const candidates = (response as any).candidates;
    if (candidates && candidates[0]?.content?.parts) {
      for (const part of candidates[0].content.parts) {
        if (part.inlineData) {
          imageUrls.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
        } else if (part.text) {
          text += part.text;
        }
      }
    }
    
    return { text: text || "Generated image for you:", images: imageUrls };
  }

  // Model switching based on intelligence mode
  let modelName: string = options.modelMode === 'reasoning' ? ModelType.PRO : ModelType.SEARCH;
  
  const tools: any[] = options.useGrounding ? [{ googleSearch: {} }] : [];
  let toolConfig: any = undefined;

  if (options.location) {
    modelName = 'gemini-2.5-flash'; 
    tools.push({ googleMaps: {} });
    toolConfig = {
      retrievalConfig: {
        latLng: {
          latitude: options.location.latitude,
          longitude: options.location.longitude
        }
      }
    };
  }

  const config: any = {
    tools,
    toolConfig,
    temperature: options.modelMode === 'reasoning' ? 0.7 : 0.4,
    systemInstruction: options.customInstructions || "You are AI Spy, a high-performance AI assistant. Be helpful, concise, and smart.",
    thinkingConfig: { 
      thinkingBudget: options.modelMode === 'reasoning' ? 16000 : 0 
    }
  };

  // BUILD CONVERSATION HISTORY
  const contents: any[] = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  const currentMessageParts: any[] = [{ text: prompt }];
  
  const textDocs = options.attachments?.filter(a => a.type.startsWith('text/') || a.type === 'application/pdf' || a.type.includes('plain'));
  if (textDocs && textDocs.length > 0) {
    let docContext = "\n\n[Context from uploaded files]:\n";
    textDocs.forEach(doc => {
      docContext += `Filename: ${doc.name}\nContent: ${doc.data}\n\n`;
    });
    currentMessageParts[0].text += docContext;
  }

  const images = options.attachments?.filter(a => a.type.startsWith('image/'));
  if (images) {
    images.forEach(img => {
      currentMessageParts.push({
        inlineData: {
          mimeType: img.type,
          data: img.data.split(',')[1] || img.data
        }
      });
    });
  }

  contents.push({
    role: 'user',
    parts: currentMessageParts
  });

  const responseStream = await ai.models.generateContentStream({
    model: modelName,
    contents,
    config
  });

  let fullText = "";
  let groundingLinks: GroundingLink[] = [];

  for await (const chunk of responseStream) {
    const textChunk = chunk.text || "";
    if (textChunk) {
      fullText += textChunk;
      onChunk(fullText);
    }

    const metadata = chunk.candidates?.[0]?.groundingMetadata;
    if (metadata?.groundingChunks) {
      metadata.groundingChunks.forEach((c: any) => {
        if (c.web) {
          groundingLinks.push({ title: c.web.title, uri: c.web.uri });
        } else if (c.maps) {
          groundingLinks.push({ title: c.maps.title, uri: c.maps.uri });
        }
      });
    }
  }

  const uniqueLinks = Array.from(new Map(groundingLinks.map(link => [link.uri, link])).values());
  return { text: fullText, groundingLinks: uniqueLinks };
};
