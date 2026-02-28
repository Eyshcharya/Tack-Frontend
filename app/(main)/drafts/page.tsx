'use client';

import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { StitchCard } from '@/components/feed/StitchCard';
import { SkeletonStitch } from '@/components/feed/SkeletonStitch';
import { CommentModal } from '@/components/feed/CommentModal';
import { StitchEditModal } from '@/components/feed/StitchEditModal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useMyDrafts, useDeleteStitch } from '@/lib/hooks/useStitches';
import { updateStitch } from '@/lib/api/stitches';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { useInfiniteScroll } from '@/lib/hooks/useInfiniteScroll';
import { Button } from '@/components/ui/button';
import type { Stitch } from '@/lib/types/stitch';

export default function DraftsPage() {
  const [selectedStitch, setSelectedStitch] = React.useState<{ id: string; authorId: string } | null>(null);
  const [editingStitch, setEditingStitch] = React.useState<Stitch | null>(null);
  const [deletingStitchId, setDeletingStitchId] = React.useState<string | null>(null);
  const [publishingStitch, setPublishingStitch] = React.useState<Stitch | null>(null);

  const queryClient = useQueryClient();
  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage, error } = useMyDrafts();
  const { mutateAsync: deleteStitch, isPending: isDeleting } = useDeleteStitch();
  const { mutateAsync: publishStitch, isPending: isPublishing } = useMutation({
    mutationFn: (id: string) => updateStitch(id, { isDraft: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['stitches', 'drafts'] });
      queryClient.invalidateQueries({ queryKey: ['stitches', 'feed'] });
      toast.success('Stitch published successfully!');
    },
    onError: () => {
      toast.error('Failed to publish stitch');
    },
  });

  const sentinelRef = useInfiniteScroll({
    onLoadMore: fetchNextPage,
    hasMore: hasNextPage || false,
    isLoading: isFetchingNextPage,
  });

  const handleCommentClick = (stitchId: string, stitchAuthorId: string) => {
    setSelectedStitch({ id: stitchId, authorId: stitchAuthorId });
  };

  const handleEdit = (stitch: Stitch) => {
    setEditingStitch(stitch);
  };

  const handleDelete = (id: string) => {
    setDeletingStitchId(id);
  };

  const handlePublish = (stitch: Stitch) => {
    setPublishingStitch(stitch);
  };

  const confirmPublish = async () => {
    if (publishingStitch) {
      try {
        await publishStitch(publishingStitch.id);
        setPublishingStitch(null);
      } catch (error) {
        console.error('Failed to publish stitch:', error);
      }
    }
  };

  const confirmDelete = async () => {
    if (deletingStitchId) {
      try {
        await deleteStitch(deletingStitchId);
        setDeletingStitchId(null);
      } catch (error) {
        console.error('Failed to delete stitch:', error);
      }
    }
  };

  const allDrafts = React.useMemo(() => {
    return data?.pages.flatMap((page) => page.data) || [];
  }, [data]);

  return (
    <div className='px-4 py-6'>
      <div className='mx-auto max-w-2xl space-y-6'>
        <h1 className='text-2xl font-bold'>My Drafts</h1>

        {/* Loading state */}
        {isLoading && <SkeletonStitch />}

        {/* Error state */}
        {error && !isLoading && (
          <div className='flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center'>
            <div className='mb-4 flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
              <span className='text-3xl'>⚠️</span>
            </div>
            <h3 className='mb-2 text-xl font-semibold'>Failed to load drafts</h3>
            <p className='mb-6 max-w-sm text-sm text-muted-foreground'>
              {error instanceof Error ? error.message : 'An error occurred while loading your drafts'}
            </p>
            <Button onClick={() => window.location.reload()} variant='outline'>
              Try Again
            </Button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && allDrafts.length === 0 && (
          <div className='flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center'>
            <div className='mb-4 flex size-16 items-center justify-center rounded-full bg-muted'>
              <span className='text-3xl'>📝</span>
            </div>
            <h3 className='mb-2 text-xl font-semibold'>No drafts yet</h3>
            <p className='max-w-sm text-sm text-muted-foreground'>
              When you save a stitch as a draft, it will appear here.
            </p>
          </div>
        )}

        {/* Drafts List */}
        {!isLoading && !error && allDrafts.length > 0 && (
          <div className='space-y-6'>
            {allDrafts.map((stitch) => (
              <StitchCard
                key={stitch.id}
                stitch={stitch}
                onCommentClick={handleCommentClick}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onPublish={handlePublish}
              />
            ))}

            {/* Infinite Scroll Sentinel */}
            {hasNextPage && (
              <div ref={sentinelRef} className='flex justify-center py-6'>
                {isFetchingNextPage && (
                  <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                    <Loader2 className='size-4 animate-spin' />
                    Loading more drafts...
                  </div>
                )}
              </div>
            )}

            {/* End message */}
            {!hasNextPage && allDrafts.length > 5 && (
              <div className='py-6 text-center text-sm text-muted-foreground'>No more drafts</div>
            )}
          </div>
        )}
      </div>

      {/* Comment Modal */}
      <CommentModal isOpen={!!selectedStitch} onClose={() => setSelectedStitch(null)} stitchId={selectedStitch?.id || ''} stitchAuthorId={selectedStitch?.authorId} />

      {/* Edit Modal */}
      {editingStitch && <StitchEditModal stitch={editingStitch} isOpen={!!editingStitch} onClose={() => setEditingStitch(null)} />}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletingStitchId}
        onClose={() => setDeletingStitchId(null)}
        onConfirm={confirmDelete}
        title='Delete Draft'
        description='Are you sure you want to delete this draft? This action cannot be undone.'
        confirmText='Delete'
        variant='destructive'
        isLoading={isDeleting}
      />

      {/* Publish Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!publishingStitch}
        onClose={() => setPublishingStitch(null)}
        onConfirm={confirmPublish}
        title='Publish Stitch'
        description='Are you sure you want to publish this draft? It will become visible to everyone.'
        confirmText='Publish'
        isLoading={isPublishing}
      />
    </div>
  );
}
