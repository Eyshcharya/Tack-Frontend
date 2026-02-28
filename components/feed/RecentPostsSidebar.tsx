'use client';

import * as React from 'react';
import { useRecentStitches } from '@/lib/hooks/useStitches';
import { RecentPostCard } from './RecentPostCard';
import { Skeleton } from '@/components/ui/skeleton';

interface RecentPostsSidebarProps {
  excludeIds?: string[];
}

function RecentPostsSkeleton() {
  return (
    <div className='space-y-2'>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className='flex gap-3 rounded-lg p-3'>
          <Skeleton className='size-12 shrink-0 rounded-md' />
          <div className='min-w-0 flex-1'>
            <Skeleton className='mb-1.5 h-4 w-3/4' />
            <Skeleton className='mb-1 h-3 w-full' />
            <Skeleton className='h-3 w-1/2' />
          </div>
        </div>
      ))}
    </div>
  );
}

export function RecentPostsSidebar({ excludeIds = [] }: RecentPostsSidebarProps) {
  const { data, isLoading } = useRecentStitches(10);

  const filteredPosts = React.useMemo(() => {
    if (!data?.data) return [];
    const excludeSet = new Set(excludeIds);
    return data.data.filter((stitch) => !excludeSet.has(stitch.id)).slice(0, 6);
  }, [data, excludeIds]);

  return (
    <aside className='space-y-4'>
      <h2 className='text-lg font-semibold'>Recent Posts</h2>

      {isLoading && <RecentPostsSkeleton />}

      {!isLoading && filteredPosts.length === 0 && (
        <p className='text-sm text-muted-foreground'>No recent posts available</p>
      )}

      {!isLoading && filteredPosts.length > 0 && (
        <div className='space-y-1'>
          {filteredPosts.map((post) => (
            <RecentPostCard key={post.id} stitch={post} />
          ))}
        </div>
      )}
    </aside>
  );
}
