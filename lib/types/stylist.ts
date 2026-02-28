// === Request Types ===

export interface SendMessageRequest {
  message: string;
  chatId?: string;
  context?: {
    occasion?: string;
    preferences?: string;
  };
}

export interface QueryChatsParams {
  page?: number;
  limit?: number;
  sortOrder?: 'asc' | 'desc';
}

// === Response Types ===

export interface SendMessageResponse {
  message: string;
  chatId: string;
  response: string;
}

export interface ChatSummary {
  id: string;
  title: string | null;
  context: {
    occasion?: string;
    preferences?: string;
  } | null;
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatListResponse {
  data: ChatSummary[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatDetailResponse {
  id: string;
  title: string | null;
  messages: ChatMessage[];
  context: {
    occasion?: string;
    preferences?: string;
  } | null;
  createdAt: string;
  updatedAt: string;
}

export interface DeleteChatResponse {
  message: string;
}

export interface StylistMessageLimits {
  dailyLimit: number;
  usedToday: number;
  remainingToday: number;
  resetAt: string;
}

export interface StylistMessageLimitsResponse {
  data: StylistMessageLimits;
}
