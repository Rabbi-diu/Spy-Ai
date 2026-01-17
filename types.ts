
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  groundingLinks?: GroundingLink[];
  generatedImages?: string[];
  isThinking?: boolean;
  isPinned?: boolean;
  attachments?: Attachment[];
}

export interface Attachment {
  name: string;
  type: string;
  data: string; // base64 for images, raw text for text files
}

export interface GroundingLink {
  title: string;
  uri: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}

export enum ModelType {
  SEARCH = 'gemini-3-flash-preview',
  PRO = 'gemini-3-pro-preview',
  IMAGE = 'gemini-2.5-flash-image'
}
