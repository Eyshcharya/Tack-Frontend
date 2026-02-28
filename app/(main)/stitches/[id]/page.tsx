'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { StitchCard } from '@/components/feed/StitchCard';
import { SkeletonStitch } from '@/components/feed/SkeletonStitch';
import { CommentModal } from '@/components/feed/CommentModal';
import { StitchEditModal } from '@/components/feed/StitchEditModal';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Button } from '@/components/ui/button';
import { useStitch, useDeleteStitch } from '@/lib/hooks/useStitches';
import { useAdminReportStore } from '@/lib/stores/adminReportStore';
import { AdminReportBanner } from '@/components/admin/AdminReportBanner';
import type { Stitch } from '@/lib/types/stitch';
import { useEffect, useState } from 'react';

export default function StitchPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedStitch, setSelectedStitch] = useState<{ id: string; authorId: string } | null>(null);
  const [editingStitch, setEditingStitch] = useState<Stitch | null>(null);
  const [deletingStitchId, setDeletingStitchId] = useState<string | null>(null);

  const { data: stitch, isLoading, error } = useStitch(params.id);

  const activeReport = useAdminReportStore((s) => s.activeReport);
  const clearActiveReport = useAdminReportStore((s) => s.clearActiveReport);

  // useEffect(() => {
  //   return () => {
  //     clearActiveReport();
  //   };
  // }, [clearActiveReport]);

  const showReportBanner = activeReport?.stitchId === params.id;

  // Auto-open comment modal from ?openComments=true (e.g. from notification click)
  useEffect(() => {
    if (stitch && searchParams.get('openComments') === 'true') {
      setSelectedStitch({ id: stitch.id, authorId: stitch.author.id });
      router.replace(`/stitches/${params.id}`, { scroll: false });
    }
  }, [stitch, searchParams, params.id, router]);
  const { mutateAsync: deleteStitch, isPending: isDeleting } = useDeleteStitch();

  const handleCommentClick = (stitchId: string, stitchAuthorId: string) => {
    setSelectedStitch({ id: stitchId, authorId: stitchAuthorId });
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
        router.push('/feed');
      } catch (error) {
        console.error('Failed to delete stitch:', error);
      }
    }
  };

  return (
    <div className='px-4 py-6'>
      <div className='mx-auto max-w-2xl'>
        {/* Back button */}
        <Button variant='ghost' size='sm' className='mb-4 gap-2' onClick={() => router.back()}>
          <ArrowLeft className='size-4' />
          Back
        </Button>

        {/* Admin report banner */}
        {showReportBanner && <AdminReportBanner report={activeReport} />}

        {/* Loading state */}
        {isLoading && <SkeletonStitch />}

        {/* Error state */}
        {error && !isLoading && (
          <div className='flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center'>
            <div className='mb-4 flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive'>
              <span className='text-3xl'>⚠️</span>
            </div>
            <h3 className='mb-2 text-xl font-semibold'>Stitch not found</h3>
            <p className='mb-6 max-w-sm text-sm text-muted-foreground'>
              {error instanceof Error ? error.message : 'This stitch may have been deleted or you may not have permission to view it.'}
            </p>
            <Button onClick={() => router.push('/feed')} variant='outline'>
              Back to Feed
            </Button>
          </div>
        )}

        {/* Stitch content */}
        {!isLoading && !error && stitch && (
          <StitchCard stitch={stitch} onCommentClick={handleCommentClick} onEdit={handleEdit} onDelete={handleDelete} />
        )}
      </div>

      {/* Comment Modal */}
      <CommentModal
        isOpen={!!selectedStitch}
        onClose={() => setSelectedStitch(null)}
        stitchId={selectedStitch?.id || ''}
        stitchAuthorId={selectedStitch?.authorId}
      />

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
