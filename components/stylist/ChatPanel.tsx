'use client';

import * as React from 'react';
import { Send, Menu, Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Button } from '@/components/ui/button';
import { useSendMessage, useChatHistory, useStylistMessageLimits } from '@/lib/hooks/useStylistChat';
import type { ChatMessage } from '@/lib/types/stylist';
import { MessageBubble } from './MessageBubble';

export function ChatPanel({
  chatId,
  onChatCreated,
  onToggleSidebar,
}: {
  chatId: string | null;
  onChatCreated: (id: string) => void;
  onToggleSidebar: () => void;
}) {
  const [input, setInput] = React.useState('');
  const [localMessages, setLocalMessages] = React.useState<ChatMessage[]>([]);
  const messagesContainerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const { data: chatDetail, isLoading: isLoadingHistory } = useChatHistory(chatId);
  const { data: messageLimits, isLoading: isLoadingLimits, isError: isLimitsError } = useStylistMessageLimits();
  const sendMutation = useSendMessage();

  // All messages to render (server + local for existing chats)
  const displayMessages = React.useMemo(() => {
    if (!chatId) return localMessages;
    const serverMsgs = chatDetail?.messages ?? [];
    return [...serverMsgs, ...localMessages];
  }, [chatId, chatDetail?.messages, localMessages]);

  // Clear local messages when switching chats
  React.useEffect(() => {
    setLocalMessages([]);
    setInput('');
  }, [chatId]);

  // Auto-scroll to bottom
  React.useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
  }, [displayMessages]);

  // Focus input on mount and chat change
  React.useEffect(() => {
    inputRef.current?.focus();
  }, [chatId]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || sendMutation.isPending) return;

    const userMsg: ChatMessage = {
      role: 'user',
      content: trimmed,
      timestamp: new Date().toISOString(),
    };

    setLocalMessages((prev) => [...prev, userMsg]);
    setInput('');

    sendMutation.mutate(
      { message: trimmed, chatId: chatId ?? undefined },
      {
        onSuccess: (res) => {
          if (!chatId) {
            // New chat: append assistant response to local messages,
            // then set chatId which triggers the effect that clears them
            const assistantMsg: ChatMessage = {
              role: 'assistant',
              content: res.response,
              timestamp: new Date().toISOString(),
            };
            setLocalMessages((prev) => [...prev, assistantMsg]);
            onChatCreated(res.chatId);
          } else {
            // Existing chat: clear local messages — the query invalidation
            // in useSendMessage will refetch server data with the new messages
            setLocalMessages([]);
          }
        },
        onError: (error) => {
          // Remove the optimistic user message
          setLocalMessages((prev) => prev.slice(0, -1));

          const status = (error as { response?: { status?: number } })?.response?.status;
          const msg =
            status === 404
              ? 'Please complete your facial analysis first to use the AI Stylist.'
              : status === 403
                ? 'Daily message limit reached. You can send up to 6 messages per day.'
                : 'Failed to send message. Please try again.';
          toast.error(msg);
        },
      },
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className='flex h-full w-full min-h-0 flex-col overflow-hidden'>
      {/* Header */}
      <div className='flex h-15 items-center gap-2 border-b px-4 py-3'>
        <Button variant='ghost' size='icon-xs' onClick={onToggleSidebar} className='md:hidden'>
          <Menu className='size-4' />
        </Button>
        <Sparkles className='size-4 text-primary' />
        <h1 className='text-sm font-semibold'>{chatId && chatDetail?.title ? chatDetail.title : 'AI Stylist'}</h1>
        <div className='ml-auto text-xs text-muted-foreground'>
          {isLoadingLimits
            ? 'Checking daily limit...'
            : isLimitsError
              ? 'Daily limit unavailable'
              : messageLimits
                ? `${messageLimits.remainingToday}/${messageLimits.dailyLimit} messages left today`
                : null}
        </div>
      </div>

      {/* Messages */}
      <div ref={messagesContainerRef} className='flex-1 min-h-0 overflow-y-auto w-full overscroll-contain px-4 py-4'>
        {isLoadingHistory && chatId ? (
          <div className='flex items-center justify-center py-12'>
            <Loader2 className='size-6 animate-spin text-muted-foreground' />
          </div>
        ) : displayMessages.length === 0 ? (
          <div className='flex h-full flex-col items-center justify-center gap-3 text-center'>
            <div className='flex size-14 items-center justify-center rounded-full bg-primary/10'>
              <Sparkles className='size-7 text-primary' />
            </div>
            <div>
              <h2 className='text-lg font-semibold'>AI Stylist</h2>
              <p className='mt-1 max-w-sm text-sm text-muted-foreground'>
                Get personalized style advice based on your color profile. Ask about outfits, colors, accessories, and more.
              </p>
            </div>
          </div>
        ) : (
          <div className='mx-auto max-w-2xl space-y-4'>
            {displayMessages.map((msg, i) => (
              <MessageBubble key={`${msg.timestamp}-${i}`} message={msg} />
            ))}
            {sendMutation.isPending && (
              <div className='flex items-center gap-2 text-sm text-muted-foreground'>
                <Loader2 className='size-4 animate-spin' />
                <span>Thinking...</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Input */}
      <div className='mt-auto shrink-0 border-t bg-background p-4'>
        <div className='mx-auto flex max-w-2xl items-end gap-2'>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder='Ask about styling, colors, outfits...'
            rows={3}
            maxLength={200}
            className='flex-1 resize-none rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30'
            style={{
              height: 'auto',
              minHeight: '5rem',
              maxHeight: '8rem',
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
            }}
          />
          <Button size='icon' onClick={handleSend} disabled={!input.trim() || sendMutation.isPending} className='shrink-0 rounded-xl'>
            <Send className='size-4' />
          </Button>
        </div>
      </div>
    </div>
  );
}
