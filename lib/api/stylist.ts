import { apiClient } from './client';
import type {
  SendMessageRequest,
  SendMessageResponse,
  QueryChatsParams,
  ChatListResponse,
  ChatDetailResponse,
  DeleteChatResponse,
  StylistMessageLimits,
  StylistMessageLimitsResponse,
} from '@/lib/types/stylist';

/**
 * Send a message to the AI stylist
 * POST /stylist/chat
 */
export async function sendMessage(
  dto: SendMessageRequest,
): Promise<SendMessageResponse> {
  const { data } = await apiClient.post<SendMessageResponse>(
    '/stylist/chat',
    dto,
  );
  return data;
}

/**
 * List chat sessions
 * GET /stylist/chats
 */
export async function listChats(
  params?: QueryChatsParams,
): Promise<ChatListResponse> {
  const { data } = await apiClient.get<ChatListResponse>(
    '/stylist/chats',
    { params },
  );
  return data;
}

/**
 * Get full chat history
 * GET /stylist/chats/:id
 */
export async function getChatHistory(
  chatId: string,
): Promise<ChatDetailResponse> {
  const { data } = await apiClient.get<ChatDetailResponse>(
    `/stylist/chats/${chatId}`,
  );
  return data;
}

/**
 * Delete a chat session
 * DELETE /stylist/chats/:id
 */
export async function deleteChat(
  chatId: string,
): Promise<DeleteChatResponse> {
  const { data } = await apiClient.delete<DeleteChatResponse>(
    `/stylist/chats/${chatId}`,
  );
  return data;
}

/**
 * Get daily stylist message limits
 * GET /stylist/limits
 */
export async function getStylistMessageLimits(): Promise<StylistMessageLimits> {
  const { data } = await apiClient.get<StylistMessageLimitsResponse>(
    '/stylist/limits',
  );
  return data.data;
}
