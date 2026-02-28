'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { DropdownMenu } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useNotifications, useUnreadCount, useMarkNotificationsRead, useMarkAllNotificationsRead } from '@/lib/hooks/useNotifications';
import { NotificationType } from '@/lib/types/notification';
import type { Notification } from '@/lib/types/notification';

export function NotificationDropdown() {
  const router = useRouter();
  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useNotifications();
  const { data: unreadCount = 0 } = useUnreadCount();
  const { mutate: markRead } = useMarkNotificationsRead();
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();

  const notifications = React.useMemo(() => data?.pages.flatMap((page) => page.data) ?? [], [data]);

  const displayCount = unreadCount > 99 ? '99+' : unreadCount;

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markRead([notification.id]);
    }

    // Banned notifications have no navigable target
    if (notification.type === NotificationType.STITCH_BANNED || notification.type === NotificationType.USER_BANNED) {
      return;
    }

    const stitchId = notification.data?.stitchId;
    if (!stitchId) return;

    if (notification.type === NotificationType.COMMENT || notification.type === NotificationType.MENTION) {
      router.push(`/stitches/${stitchId}?openComments=true`);
    } else {
      router.push(`/stitches/${stitchId}`);
    }
  };

  return (
    <DropdownMenu
      trigger={
        <Button variant='ghost' size='icon' className='relative group/main'>
          <Bell className='size-5' />
          {unreadCount > 0 && (
            <span className='absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-yellow-500 text-white font-bold text-[11px] group-hover/main:bg-primary text-destructive-foreground'>
              {displayCount}
            </span>
          )}
          <span className='sr-only'>Notifications</span>
        </Button>
      }
      align='right'
    >
      <div className='w-80'>
        {/* Header */}
        <div className='flex items-center justify-between border-b px-3 py-2'>
          <h3 className='text-sm font-semibold'>Notifications</h3>
          {unreadCount > 0 && (
            <button
              type='button'
              onClick={(e) => {
                e.stopPropagation();
                markAllRead();
              }}
              disabled={isMarkingAll}
              className='flex items-center gap-1 text-xs text-primary hover:underline disabled:opacity-50'
            >
              <CheckCheck className='size-3' />
              Mark all read
            </button>
          )}
        </div>

        {/* Notification list */}
        <div className='max-h-96 overflow-y-auto'>
          {isLoading ? (
            <div className='space-y-1 p-2'>
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className='flex gap-2 px-2 py-2'>
                  <Skeleton className='mt-1 size-2 shrink-0 rounded-full' />
                  <div className='flex-1 space-y-1'>
                    <Skeleton className='h-3 w-3/4' />
                    <Skeleton className='h-3 w-full' />
                    <Skeleton className='h-2 w-16' />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className='flex flex-col items-center justify-center py-8 text-center'>
              <Bell className='mb-2 size-8 text-muted-foreground' />
              <p className='text-sm text-muted-foreground'>No notifications yet</p>
              <p className='text-xs text-muted-foreground'>We&apos;ll notify you when something happens</p>
            </div>
          ) : (
            <>
              <div className='divide-y'>
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    type='button'
                    onClick={() => handleNotificationClick(notification)}
                    className={cn(
                      'flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors hover:bg-accent',
                      !notification.isRead && 'bg-accent/40',
                    )}
                  >
                    {/* Unread dot */}
                    <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', !notification.isRead ? 'bg-primary' : 'bg-transparent')} />
                    <div className='min-w-0 flex-1'>
                      <p className='text-sm font-medium leading-tight'>{notification.title}</p>
                      <p className='mt-0.5 text-xs text-muted-foreground line-clamp-2'>{notification.body}</p>
                      <p className='mt-1 text-[11px] text-muted-foreground/70'>
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Load more */}
              {hasNextPage && (
                <div className='border-t p-2 text-center'>
                  <button
                    type='button'
                    onClick={(e) => {
                      e.stopPropagation();
                      fetchNextPage();
                    }}
                    disabled={isFetchingNextPage}
                    className='text-xs text-primary hover:underline disabled:opacity-50'
                  >
                    {isFetchingNextPage ? <Loader2 className='mx-auto size-4 animate-spin' /> : 'Load more'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </DropdownMenu>
  );
}
