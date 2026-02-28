// React Query hooks for stitches

import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-hot-toast';
import {
  createStitch,
  deleteStitch,
  getFeed,
  getStitch,
  getPopularStitches,
  getAllPopularStitches,
  getRecentStitches,
  getMyDrafts,
  getStitchesByUsername,
  searchStitches,
  updateStitch,
  toggleStitchReaction,
} from '@/lib/api/stitches';
import type {
  CreateStitchPayload,
  FeedParams,
  PaginationParams,
  UserStitchesParams,
  UpdateStitchPayload,
  Stitch,
  ReactionType,
  StitchFeedResponse,
} from '@/lib/types/stitch';
import type { ApiErrorResponse } from '@/lib/types/api';

/**
 * Fetch paginated feed with infinite scroll support
 */
export function useFeed(params?: Omit<FeedParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['stitches', 'feed', params],
    queryFn: ({ pageParam = 1 }) => getFeed({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Fetch stitches filtered by tag IDs with infinite scroll support
 */
export function useExploreStitches(tagIds: string[]) {
  const tagIdsParam = tagIds.length > 0 ? tagIds.join(',') : undefined;

  return useInfiniteQuery({
    queryKey: ['stitches', 'explore', tagIds],
    queryFn: ({ pageParam = 1 }) =>
      getFeed({ page: pageParam, tagIds: tagIdsParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Fetch recent stitches (non-infinite, simple query)
 * Used for the Recent Posts sidebar
 */
export function useRecentStitches(limit = 10) {
  return useQuery({
    queryKey: ['stitches', 'recent', limit],
    queryFn: () => getRecentStitches({ limit }),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Fetch popular stitches (public, no auth required)
 */
export function usePopularStitches() {
  return useQuery({
    queryKey: ['stitches', 'popular'],
    queryFn: getPopularStitches,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

/**
 * Fetch all popular stitches with pagination (auth required)
 */
export function useAllPopularStitches(params?: Omit<PaginationParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['stitches', 'popular', 'all', params],
    queryFn: ({ pageParam = 1 }) =>
      getAllPopularStitches({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Fetch recent stitches with pagination (auth required)
 */
export function useRecentStitchesQuery(params?: Omit<PaginationParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['stitches', 'recent', 'all', params],
    queryFn: ({ pageParam = 1 }) =>
      getRecentStitches({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Fetch current user's draft stitches (auth required)
 */
export function useMyDrafts(params?: Omit<PaginationParams, 'page'>) {
  return useInfiniteQuery({
    queryKey: ['stitches', 'drafts', params],
    queryFn: ({ pageParam = 1 }) =>
      getMyDrafts({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Fetch stitches by username (public)
 */
export function useStitchesByUsername(
  username: string,
  params?: Omit<UserStitchesParams, 'page'>
) {
  return useInfiniteQuery({
    queryKey: ['stitches', 'username', username, params],
    queryFn: ({ pageParam = 1 }) =>
      getStitchesByUsername(username, { ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: !!username,
    staleTime: 1000 * 60 * 2,
  });
}

/**
 * Search stitches with debounced query (auth required)
 */
export function useSearchStitches(query: string, limit = 5) {
  return useQuery({
    queryKey: ['stitches', 'search', query, limit],
    queryFn: () => searchStitches({ query, limit }),
    enabled: query.trim().length >= 2,
    staleTime: 1000 * 60 * 1,
    placeholderData: (prev) => prev,
  });
}

/**
 * Fetch a single stitch by ID
 */
export function useStitch(id: string) {
  return useQuery({
    queryKey: ['stitches', id],
    queryFn: () => getStitch(id),
    enabled: !!id,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

/**
 * Create a new stitch
 */
export function useCreateStitch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateStitchPayload) => createStitch(payload),
    onSuccess: () => {
      // Invalidate feed and tags queries
      queryClient.invalidateQueries({ queryKey: ['stitches', 'feed'] });
      queryClient.invalidateQueries({ queryKey: ['stitches', 'drafts'] });
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Stitch created successfully!');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to create stitch';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

/**
 * Update an existing stitch
 */
export function useUpdateStitch(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateStitchPayload) => updateStitch(id, payload),
    onSuccess: () => {
      // Invalidate specific stitch, feed, drafts, and tags queries
      queryClient.invalidateQueries({ queryKey: ['stitches', id] });
      queryClient.invalidateQueries({ queryKey: ['stitches', 'feed'] });
      queryClient.invalidateQueries({ queryKey: ['stitches', 'drafts'] });
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Stitch updated successfully!');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to update stitch';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

/**
 * Delete a stitch
 */
export function useDeleteStitch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteStitch(id),
    onSuccess: () => {
      // Invalidate feed and tags queries
      queryClient.invalidateQueries({ queryKey: ['stitches', 'feed'] });
      queryClient.invalidateQueries({ queryKey: ['tags'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Stitch deleted successfully!');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to delete stitch';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

interface ReactionMutationContext {
  previousFeedData: ReturnType<typeof useQueryClient>['getQueriesData'] extends (
    ...args: infer A
  ) => infer R
    ? R
    : never;
  previousStitchData: Stitch | undefined;
}

/**
 * Toggle reaction on a stitch with optimistic updates
 */
export function useStitchReaction(stitchId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (type: ReactionType) => toggleStitchReaction(stitchId, type),
    onMutate: async (newReaction: ReactionType): Promise<ReactionMutationContext> => {
      // Cancel outgoing queries
      await queryClient.cancelQueries({ queryKey: ['stitches', 'feed'] });
      await queryClient.cancelQueries({ queryKey: ['stitches', stitchId] });

      // Snapshot previous state
      const previousFeedData = queryClient.getQueriesData<{
        pages: StitchFeedResponse[];
        pageParams: number[];
      }>({ queryKey: ['stitches', 'feed'] });
      const previousStitchData = queryClient.getQueryData<Stitch>(['stitches', stitchId]);

      // Helper to calculate new counts
      const calculateNewState = (stitch: Stitch) => {
        const currentReaction = stitch.userReaction;
        let upvoteCount = stitch.upvoteCount;
        let downvoteCount = stitch.downvoteCount;
        let userReaction: ReactionType | null = newReaction;

        if (currentReaction === newReaction) {
          // Toggle off - clicking same reaction
          userReaction = null;
          if (newReaction === 'UPVOTE') upvoteCount--;
          else downvoteCount--;
        } else if (currentReaction) {
          // Switch reaction
          if (currentReaction === 'UPVOTE') {
            upvoteCount--;
            downvoteCount++;
          } else {
            downvoteCount--;
            upvoteCount++;
          }
        } else {
          // Add new reaction
          if (newReaction === 'UPVOTE') upvoteCount++;
          else downvoteCount++;
        }

        return { upvoteCount, downvoteCount, userReaction };
      };

      // Optimistically update feed queries
      queryClient.setQueriesData<{
        pages: StitchFeedResponse[];
        pageParams: number[];
      }>({ queryKey: ['stitches', 'feed'] }, (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: page.data.map((stitch) => {
              if (stitch.id !== stitchId) return stitch;
              const newState = calculateNewState(stitch);
              return { ...stitch, ...newState };
            }),
          })),
        };
      });

      // Optimistically update single stitch query
      if (previousStitchData) {
        const newState = calculateNewState(previousStitchData);
        queryClient.setQueryData<Stitch>(['stitches', stitchId], {
          ...previousStitchData,
          ...newState,
        });
      }

      return { previousFeedData, previousStitchData };
    },
    onError: (
      error: AxiosError<ApiErrorResponse>,
      _variables,
      context: ReactionMutationContext | undefined
    ) => {
      // Rollback on error
      if (context?.previousFeedData) {
        context.previousFeedData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data);
        });
      }
      if (context?.previousStitchData) {
        queryClient.setQueryData(['stitches', stitchId], context.previousStitchData);
      }

      const message = error?.response?.data?.message || 'Failed to update reaction';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
    onSettled: () => {
      // Refetch to ensure sync with server
      queryClient.invalidateQueries({ queryKey: ['stitches', 'feed'] });
      queryClient.invalidateQueries({ queryKey: ['stitches', stitchId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}
