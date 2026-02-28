'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { useAuthStore } from '@/lib/stores/authStore';
import { useLogout } from '@/lib/hooks/useAuth';

export function UserDropdown() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { logout } = useLogout();

  const handleSignOut = () => {
    logout();
    router.push('/login');
  };

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : user?.username?.slice(0, 2).toUpperCase() || '?';

  return (
    <DropdownMenu
      trigger={
        <Avatar src={user?.avatarUrl} alt={user?.displayName || user?.username || 'User'} initials={initials} className='border h-9 w-9 mt-1.25!' />
      }
      align='right'
    >
      <div className='px-3 py-2 min-w-70'>
        <div className='flex items-center gap-3'>
          <Avatar
            src={user?.avatarUrl}
            alt={user?.displayName || user?.username || 'User'}
            initials={initials}
            size='md'
            className='border h-12 w-12 mt-1'
          />
          <div className='flex flex-col'>
            <div className='flex gap-1.5 items-center flex-wrap'>
              <span className='text-base font-medium'>{user?.displayName || user?.username}</span>
              <span className='text-sm text-muted-foreground'>@{user?.username}</span>
            </div>
            <span className='text-sm'>{user?.email}</span>
          </div>
        </div>
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={handleSignOut} className='' variant='destructive'>
        <LogOut className='ml-1.5 size-4' />
        Sign Out
      </DropdownMenuItem>
    </DropdownMenu>
  );
}
