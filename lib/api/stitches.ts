// Stitches API integration

import { apiClient } from './client';
import type {
  Stitch,
  StitchFeedResponse,
  CreateStitchPayload,
  UpdateStitchPayload,
  FeedParams,
  PaginationParams,
  UserStitchesParams,
  SearchParams,
  ReactionType,
  StitchReactionResponse,
} from '@/lib/types/stitch';

/**
 * Create a new stitch
 * POST /stitches
 * Sends payload as FormData with images as blob array
 */
export async function createStitch(payload: CreateStitchPayload): Promise<Stitch> {
  const formData = new FormData();

  formData.append('title', payload.title);
  formData.append('content', payload.content);
  formData.append('isDraft', payload.isDraft ? 'true' : 'false');

  if (payload.tagIds && payload.tagIds.length > 0) {
    payload.tagIds.forEach((tagId) => {
      formData.append('tagIds[]', tagId);
    });
  }

  if (payload.images && payload.images.length > 0) {
    payload.images.forEach((image) => {
      formData.append('images', image);
    });
  }

  const { data } = await apiClient.post<Stitch>('/stitches', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data;
}

/**
 * Get paginated feed of stitches
 * GET /stitches
 */
export async function getFeed(params?: FeedParams): Promise<StitchFeedResponse> {
  const { data } = await apiClient.get<StitchFeedResponse>('/stitches', { params });
  return data;
}

/**
 * Get a single stitch by ID
 * GET /stitches/:id
 */
export async function getStitch(id: string): Promise<Stitch> {
  const { data } = await apiClient.get<{ stitch: Stitch }>(`/stitches/${id}`);
  return data.stitch;
}

/**
 * Update a stitch
 * PATCH /stitches/:id
 * Sends payload as FormData with images as blob array
 */
export async function updateStitch(id: string, payload: UpdateStitchPayload): Promise<Stitch> {
  const formData = new FormData();

  if (payload.title !== undefined) {
    formData.append('title', payload.title);
  }

  if (payload.content !== undefined) {
    formData.append('content', payload.content);
  }

  if (payload.isDraft !== undefined) {
    formData.append('isDraft', String(payload.isDraft));
  }

  if (payload.tagIds && payload.tagIds.length > 0) {
    payload.tagIds.forEach((tagId) => {
      formData.append('tagIds[]', tagId);
    });
  }

  if (payload.imageUrls && payload.imageUrls.length > 0) {
    payload.imageUrls.forEach((url) => {
      formData.append('imageUrls[]', url);
    });
  }

  if (payload.images && payload.images.length > 0) {
    payload.images.forEach((image) => {
      formData.append('images', image);
    });
  }

  const { data } = await apiClient.patch<Stitch>(`/stitches/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data;
}

/**
 * Delete a stitch
 * DELETE /stitches/:id
 */
export async function deleteStitch(id: string): Promise<void> {
  await apiClient.delete(`/stitches/${id}`);
}

/**
 * Toggle reaction on a stitch (upvote or downvote)
 * POST /stitches/:id/reactions
 */
export async function toggleStitchReaction(
  id: string,
  type: ReactionType
): Promise<StitchReactionResponse> {
  const { data } = await apiClient.post<StitchReactionResponse>(
    `/stitches/${id}/reactions`,
    { type }
  );
  return data;
}

/**
 * Get popular stitches (public, no auth required)
 * GET /stitches/popular
 */
export async function getPopularStitches(): Promise<Stitch[]> {
  const { data } = await apiClient.get<{ stitches: Stitch[] }>('/stitches/popular');
  return data.stitches;
}

/**
 * Get all popular stitches with pagination (auth required)
 * GET /stitches/popular/all
 */
export async function getAllPopularStitches(
  params?: PaginationParams
): Promise<StitchFeedResponse> {
  const { data } = await apiClient.get<StitchFeedResponse>('/stitches/popular/all', {
    params,
  });
  return data;
}

/**
 * Get recent stitches with pagination (auth required)
 * GET /stitches/recent
 */
export async function getRecentStitches(
  params?: PaginationParams
): Promise<StitchFeedResponse> {
  const { data } = await apiClient.get<StitchFeedResponse>('/stitches/recent', {
    params,
  });
  return data;
}

/**
 * Get current user's draft stitches (auth required)
 * GET /stitches/drafts
 */
export async function getMyDrafts(
  params?: PaginationParams
): Promise<StitchFeedResponse> {
  const { data } = await apiClient.get<StitchFeedResponse>('/stitches/drafts', {
    params,
  });
  return data;
}

/**
 * Search stitches with advanced filters (auth required)
 * GET /stitches/search
 */
export async function searchStitches(
  params: SearchParams
): Promise<StitchFeedResponse> {
  const { data } = await apiClient.get<StitchFeedResponse>('/stitches/search', {
    params,
  });
  return data;
}

/**
 * Remove reaction from a stitch
 * DELETE /stitches/:id/reactions
 */
export async function removeStitchReaction(id: string): Promise<StitchReactionResponse> {
  const { data } = await apiClient.delete<StitchReactionResponse>(
    `/stitches/${id}/reactions`
  );
  return data;
}

/**
 * Get stitches by username (public)
 * GET /users/:username/stitches
 */
export async function getStitchesByUsername(
  username: string,
  params?: UserStitchesParams
): Promise<StitchFeedResponse> {
  const { data } = await apiClient.get<StitchFeedResponse>(`/users/${username}/stitches`, {
    params,
  });
  return data;
}
