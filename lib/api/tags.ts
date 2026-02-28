// Tags API integration

import { apiClient } from './client';
import type { StitchTag } from '@/lib/types/stitch';

/**
 * Fetch all tags
 * GET /tags
 */
export async function getTags(): Promise<StitchTag[]> {
  const { data } = await apiClient.get<StitchTag[]>('/tags');
  return data;
}

/**
 * Search tags by query
 * GET /tags/search
 */
export async function searchTags(query: string): Promise<StitchTag[]> {
  const { data } = await apiClient.get<StitchTag[]>('/tags/search', {
    params: { q: query },
  });
  return data;
}
