'use client';

import * as React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ShieldAlert, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useBanStitch, useUpdateReportStatus } from '@/lib/hooks/useAdmin';
import type { ReportedStitch } from '@/lib/types/admin';
import { REPORT_REASON_LABELS } from '@/lib/types/report';
import type { ReportReason, ReportStatus } from '@/lib/types/report';
import { log } from 'console';

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'REVIEWING', label: 'Reviewing' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'DISMISSED', label: 'Dismissed' },
];

interface AdminReportBannerProps {
  report: ReportedStitch;
}

export function AdminReportBanner({ report }: AdminReportBannerProps) {
  const [showBanDialog, setShowBanDialog] = React.useState(false);
  const [banReason, setBanReason] = React.useState('');
  const { mutateAsync: banStitch, isPending: isBanning } = useBanStitch();
  const { mutate: updateStatus, isPending: isUpdatingStatus } = useUpdateReportStatus();
  const isBanned = React.useMemo(() => report.stitch.isBanned, [report.stitch.isBanned]);
  const handleBan = async () => {
    if (!banReason.trim()) return;
    try {
      await banStitch({ stitchId: report.stitchId, reason: banReason.trim() });
      updateStatus({ reportId: report.id, status: 'RESOLVED' });
      setShowBanDialog(false);
      setBanReason('');
    } catch {
      // Error handled by useBanStitch hook (toast)
    }
  };

  return (
    <>
      <div className='mb-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4'>
        {/* Header */}
        <div className='mb-3 flex items-center justify-between'>
          <div className='flex items-center justify-between gap-2'>
            <ShieldAlert className='size-5 text-amber-500' />
            <span className='text-sm font-semibold'>Report Context</span>
          </div>
          <Select
            options={STATUS_OPTIONS}
            value={report.status}
            disabled={isUpdatingStatus || isBanned}
            onChange={(e) => updateStatus({ reportId: report.id, status: e.target.value as ReportStatus })}
            className='w-36'
          />
          {/* <button
            onClick={clearActiveReport}
            className='text-muted-foreground transition-colors hover:text-foreground'
            aria-label='Dismiss report banner'
          >
            <X className='size-4' />
          </button> */}
        </div>

        {/* Details */}
        <div className='space-y-1.5 text-sm'>
          <div>
            <span className='text-muted-foreground'>Reason: </span>
            <span className='font-medium'>{REPORT_REASON_LABELS[report.reason as ReportReason] || report.reason.replace(/_/g, ' ')}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Reporter: </span>
            <span className='font-medium'>{report.user.username}</span>
          </div>
          {report.description && (
            <div>
              <span className='text-muted-foreground'>Description: </span>
              <span>{report.description}</span>
            </div>
          )}
          {report.adminNotes && (
            <div>
              <span className='text-muted-foreground'>Admin notes: </span>
              <span>{report.adminNotes}</span>
            </div>
          )}
          <div>
            <span className='text-muted-foreground'>Reported: </span>
            <span>{formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}</span>
          </div>
        </div>

        {/* Actions */}
        <div className='mt-3 flex gap-2'>
          <Button variant='destructive' size='sm' onClick={() => setShowBanDialog(true)} disabled={isBanned}>
            {isBanned ? 'Banned' : 'Ban Stitch'}
          </Button>
        </div>
      </div>

      {/* Ban confirmation dialog */}
      {showBanDialog && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4' onClick={() => !isBanning && setShowBanDialog(false)}>
          <div
            className='bg-card relative w-full max-w-md rounded-xl border p-6 shadow-lg animate-in fade-in-0 zoom-in-95'
            onClick={(e) => e.stopPropagation()}
          >
            <div className='mb-4 flex items-center justify-between'>
              <h2 className='text-lg font-semibold'>Ban Stitch</h2>
              <button
                onClick={() => setShowBanDialog(false)}
                disabled={isBanning}
                className='text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50'
                aria-label='Close dialog'
              >
                <X className='size-5' />
              </button>
            </div>

            <p className='mb-3 text-sm text-muted-foreground'>
              This will ban the stitch &quot;{report.stitch.title}&quot; and resolve associated reports.
            </p>

            <textarea
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              placeholder='Reason for banning this stitch...'
              className='mb-4 w-full resize-none rounded-lg border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring'
              rows={3}
              disabled={isBanning}
            />

            <div className='flex justify-end gap-3'>
              <Button variant='outline' onClick={() => setShowBanDialog(false)} disabled={isBanning}>
                Cancel
              </Button>
              <Button variant='destructive' onClick={handleBan} disabled={isBanned || isBanning || !banReason.trim()}>
                {isBanning && <Loader2 className='size-4 animate-spin' />}
                {isBanned ? 'Banned' : 'Ban Stitch'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
