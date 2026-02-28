'use client';

import * as React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ChevronLeft, ChevronRight, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useAdminUsersPaginated } from '@/lib/hooks/useAdmin';
import type { AdminUser } from '@/lib/types/admin';

const ROLE_TABS = [
  { id: 'ALL', label: 'All' },
  { id: 'ADMIN', label: 'Admin' },
  { id: 'USER', label: 'General' },
] as const;

type RoleTabId = (typeof ROLE_TABS)[number]['id'];

function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className='space-y-3'>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className='flex gap-4'>
          {Array.from({ length: cols }).map((__, j) => (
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
  isLoading,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  isLoading: boolean;
  onPageChange: (nextPage: number) => void;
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

export default function AdminUsersPage() {
  const [activeRoleTab, setActiveRoleTab] = React.useState<RoleTabId>('ALL');
  const [page, setPage] = React.useState(1);
  const role = activeRoleTab === 'ALL' ? undefined : activeRoleTab;
  const { data, isLoading, isError, isFetching } = useAdminUsersPaginated(page, { limit: 10, role });

  React.useEffect(() => {
    setPage(1);
  }, [activeRoleTab]);

  return (
    <div className='px-4 py-6'>
      <div className='mx-auto max-w-5xl space-y-6'>
        <div>
          <h1 className='text-2xl font-bold'>Users</h1>
          <p className='mt-1 text-sm text-muted-foreground'>All platform users with role-based filtering</p>
        </div>

        <div className='flex gap-1 rounded-lg border bg-muted/50 p-1'>
          {ROLE_TABS.map((tab) => {
            const isActive = activeRoleTab === tab.id;
            return (
              <button
                key={tab.id}
                type='button'
                onClick={() => setActiveRoleTab(tab.id)}
                className={cn(
                  'flex flex-1 items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className='rounded-xl border bg-card py-3 px-4'>
          {isLoading ? <TableSkeleton /> : null}

          {!isLoading && isError ? (
            <div className='py-8 text-center text-sm text-destructive'>Failed to load users. You may not have admin access.</div>
          ) : null}

          {!isLoading && !isError && (!data || data.data.length === 0) ? (
            <div className='flex flex-col items-center justify-center py-12 text-center'>
              <Users className='mb-3 size-10 text-muted-foreground' />
              <p className='text-sm text-muted-foreground'>No users found</p>
            </div>
          ) : null}

          {!isLoading && !isError && data && data.data.length > 0 ? (
            <div className='space-y-4'>
              <div className='overflow-x-auto'>
                <table className='w-full text-sm'>
                  <thead>
                    <tr className='border-b text-left text-muted-foreground'>
                      <th className='pb-3 pr-4 font-medium'>Username</th>
                      <th className='pb-3 pr-4 font-medium'>Display Name</th>
                      <th className='pb-3 pr-4 font-medium'>Email</th>
                      <th className='pb-3 pr-4 font-medium'>Role</th>
                      <th className='pb-3 font-medium'>Joined</th>
                    </tr>
                  </thead>
                  <tbody className='divide-y'>
                    {data.data.map((user: AdminUser) => (
                      <tr key={user.id} className='hover:bg-accent/30'>
                        <td className='py-3 pr-4 font-medium'>{user.username}</td>
                        <td className='py-3 pr-4 text-muted-foreground'>{user.displayName || '-'}</td>
                        <td className='py-3 pr-4 text-muted-foreground'>{user.email}</td>
                        <td className='py-3 pr-4'>
                          <Badge variant={user.role === 'ADMIN' ? 'accent' : 'outline'}>{user.role}</Badge>
                        </td>
                        <td className='py-3 whitespace-nowrap text-muted-foreground'>
                          {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={data.page} totalPages={data.totalPages} isLoading={isLoading || isFetching} onPageChange={setPage} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
