// React Query hooks for comments

import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { toast } from 'react-hot-toast';
import {
  getComments,
  createComment,
  updateComment,
  deleteComment,
  toggleCommentReaction,
} from '@/lib/api/comments';
import type {
  Comment,
  CommentsResponse,
  CreateCommentPayload,
  UpdateCommentPayload,
} from '@/lib/types/comment';
import type { Stitch, StitchFeedResponse } from '@/lib/types/stitch';
import type { ApiErrorResponse } from '@/lib/types/api';

/**
 * Fetch paginated comments for a stitch with infinite scroll
 */
export function useComments(stitchId: string) {
  return useInfiniteQuery({
    queryKey: ['comments', stitchId],
    queryFn: ({ pageParam = 1 }) => getComments(stitchId, pageParam),
    getNextPageParam: (lastPage) => {
      return lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined;
    },
    initialPageParam: 1,
    enabled: !!stitchId,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
}

/**
 * Create a new comment
 */
export function useCreateComment(stitchId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateCommentPayload) => createComment(stitchId, payload),
    onSuccess: () => {
      // Invalidate comments query
      queryClient.invalidateQueries({ queryKey: ['comments', stitchId] });

      // Update comment count in feed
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
              return { ...stitch, commentCount: stitch.commentCount + 1 };
            }),
          })),
        };
      });

      // Update single stitch query
      queryClient.setQueryData<Stitch>(['stitches', stitchId], (old) => {
        if (!old) return old;
        return { ...old, commentCount: old.commentCount + 1 };
      });

      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to post comment';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

/**
 * Update an existing comment
 */
export function useUpdateComment(stitchId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ commentId, payload }: { commentId: string; payload: UpdateCommentPayload }) =>
      updateComment(stitchId, commentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', stitchId] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to update comment';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

/**
 * Delete a comment
 */
export function useDeleteComment(stitchId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => deleteComment(stitchId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', stitchId] });

      // Update comment count in feed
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
              return { ...stitch, commentCount: Math.max(0, stitch.commentCount - 1) };
            }),
          })),
        };
      });

      // Update single stitch query
      queryClient.setQueryData<Stitch>(['stitches', stitchId], (old) => {
        if (!old) return old;
        return { ...old, commentCount: Math.max(0, old.commentCount - 1) };
      });

      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('Comment deleted');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      const message = error?.response?.data?.message || 'Failed to delete comment';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
  });
}

// Helper to recursively update comment in tree
function updateCommentInTree(
  comments: Comment[],
  commentId: string,
  updater: (comment: Comment) => Comment
): Comment[] {
  return comments.map((comment) => {
    if (comment.id === commentId) {
      return updater(comment);
    }
    if (comment.replies && comment.replies.length > 0) {
      return {
        ...comment,
        replies: updateCommentInTree(comment.replies, commentId, updater),
      };
    }
    return comment;
  });
}

/**
 * Toggle upvote on a comment with optimistic update
 */
export function useCommentReaction(stitchId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => toggleCommentReaction(commentId),
    onMutate: async (commentId: string) => {
      await queryClient.cancelQueries({ queryKey: ['comments', stitchId] });

      const previousData = queryClient.getQueryData<{
        pages: CommentsResponse[];
        pageParams: number[];
      }>(['comments', stitchId]);

      // Optimistically update
      queryClient.setQueryData<{
        pages: CommentsResponse[];
        pageParams: number[];
      }>(['comments', stitchId], (old) => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            data: updateCommentInTree(page.data, commentId, (comment) => {
              const isCurrentlyUpvoted = comment.userReaction === 'UPVOTE';
              return {
                ...comment,
                userReaction: isCurrentlyUpvoted ? null : 'UPVOTE',
                upvoteCount: isCurrentlyUpvoted
                  ? comment.upvoteCount - 1
                  : comment.upvoteCount + 1,
              };
            }),
          })),
        };
      });

      return { previousData };
    },
    onError: (
      error: AxiosError<ApiErrorResponse>,
      _commentId,
      context: { previousData: ReturnType<typeof queryClient.getQueryData> } | undefined
    ) => {
      if (context?.previousData) {
        queryClient.setQueryData(['comments', stitchId], context.previousData);
      }
      const message = error?.response?.data?.message || 'Failed to update reaction';
      const errorMessage = Array.isArray(message) ? message.join(', ') : message;
      toast.error(errorMessage);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', stitchId] });
    },
  });
}
