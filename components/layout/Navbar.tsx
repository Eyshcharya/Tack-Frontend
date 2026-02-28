'use client';

import * as React from 'react';
import Link from 'next/link';
import { Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchDropdown } from './SearchDropdown';
import { UserDropdown } from './UserDropdown';
import { NotificationDropdown } from './NotificationDropdown';
import { useUIStore } from '@/lib/stores/uiStore';
import { useSearchStitches } from '@/lib/hooks/useStitches';
import { routes } from '@/config/routes';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/lib/stores/authStore';

interface NavbarProps {
  className?: string;
}

export function Navbar({ className }: NavbarProps) {
  const openCreateModal = useUIStore((s) => s.openCreateModal);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [debouncedQuery, setDebouncedQuery] = React.useState('');
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLDivElement>(null);
  const currentUser = useAuthStore((s) => s.user);
  // Debounce search input
  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading } = useSearchStitches(debouncedQuery);

  // Close dropdown on click outside
  React.useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = () => {
    setIsDropdownOpen(false);
    setSearchQuery('');
  };

  return (
    <header className={cn('sticky top-0 z-40 flex h-18 items-center border-b bg-card px-4', className)}>
      <div className='flex items-center w-full relative'>
        {/* Left: Logo */}
        <div className='py-6 pl-1'>
          <Link href={routes.feed} className='inline-block'>
            <h1 className='text-4xl font-bold tracking-tight'>Tack</h1>
          </Link>
          {/* <p className='text-muted-foreground text-sm'>Stitch your style</p> */}
        </div>

        {/* Center: Search bar */}
        <div ref={searchRef} className='mx-4 hidden flex-1 absolute left-[38%] md:flex w-full max-w-md xl:max-w-lg'>
          <div className='relative w-full'>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              type='search'
              placeholder='Find anything'
              className='w-full pl-9'
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsDropdownOpen(true);
              }}
              onFocus={() => setIsDropdownOpen(true)}
            />
            {isDropdownOpen && <SearchDropdown results={data?.data || []} isLoading={isLoading} query={debouncedQuery} onSelect={handleSelect} />}
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className='flex items-center justify-between gap-2'>
        {/* Mobile search icon */}
        <Button variant='ghost' size='icon' className='md:hidden'>
          <Search className='size-5' />
          <span className='sr-only'>Search</span>
        </Button>

        {/* Create button */}
        {currentUser?.role !== 'ADMIN' && (
          <Button onClick={openCreateModal} size='default' className='gap-1 px-4!'>
            <Plus className='size-4' />
            <span className='hidden sm:inline'>Create</span>
          </Button>
        )}

        {/* Notifications */}
        <NotificationDropdown />

        {/* User menu */}
        <UserDropdown />
      </div>
    </header>
  );
}
