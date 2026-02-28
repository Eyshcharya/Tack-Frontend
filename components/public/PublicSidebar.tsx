'use client';

import * as React from 'react';
import { Home, TrendingUp, Users, ChevronLeft, ChevronRight, Menu, X, Search } from 'lucide-react';
import { RiChatAiLine, RiProfileLine } from 'react-icons/ri';
import { MdSupportAgent } from 'react-icons/md';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useUIStore } from '@/lib/stores/uiStore';
import { useAuthGate } from './AuthGateContext';
import { cn } from '@/lib/utils';

const topNavLinks = [
  { label: 'Feed', icon: Home },
  { label: 'Popular', icon: TrendingUp },
  { label: 'Explore', icon: Users },
];

const middleNavLinks = [
  { label: 'Styling Assist', icon: RiChatAiLine },
  { label: 'Fabric', icon: RiProfileLine },
];

const bottomNavLinks = [
  // { label: 'Settings' },
  { label: 'Support', icon: MdSupportAgent },
];

function PublicSidebarContent({ onNavigate, isCollapsed }: { onNavigate?: () => void; isCollapsed?: boolean }) {
  const { triggerLogin } = useAuthGate();

  const handleClick = () => {
    triggerLogin();
    onNavigate?.();
  };

  return (
    <>
      {isCollapsed && <div className='h-6' />}

      <Separator />

      {/* Top Navigation Links (with icons) */}
      <nav className='space-y-1 p-4'>
        {topNavLinks.map((link) => {
          const Icon = link.icon;
          return (
            <button
              key={link.label}
              type='button'
              onClick={handleClick}
              title={isCollapsed ? link.label : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-base font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
                isCollapsed && 'justify-center',
              )}
            >
              <Icon className='size-5 shrink-0' />
              {!isCollapsed && link.label}
            </button>
          );
        })}
      </nav>

      <Separator />

      {/* Middle Navigation Links */}
      <nav className='space-y-1 p-4'>
        {middleNavLinks.map((link) => {
          const Icon = link.icon;
          return (
            <button
              key={link.label}
              type='button'
              onClick={handleClick}
              title={isCollapsed ? link.label : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-base font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
                isCollapsed && 'justify-center',
              )}
            >
              <Icon className='size-5 shrink-0' />
              {!isCollapsed && link.label}
            </button>
          );
        })}
      </nav>

      <Separator />

      {/* Bottom Navigation Links */}
      <nav className='space-y-1 p-4'>
        {bottomNavLinks.map((link) => {
          const Icon = link.icon;
          return (
            <button
              key={link.label}
              type='button'
              onClick={handleClick}
              title={isCollapsed ? link.label : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-base font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
                isCollapsed && 'justify-center',
              )}
            >
              <Icon className='size-5 shrink-0' />
              {!isCollapsed && link.label}
            </button>
          );
        })}
      </nav>

      {/* Spacer */}
      <div className='flex-1' />

      {/* Footer */}
      {!isCollapsed && (
        <div className='p-4 text-center'>
          <p className='text-xs text-muted-foreground'>Tack @ 2026 All rights reserved</p>
        </div>
      )}
    </>
  );
}

export function PublicSidebar() {
  const isCollapsed = useUIStore((s) => s.isSidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  return (
    <aside
      className={cn(
        'relative hidden h-screen flex-col border-r bg-card transition-all duration-300 lg:flex',
        isCollapsed ? 'w-16' : 'w-64',
      )}
    >
      <PublicSidebarContent isCollapsed={isCollapsed} />

      {/* Collapse Toggle Button */}
      <button
        type='button'
        onClick={toggleSidebar}
        className='absolute -right-3 top-20 flex size-6 items-center justify-center rounded-full border bg-card shadow-sm hover:bg-accent'
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {isCollapsed ? <ChevronRight className='size-4' /> : <ChevronLeft className='size-4' />}
      </button>
    </aside>
  );
}

export function PublicMobileHeader() {
  const [isOpen, setIsOpen] = React.useState(false);
  const { triggerLogin } = useAuthGate();

  // Prevent body scroll when sidebar is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <>
      {/* Mobile Header Bar */}
      <header className='sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-card px-4 lg:hidden'>
        <div className='flex items-center gap-2'>
          <Button variant='ghost' size='icon' onClick={() => setIsOpen(true)} aria-label='Open menu'>
            <Menu className='size-5' />
          </Button>
          <h1 className='text-lg font-bold'>Tack</h1>
        </div>

        <div className='flex items-center gap-1'>
          <Button variant='ghost' size='icon' onClick={triggerLogin}>
            <Search className='size-5' />
            <span className='sr-only'>Search</span>
          </Button>
          <Button variant='outline' size='sm' onClick={triggerLogin}>
            Sign In
          </Button>
        </div>
      </header>

      {/* Overlay */}
      {isOpen && <div className='fixed inset-0 z-40 bg-black/50 lg:hidden' onClick={() => setIsOpen(false)} aria-hidden='true' />}

      {/* Mobile Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-card shadow-lg transition-transform duration-300 ease-in-out lg:hidden',
          isOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className='absolute right-2 top-2'>
          <Button variant='ghost' size='icon' onClick={() => setIsOpen(false)} aria-label='Close menu'>
            <X className='size-5' />
          </Button>
        </div>

        <PublicSidebarContent onNavigate={() => setIsOpen(false)} />
      </aside>
    </>
  );
}
