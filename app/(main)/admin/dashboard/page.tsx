'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { FileWarning, LifeBuoy, Users, ChevronLeft, ChevronRight, Loader2, Eye, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Select } from '@/components/ui/select';
import {
  useBanUser,
  useBannableUsersPaginated,
  useReportedStitchesPaginated,
  useSupportInquiriesPaginated,
  useUpdateSupportInquiryStatus,
} from '@/lib/hooks/useAdmin';
import { useAdminReportStore } from '@/lib/stores/adminReportStore';
import type { ReportedStitch } from '@/lib/types/admin';
import type { BannableUser, InquiryStatus, SupportInquiry } from '@/lib/types/admin';
import { routes } from '@/config/routes';

const TABS = [
  { id: 'reports', label: 'Reports', icon: FileWarning },
  { id: 'support', label: 'Support', icon: LifeBuoy },
  { id: 'users', label: 'Frequently Reported Users', icon: Users },
  // { id: 'stitches', label: 'Stitches', icon: ImageIcon },
] as const;

type TabId = (typeof TABS)[number]['id'];

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'outline' | 'accent'> = {
  PENDING: 'outline',
  REVIEWING: 'accent',
  OPEN: 'outline',
  IN_PROGRESS: 'accent',
  RESOLVED: 'default',
  DISMISSED: 'secondary',
  CLOSED: 'secondary',
};

const INQUIRY_STATUS_OPTIONS = [
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'CLOSED', label: 'Closed' },
];

function TableSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className='space-y-3'>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className='flex gap-4'>
          {Array.from({ length: cols }).map((_, j) => (
            <Skeleton key={j} className='h-4 flex-1' />
          ))}
        </div>
      ))}
    </div>
  );
}

function Pagination({
  page,
  totalPages,
  onPageChange,
  isLoading,
}: {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading: boolean;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className='flex items-center justify-between border-t pt-4'>
      <p className='text-sm text-muted-foreground'>
        Page {page} of {totalPages}
      </p>
      <div className='flex gap-2'>
        <Button variant='outline' size='sm' disabled={page <= 1 || isLoading} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className='size-4' />
          Prev
        </Button>
        <Button variant='outline' size='sm' disabled={page >= totalPages || isLoading} onClick={() => onPageChange(page + 1)}>
          Next
          <ChevronRight className='size-4' />
        </Button>
      </div>
    </div>
  );
}

function ReportsTab() {
  const [page, setPage] = React.useState(1);
  const setActiveReport = useAdminReportStore((s) => s.setActiveReport);
  const router = useRouter();
  const { data, isLoading, isError } = useReportedStitchesPaginated(page, { limit: 10 });

  if (isLoading) return <TableSkeleton />;

  if (isError) {
    return <div className='py-8 text-center text-sm text-destructive'>Failed to load reports. You may not have admin access.</div>;
  }

  if (!data || data.data.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center py-12 text-center'>
        <FileWarning className='mb-3 size-10 text-muted-foreground' />
        <p className='text-sm text-muted-foreground'>No reports found</p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='overflow-x-auto'>
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b text-left text-muted-foreground'>
              <th className='pb-3 pr-4 font-medium'>Reporter</th>
              <th className='pb-3 pr-4 font-medium'>Stitch</th>
              <th className='pb-3 pr-4 font-medium'>Reason</th>
              <th className='pb-3 pr-4 font-medium'>Status</th>
              <th className='pb-3 font-medium'>Date</th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            {data.data.map((report: ReportedStitch) => (
              <tr key={report.id} className='hover:bg-accent/30'>
                <td className='py-3 pr-4'>
                  <span className='font-medium'>{report.user.username}</span>
                </td>
                <td className='py-3 pr-4'>
                  <div>
                    <button
                      type='button'
                      onClick={() => {
                        setActiveReport(report);
                        router.push(routes.stitch(report.stitch.id));
                      }}
                      className='font-medium block truncate max-w-50 text-primary hover:underline text-left'
                    >
                      {report.stitch.title}
                    </button>
                    <p className='text-xs text-muted-foreground'>by {report.stitch.author.username}</p>
                  </div>
                </td>
                <td className='py-3 pr-4'>
                  <span className='text-xs'>{report.reason.replace(/_/g, ' ')}</span>
                </td>
                <td className='py-3 pr-4'>
                  <Badge variant={STATUS_VARIANT[report.status] || 'outline'}>{report.status}</Badge>
                </td>
                <td className='py-3 whitespace-nowrap text-muted-foreground'>
                  {formatDistanceToNow(new Date(report.createdAt), { addSuffix: true })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} isLoading={isLoading} />
    </div>
  );
}

function SupportTab() {
  const [page, setPage] = React.useState(1);
  const { data, isLoading, isError } = useSupportInquiriesPaginated(page, { limit: 10 });
  const [selectedInquiry, setSelectedInquiry] = React.useState<SupportInquiry | null>(null);

  if (isLoading) return <TableSkeleton />;

  if (isError) {
    return <div className='py-8 text-center text-sm text-destructive'>Failed to load inquiries. You may not have admin access.</div>;
  }

  if (!data || data.data.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center py-12 text-center'>
        <LifeBuoy className='mb-3 size-10 text-muted-foreground' />
        <p className='text-sm text-muted-foreground'>No support inquiries found</p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='overflow-x-auto'>
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b text-left text-muted-foreground'>
              <th className='pb-3 pr-4 font-medium'>User</th>
              <th className='pb-3 pr-4 font-medium'>Subject</th>
              <th className='pb-3 pr-4 font-medium'>Category</th>
              <th className='pb-3 pr-4 font-medium'>Status</th>
              <th className='pb-3 pr-4 font-medium'>Action</th>
              <th className='pb-3 font-medium'>Date</th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            {data.data.map((inquiry: SupportInquiry) => (
              <tr key={inquiry.id} className='hover:bg-accent/30'>
                <td className='py-3 pr-4'>
                  <span className='font-medium'>{inquiry.user.username}</span>
                </td>
                <td className='py-3 pr-4'>
                  <p className='font-medium truncate max-w-62.5'>{inquiry.subject}</p>
                </td>
                <td className='py-3 pr-4'>
                  <span className='text-xs'>{inquiry.category}</span>
                </td>
                <td className='py-3 pr-4'>
                  <Badge variant={STATUS_VARIANT[inquiry.status] || 'outline'}>{inquiry.status.replace(/_/g, ' ')}</Badge>
                </td>
                <td className='py-3 pr-4'>
                  <Button variant='outline' size='icon' onClick={() => setSelectedInquiry(inquiry)} aria-label='View inquiry details'>
                    <Eye className='size-4' />
                  </Button>
                </td>
                <td className='py-3 whitespace-nowrap text-muted-foreground'>
                  {formatDistanceToNow(new Date(inquiry.createdAt), { addSuffix: true })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} isLoading={isLoading} />
      {selectedInquiry ? <SupportInquiryModal inquiry={selectedInquiry} onClose={() => setSelectedInquiry(null)} /> : null}
    </div>
  );
}

function SupportInquiryModal({ inquiry, onClose }: { inquiry: SupportInquiry; onClose: () => void }) {
  const [currentInquiry, setCurrentInquiry] = React.useState(inquiry);
  const { mutateAsync: updateStatus, isPending: isUpdatingStatus } = useUpdateSupportInquiryStatus();
  const isStatusLocked = currentInquiry.status === 'RESOLVED' || currentInquiry.status === 'CLOSED';

  React.useEffect(() => {
    setCurrentInquiry(inquiry);
  }, [inquiry]);

  const handleStatusChange = async (nextStatus: InquiryStatus) => {
    if (isStatusLocked || nextStatus === currentInquiry.status) return;
    const response = await updateStatus({ inquiryId: currentInquiry.id, status: nextStatus });
    setCurrentInquiry(response.inquiry);
  };

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4' onClick={() => !isUpdatingStatus && onClose()}>
      <div
        className='bg-card relative w-full max-w-lg rounded-xl border p-6 shadow-lg animate-in fade-in-0 zoom-in-95'
        onClick={(e) => e.stopPropagation()}
      >
        <div className='mb-4 flex items-center justify-between'>
          <h2 className='text-lg font-semibold'>Support Inquiry Details</h2>
          <button
            type='button'
            onClick={onClose}
            disabled={isUpdatingStatus}
            className='text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50'
            aria-label='Close support inquiry modal'
          >
            <X className='size-5' />
          </button>
        </div>

        <div className='mb-4 flex items-center justify-between gap-3'>
          <Badge variant={STATUS_VARIANT[currentInquiry.status] || 'outline'}>{currentInquiry.status.replace(/_/g, ' ')}</Badge>
          <Select
            options={INQUIRY_STATUS_OPTIONS}
            value={currentInquiry.status}
            disabled={isUpdatingStatus || isStatusLocked}
            onChange={(e) => handleStatusChange(e.target.value as InquiryStatus)}
            className='w-40'
          />
        </div>

        <div className='space-y-2 text-sm'>
          <div>
            <span className='text-muted-foreground'>Inquiry ID: </span>
            <span className='font-medium break-all'>{currentInquiry.id}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>User: </span>
            <span className='font-medium'>{currentInquiry.user.username}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Display Name: </span>
            <span>{currentInquiry.user.displayName || '-'}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Email: </span>
            <span>{currentInquiry.user.email || '-'}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Subject: </span>
            <span className='font-medium'>{currentInquiry.subject}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Category: </span>
            <span>{currentInquiry.category}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Message: </span>
            <p className='mt-1 whitespace-pre-wrap rounded-md border bg-muted/40 p-2'>{currentInquiry.message}</p>
          </div>
          <div>
            <span className='text-muted-foreground'>Admin Notes: </span>
            <span>{currentInquiry.adminNotes || '-'}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Created: </span>
            <span>{formatDistanceToNow(new Date(currentInquiry.createdAt), { addSuffix: true })}</span>
          </div>
          <div>
            <span className='text-muted-foreground'>Updated: </span>
            <span>{formatDistanceToNow(new Date(currentInquiry.updatedAt), { addSuffix: true })}</span>
          </div>
        </div>

        <div className='mt-5 flex justify-end gap-2'>
          <Button asChild variant='secondary' disabled={!currentInquiry.user.email || isUpdatingStatus}>
            <a href={`mailto:${currentInquiry.user.email || ''}`}>Start Email</a>
          </Button>
          <Button variant='outline' onClick={onClose} disabled={isUpdatingStatus}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function UsersTab() {
  const [page, setPage] = React.useState(1);
  const { data, isLoading, isError } = useBannableUsersPaginated(page, { limit: 10 });
  const { mutateAsync: banUser, isPending: isBanning } = useBanUser();
  const [banningUserId, setBanningUserId] = React.useState<string | null>(null);

  const handleBan = async (user: BannableUser) => {
    const reason = window.prompt(`Enter ban reason for @${user.username}`);
    const trimmedReason = reason?.trim();
    if (!trimmedReason) return;

    setBanningUserId(user.id);
    try {
      await banUser({ userId: user.id, reason: trimmedReason });
    } finally {
      setBanningUserId(null);
    }
  };

  if (isLoading) return <TableSkeleton />;

  if (isError) {
    return <div className='py-8 text-center text-sm text-destructive'>Failed to load bannable users. You may not have admin access.</div>;
  }

  if (!data || data.data.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center py-12 text-center'>
        <Users className='mb-3 size-10 text-muted-foreground' />
        <p className='text-sm text-muted-foreground'>No bannable users found</p>
      </div>
    );
  }

  return (
    <div className='space-y-4'>
      <div className='overflow-x-auto'>
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b text-left text-muted-foreground'>
              <th className='pb-3 pr-4 font-medium'>User</th>
              <th className='pb-3 pr-4 font-medium'>Email</th>
              <th className='pb-3 pr-4 font-medium'>Reports (month)</th>
              <th className='pb-3 font-medium'>Action</th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            {data.data.map((user) => (
              <tr key={user.id} className='hover:bg-accent/30'>
                <td className='py-3 pr-4'>
                  <div>
                    <p className='font-medium'>{user.username}</p>
                    {user.displayName ? <p className='text-xs text-muted-foreground'>{user.displayName}</p> : null}
                  </div>
                </td>
                <td className='py-3 pr-4 text-muted-foreground'>{user.email}</td>
                <td className='py-3 pr-4'>{user.reportCount}</td>
                <td className='py-3'>
                  <Button variant='destructive' size='sm' onClick={() => handleBan(user)} disabled={isBanning}>
                    {isBanning && banningUserId === user.id ? <Loader2 className='size-4 animate-spin' /> : null}
                    Ban
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} isLoading={isLoading} />
    </div>
  );
}

export default function AdminPage() {
  const [activeTab, setActiveTab] = React.useState<TabId>('reports');

  return (
    <div className='px-4 py-6'>
      <div className='mx-auto max-w-5xl space-y-6'>
        <div>
          <h1 className='text-2xl font-bold'>Admin Dashboard</h1>
          <p className='mt-1 text-sm text-muted-foreground'>Manage reports, support inquiries, users, and stitches</p>
        </div>

        {/* Tabs */}
        <div className='flex gap-1 rounded-lg border bg-muted/50 p-1'>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type='button'
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className='size-4' />
                <span className='hidden sm:inline'>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className='rounded-xl border bg-card py-3 px-4'>
          {activeTab === 'reports' && <ReportsTab />}

          {activeTab === 'support' && <SupportTab />}

          {activeTab === 'users' && <UsersTab />}

          {/* {activeTab === 'stitches' && (
            <div className='flex flex-col items-center justify-center py-12 text-center'>
              <ImageIcon className='mb-3 size-10 text-muted-foreground' />
              <h2 className='text-lg font-semibold'>Stitch Management</h2>
              <p className='mt-1 text-sm text-muted-foreground'>Browse and moderate stitches</p>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
}
