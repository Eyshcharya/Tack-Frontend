'use client';

import * as React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatSidebar } from '@/components/stylist/ChatSidebar';
import { ChatPanel } from '@/components/stylist/ChatPanel';

export default function StylistPage() {
  const [activeChatId, setActiveChatId] = React.useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const handleNewChat = () => {
    setActiveChatId(null);
    setSidebarOpen(false);
  };

  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
    setSidebarOpen(false);
  };

  const handleChatCreated = (id: string) => {
    setActiveChatId(id);
  };

  return (
    <div className='absolute inset-0 flex min-h-0 overflow-hidden'>
      {/* Desktop Sidebar */}
      <ChatSidebar
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        className='hidden h-full min-h-0 w-64 shrink-0 md:flex'
      />

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <>
          <div className='fixed inset-0 z-40 bg-black/50 md:hidden' onClick={() => setSidebarOpen(false)} aria-hidden='true' />
          <div className='fixed inset-y-0 left-0 z-50 w-64 md:hidden'>
            <div className='flex h-full min-h-0 flex-col overflow-hidden'>
              <div className='flex items-center gap-2 border-b bg-card px-3 py-3'>
                <Button variant='ghost' size='icon-xs' onClick={() => setSidebarOpen(false)}>
                  <ArrowLeft className='size-4' />
                </Button>
                <span className='text-sm font-semibold'>Chats</span>
              </div>
              <ChatSidebar activeChatId={activeChatId} onSelectChat={handleSelectChat} onNewChat={handleNewChat} className='min-h-0 flex-1' />
            </div>
          </div>
        </>
      )}

      {/* Chat Panel */}
      <div className='flex min-h-0 flex-1 overflow-hidden'>
        <ChatPanel chatId={activeChatId} onChatCreated={handleChatCreated} onToggleSidebar={() => setSidebarOpen(true)} />
      </div>
    </div>
  );
}
