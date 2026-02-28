'use client';

import * as React from 'react';
import { Plus, Trash2, MessageSquare, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useChatList, useDeleteChat } from '@/lib/hooks/useStylistChat';

export function ChatSidebar({
  activeChatId,
  onSelectChat,
  onNewChat,
  className,
}: {
  activeChatId: string | null;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  className?: string;
}) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } = useChatList();
  const deleteMutation = useDeleteChat();

  const chats = data?.pages.flatMap((p) => p.data) ?? [];

  const handleDelete = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    deleteMutation.mutate(chatId, {
      onSuccess: () => {
        if (activeChatId === chatId) onNewChat();
      },
    });
  };

  return (
    <div className={cn('flex h-full min-h-0 flex-col  overflow-hidden border-r bg-card', className)}>
      <div className='flex h-15 items-center justify-between border-b px-3 py-3'>
        <h2 className='text-sm font-semibold'>Chats</h2>
        <Button variant='ghost' size='icon-xs' onClick={onNewChat} title='New chat'>
          <Plus className='size-4' />
        </Button>
      </div>

      <div className='min-h-0 flex-1 overflow-y-auto overscroll-contain'>
        {isLoading ? (
          <div className='flex items-center justify-center py-8'>
            <Loader2 className='size-5 animate-spin text-muted-foreground' />
          </div>
        ) : chats.length === 0 ? (
          <div className='px-3 py-8 text-center text-sm text-muted-foreground'>No chats yet. Start a conversation!</div>
        ) : (
          <>
            {chats.map((chat) => (
              <div
                key={chat.id}
                role='button'
                tabIndex={0}
                onClick={() => onSelectChat(chat.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectChat(chat.id);
                  }
                }}
                className={cn(
                  'group flex w-full cursor-pointer items-center gap-2 border-b px-3 py-2.5 text-left transition-colors hover:bg-accent',
                  activeChatId === chat.id && 'bg-accent',
                )}
              >
                <MessageSquare className='size-4 shrink-0 text-muted-foreground' />
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{chat.title || 'New Chat'}</p>
                  <p className='text-xs text-muted-foreground'>
                    {chat.messageCount} message{chat.messageCount !== 1 ? 's' : ''}
                  </p>
                </div>
                <button
                  type='button'
                  onClick={(e) => handleDelete(e, chat.id)}
                  className='shrink-0 rounded p-1 opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100'
                  title='Delete chat'
                >
                  <Trash2 className='size-3.5' />
                </button>
              </div>
            ))}
            {hasNextPage && (
              <button
                type='button'
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className='w-full py-2 text-center text-xs text-muted-foreground hover:text-foreground'
              >
                {isFetchingNextPage ? 'Loading...' : 'Load more'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
