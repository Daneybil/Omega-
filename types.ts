export interface Attachment {
  name: string;
  type: string;
  url: string;
  file: File;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  attachments?: Attachment[];
  timestamp: Date;
  isError?: boolean;
}

export interface ChatHistoryItem {
  id: string;
  title: string;
  messages: Message[];
  date: string;
  lastMessage: string;
}

export interface GenericPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}