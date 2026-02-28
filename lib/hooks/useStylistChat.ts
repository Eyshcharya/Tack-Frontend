import {
  useMutation,
  useQuery,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  sendMessage,
  listChats,
  getChatHistory,
  deleteChat,
  getStylistMessageLimits,
} from '@/lib/api/stylist';
import type { SendMessageRequest, QueryChatsParams } from '@/lib/types/stylist';

/**
 * Mutation to send a message to the AI stylist
 */
export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: SendMessageRequest) => sendMessage(dto),
    onSuccess: (_data, variables) => {
      // Refresh chat list (new chat may have been created)
      queryClient.invalidateQueries({ queryKey: ['stylist-chats'] });
      queryClient.invalidateQueries({ queryKey: ['stylist-limits'] });
      // Refresh specific chat history if continuing existing chat
      if (variables.chatId) {
        queryClient.invalidateQueries({
          queryKey: ['stylist-chat', variables.chatId],
        });
      }
    },
  });
}

/**
 * Infinite query for paginated chat list
 */
export function useChatList(params?: Omit<QueryChatsParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['stylist-chats', params],
    queryFn: ({ pageParam = 1 }) =>
      listChats({ ...params, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Query for full chat history
 */
export function useChatHistory(chatId: string | null) {
  return useQuery({
    queryKey: ['stylist-chat', chatId],
    queryFn: () => getChatHistory(chatId!),
    enabled: !!chatId,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Mutation to delete a chat session
 */
export function useDeleteChat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (chatId: string) => deleteChat(chatId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stylist-chats'] });
    },
  });
}

export function useStylistMessageLimits() {
  return useQuery({
    queryKey: ['stylist-limits'],
    queryFn: () => getStylistMessageLimits(),
    staleTime: 1000 * 60,
  });
}
