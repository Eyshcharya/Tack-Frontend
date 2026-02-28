// Comments API integration

import { apiClient } from './client';
import type {
  Comment,
  CommentsResponse,
  CreateCommentPayload,
  UpdateCommentPayload,
  CommentReactionResponse,
} from '@/lib/types/comment';

/**
 * Get paginated comments for a stitch
 * GET /stitches/:stitchId/comments
 */
export async function getComments(
  stitchId: string,
  page: number = 1,
  limit: number = 10
): Promise<CommentsResponse> {
  const { data } = await apiClient.get<CommentsResponse>(
    `/stitches/${stitchId}/comments`,
    { params: { page, limit } }
  );
  return data;
}

/**
 * Create a new comment on a stitch
 * POST /stitches/:stitchId/comments
 */
export async function createComment(
  stitchId: string,
  payload: CreateCommentPayload
): Promise<Comment> {
  const { data } = await apiClient.post<Comment>(
    `/stitches/${stitchId}/comments`,
    payload
  );
  return data;
}

/**
 * Update an existing comment
 * PATCH /stitches/:stitchId/comments/:id
 */
export async function updateComment(
  stitchId: string,
  commentId: string,
  payload: UpdateCommentPayload
): Promise<Comment> {
  const { data } = await apiClient.patch<Comment>(
    `/stitches/${stitchId}/comments/${commentId}`,
    payload
  );
  return data;
}

/**
 * Delete a comment
 * DELETE /stitches/:stitchId/comments/:id
 */
export async function deleteComment(
  stitchId: string,
  commentId: string
): Promise<void> {
  await apiClient.delete(`/stitches/${stitchId}/comments/${commentId}`);
}

/**
 * Toggle upvote reaction on a comment
 * POST /comments/:id/reactions
 */
export async function toggleCommentReaction(
  commentId: string
): Promise<CommentReactionResponse> {
  const { data } = await apiClient.post<CommentReactionResponse>(
    `/comments/${commentId}/reactions`,
    { type: 'UPVOTE' }
  );
  return data;
}
