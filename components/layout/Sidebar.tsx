'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, TrendingUp, Compass, Users, LayoutDashboard, ChevronLeft, ChevronRight, Menu, X, Search, Plus, BarChart3 } from 'lucide-react';
import { RiChatAiLine, RiProfileLine, RiDraftLine } from 'react-icons/ri';
import { IoSettingsOutline } from 'react-icons/io5';
import { MdSupportAgent } from 'react-icons/md';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Avatar } from '@/components/ui/avatar';
import { UserDropdown } from './UserDropdown';
import { NotificationDropdown } from './NotificationDropdown';
import { useAuthStore } from '@/lib/stores/authStore';
import { useUIStore } from '@/lib/stores/uiStore';
import { cn } from '@/lib/utils';
import { routes } from '@/config/routes';

const topNavLinks = [
  { href: routes.feed, label: 'Feed', icon: Home },
  { href: routes.popular, label: 'Popular', icon: TrendingUp },
  { href: routes.explore, label: 'Explore', icon: Compass },
];

const middleNavLinks = [
  { href: routes.stylist, label: 'Styling Assist', icon: RiChatAiLine },
  { href: 'fabric', label: 'Fabric', icon: RiProfileLine }, // Special case - needs username
  { href: routes.drafts, label: 'Drafts', icon: RiDraftLine },
];

const bottomNavLinks = [
  { href: routes.settings, label: 'Settings', icon: IoSettingsOutline },
  { href: routes.support, label: 'Support', icon: MdSupportAgent },
];

const adminNavLinks = [
  { href: routes.admin, label: 'Dashboard', icon: LayoutDashboard },
  { href: routes.adminUsers, label: 'Users', icon: Users },
  { href: routes.adminAnalytics, label: 'Analytics', icon: BarChart3 },
];

function SidebarContent({ onNavigate, isCollapsed }: { onNavigate?: () => void; isCollapsed?: boolean }) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const isActive = (href: string) => {
    if (href === 'fabric') {
      return pathname.startsWith('/fabric');
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const getHref = (href: string) => {
    if (href === 'fabric') {
      return routes.fabric(user?.username || 'me');
    }
    return href;
  };

  return (
    <>
      {isCollapsed && <div className='h-6' />}

      <Separator />

      {/* Top Navigation Links (with icons) */}
      <nav className='space-y-1 p-4'>
        {topNavLinks.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              title={isCollapsed ? link.label : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-colors',
                active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                isCollapsed && 'justify-center',
              )}
            >
              <Icon className='size-5 shrink-0' />
              {!isCollapsed && link.label}
            </Link>
          );
        })}
      </nav>

      <Separator />

      {/* Middle Navigation Links — hidden for admin */}
      {user?.role !== 'ADMIN' && (
        <>
          <nav className='space-y-1 p-4'>
            {middleNavLinks.map((link) => {
              const Icon = link.icon;
              const href = getHref(link.href);
              const active = isActive(link.href);

              return (
                <Link
                  key={link.href}
                  href={href}
                  onClick={onNavigate}
                  title={isCollapsed ? link.label : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-colors',
                    active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    isCollapsed && 'justify-center',
                  )}
                >
                  <Icon className='size-5 shrink-0' />
                  {!isCollapsed && link.label}
                </Link>
              );
            })}
          </nav>

          <Separator />
        </>
      )}

      {/* Bottom Navigation Links */}
      <nav className='space-y-1 p-4'>
        {user?.role === 'ADMIN' &&
          adminNavLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onNavigate}
                title={isCollapsed ? link.label : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-colors',
                  active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                  isCollapsed && 'justify-center',
                )}
              >
                <Icon className='size-5 shrink-0' />
                {!isCollapsed && link.label}
              </Link>
            );
          })}
        {bottomNavLinks.filter((link) => !(user?.role === 'ADMIN' && link.href === routes.support)).map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              title={isCollapsed ? link.label : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-colors',
                active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                isCollapsed && 'justify-center',
              )}
            >
              <Icon className='size-5 shrink-0' />
              {!isCollapsed && link.label}
            </Link>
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

export function Sidebar() {
  const isCollapsed = useUIStore((s) => s.isSidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  return (
    <aside
      className={cn(
        'relative hidden h-screen flex-col border-r bg-card transition-all duration-300 lg:flex',
        isCollapsed ? 'w-16' : 'w-64',
      )}
    >
      <SidebarContent isCollapsed={isCollapsed} />

      {/* Collapse Toggle Button */}
      <button
        type='button'
        onClick={toggleSidebar}
        className='absolute -right-3 top-20 z-10 flex size-6 items-center justify-center rounded-full border bg-card shadow-sm hover:bg-accent'
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {isCollapsed ? <ChevronRight className='size-4' /> : <ChevronLeft className='size-4' />}
      </button>
    </aside>
  );
}

export function MobileHeader() {
  const [isOpen, setIsOpen] = React.useState(false);
  const pathname = usePathname();
  const openCreateModal = useUIStore((s) => s.openCreateModal);
  const user = useAuthStore((s) => s.user);

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : user?.username?.slice(0, 2).toUpperCase() || '?';

  // Close sidebar on route change
  React.useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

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
          <Button variant='ghost' size='icon'>
            <Search className='size-5' />
            <span className='sr-only'>Search</span>
          </Button>
          <Button variant='ghost' size='icon' onClick={openCreateModal}>
            <Plus className='size-5' />
            <span className='sr-only'>Create</span>
          </Button>
          <NotificationDropdown />
          <button type='button' className='rounded-full'>
            <Avatar src={user?.avatarUrl} alt={user?.displayName || user?.username || 'User'} initials={initials} size='sm' />
          </button>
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
        {/* Close Button */}
        <div className='absolute right-2 top-2'>
          <Button variant='ghost' size='icon' onClick={() => setIsOpen(false)} aria-label='Close menu'>
            <X className='size-5' />
          </Button>
        </div>

        <SidebarContent onNavigate={() => setIsOpen(false)} />
      </aside>
    </>
  );
}
