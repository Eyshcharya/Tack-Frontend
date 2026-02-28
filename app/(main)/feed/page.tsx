'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { StitchCard } from '@/components/feed/StitchCard';
import { SkeletonStitch } from '@/components/feed/SkeletonStitch';
import { EmptyFeedState } from '@/components/feed/EmptyFeedState';
import { CommentModal } from '@/components/feed/CommentModal';
import { StitchEditModal } from '@/components/feed/StitchEditModal';
import { RecentPostsSidebar } from '@/components/feed/RecentPostsSidebar';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useFeed, useDeleteStitch } from '@/lib/hooks/useStitches';
import { useInfiniteScroll } from '@/lib/hooks/useInfiniteScroll';
import { Button } from '@/components/ui/button';
import type { Stitch } from '@/lib/types/stitch';

export default function FeedPage() {
  const [selectedStitch, setSelectedStitch] = React.useState<{ id: string; authorId: string } | null>(null);
  const [editingStitch, setEditingStitch] = React.useState<Stitch | null>(null);
  const [deletingStitchId, setDeletingStitchId] = React.useState<string | null>(null);

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, error } = useFeed();
  const { mutateAsync: deleteStitch, isPending: isDeleting } = useDeleteStitch();

  const sentinelRef = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore: hasNextPage || false,
    isLoading: isFetchingNextPage,
  });

  const handleCommentClick = (stitchId: string, stitchAuthorId: string) => {
    setSelectedStitch({ id: stitchId, authorId: stitchAuthorId });
  };

  const closeCommentModal = () => {
    setSelectedStitch(null);
  };

  const handleEdit = (stitch: Stitch) => {
    setEditingStitch(stitch);
  };

  const handleDelete = (id: string) => {
    setDeletingStitchId(id);
  };

  const confirmDelete = async () => {
    if (deletingStitchId) {
      try {
        await deleteStitch(deletingStitchId);
        setDeletingStitchId(null);
      } catch (error) {
        // Error handled by mutation
        console.error('Failed to delete stitch:', error);
      }
    }
  };

  // Get all stitches from all pages
  const allStitches = React.useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  // Get IDs of posts in main feed to exclude from sidebar
  const mainFeedIds = React.useMemo(() => allStitches.slice(0, 1).map((s) => s.id), [allStitches]);

  return (
    <div className='px-4 py-6'>
      <div className='mx-auto max-w-6xl'>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]'>
          {/* Main Feed Column */}
          <div className='max-w-2xl space-y-6'>
            {/* Loading state */}
            {isLoading && <SkeletonStitch />}

            {/* Error state */}
            {error && !isLoading && (
              <div className='flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center'>
                <div className='mb-4 flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
                  <span className='text-3xl'>⚠️</span>
                </div>
                <h3 className='mb-2 text-xl font-semibold'>Failed to load feed</h3>
                <p className='mb-6 max-w-sm text-sm text-muted-foreground'>
                  {error instanceof Error ? error.message : 'An error occurred while loading the feed'}
                </p>
                <Button onClick={() => window.location.reload()} variant='outline'>
                  Try Again
                </Button>
              </div>
            )}

            {/* Empty state - No Content */}
            {!isLoading && !error && allStitches.length === 0 && <EmptyFeedState />}

            {/* Feed List */}
            {!isLoading && !error && allStitches.length > 0 && (
              <div className='space-y-6'>
                {allStitches.map((stitch) => (
                  <StitchCard
                    key={stitch.id}
                    stitch={stitch}
                    onCommentClick={handleCommentClick}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}

                {/* Infinite Scroll Sentinel */}
                {hasNextPage && (
                  <div ref={sentinelRef} className='flex justify-center py-6'>
                    {isFetchingNextPage && (
                      <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                        <Loader2 className='size-4 animate-spin' />
                        Loading more stitches...
                      </div>
                    )}
                  </div>
                )}

                {/* End of feed message */}
                {!hasNextPage && (
                  <div className='py-6 text-center text-sm text-muted-foreground'>You&apos;ve reached the end of the feed</div>
                )}
              </div>
            )}
          </div>

          {/* Recent Posts Sidebar - hidden on mobile */}
          <aside className='hidden lg:block'>
            <div className='sticky top-20'>
              <RecentPostsSidebar excludeIds={mainFeedIds} />
            </div>
          </aside>
        </div>
      </div>

      {/* Comment Modal */}
      <CommentModal isOpen={!!selectedStitch} onClose={closeCommentModal} stitchId={selectedStitch?.id || ''} stitchAuthorId={selectedStitch?.authorId} />

      {/* Edit Modal */}
      {editingStitch && <StitchEditModal stitch={editingStitch} isOpen={!!editingStitch} onClose={() => setEditingStitch(null)} />}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletingStitchId}
        onClose={() => setDeletingStitchId(null)}
        onConfirm={confirmDelete}
        title='Delete Stitch'
        description='Are you sure you want to delete this stitch? This action cannot be undone.'
        confirmText='Delete'
        variant='destructive'
        isLoading={isDeleting}
      />
    </div>
  );
}
