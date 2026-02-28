import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-hot-toast';
import { getNotifications, markNotificationsRead, markAllNotificationsRead } from '@/lib/api/notifications';
import type { NotificationQueryDto, PaginatedNotifications } from '@/lib/types/notification';
import type { ApiErrorResponse } from '@/lib/types/api';

/**
 * Fetch paginated notifications with infinite scroll
 */
export function useNotifications(params?: Omit<NotificationQueryDto, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['notifications', params],
    queryFn: ({ pageParam = 1 }) => getNotifications({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Fetch unread notification count
 * Uses a lightweight query (limit=1) just to get the total
 */
export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: async () => {
      const res = await getNotifications({ isRead: false, limit: 1 });
      return res.total;
    },
    staleTime: 1000 * 30,
    refetchInterval: 1000 * 60 * 10, // Refetch every 10 minutes to keep count updated
  });
}

/**
 * Mark specific notifications as read
 */
export function useMarkNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (notificationIds: string[]) => markNotificationsRead({ notificationIds }),
    onMutate: async (notificationIds) => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] });

      // Optimistically update notification lists
      queryClient.setQueriesData<{
        pages: PaginatedNotifications[];
        pageParams: number[];
      }>({ queryKey: ['notifications'] }, (old) => {
        if (!old?.pages) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data.map((n) => (notificationIds.includes(n.id) ? { ...n, isRead: true } : n)),
          })),
        };
      });

      // Optimistically decrement unread count
      const prevCount = queryClient.getQueryData<number>(['notifications', 'unread-count']);
      if (prevCount !== undefined) {
        queryClient.setQueryData(['notifications', 'unread-count'], Math.max(0, prevCount - notificationIds.length));
      }

      return { prevCount };
    },
    onError: (_error: AxiosError<ApiErrorResponse>, _vars, context) => {
      if (context?.prevCount !== undefined) {
        queryClient.setQueryData(['notifications', 'unread-count'], context.prevCount);
      }
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

/**
 * Mark all notifications as read
 */
export function useMarkAllNotificationsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markAllNotificationsRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['notifications'] });

      // Optimistically mark all as read
      queryClient.setQueriesData<{
        pages: PaginatedNotifications[];
        pageParams: number[];
      }>({ queryKey: ['notifications'] }, (old) => {
        if (!old?.pages) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data.map((n) => ({ ...n, isRead: true })),
          })),
        };
      });

      const prevCount = queryClient.getQueryData<number>(['notifications', 'unread-count']);
      queryClient.setQueryData(['notifications', 'unread-count'], 0);

      return { prevCount };
    },
    onSuccess: () => {
      toast.success('All notifications marked as read');
    },
    onError: (_error: AxiosError<ApiErrorResponse>, _vars, context) => {
      if (context?.prevCount !== undefined) {
        queryClient.setQueryData(['notifications', 'unread-count'], context.prevCount);
      }
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.error('Failed to mark notifications as read');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
