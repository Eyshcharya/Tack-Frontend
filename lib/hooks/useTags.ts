// React Query hooks for tags

import { useQuery } from '@tanstack/react-query';
import { getTags, searchTags } from '@/lib/api/tags';

/**
 * Fetch all available tags
 */
export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: getTags,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

/**
 * Search tags with debouncing
 */
export function useTagSearch(query: string, enabled = true) {
  return useQuery({
    queryKey: ['tags', 'search', query],
    queryFn: () => searchTags(query),
    enabled: enabled && query.length > 0,
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}
