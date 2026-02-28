'use client';

import Link from 'next/link';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthGate } from './AuthGateContext';
import { cn } from '@/lib/utils';
import { routes } from '@/config/routes';
import { useRouter } from 'next/navigation';

interface PublicNavbarProps {
  className?: string;
}

export function PublicNavbar({ className }: PublicNavbarProps) {
  const { triggerLogin } = useAuthGate();
  const router = useRouter();

  return (
    <header className={cn('sticky top-0 z-40 flex h-18 items-center border-b bg-card px-4', className)}>
      <div className='flex w-full items-center relative'>
        {/* Left: Logo */}
        <div className='py-6 pl-1'>
          <Link href={routes.home} className='inline-block'>
            <h1 className='text-4xl font-bold tracking-tight'>Tack</h1>
          </Link>
        </div>

        {/* Center: Search bar (triggers login) */}
        <div className='mx-4 hidden flex-1 absolute left-[38%] md:flex w-full max-w-md xl:max-w-lg'>
          <div className='w-full' onClick={triggerLogin}>
            <Search className='absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              type='search'
              placeholder='Find anything'
              className='w-full cursor-pointer pl-9'
              readOnly
              onFocus={(e) => {
                e.target.blur();
                triggerLogin();
              }}
            />
          </div>
        </div>
      </div>

      {/* Right: Auth Actions */}
      <div className='flex items-center gap-2'>
        <Button variant='ghost' size='icon' className='md:hidden' onClick={triggerLogin}>
          <Search className='size-5' />
          <span className='sr-only'>Search</span>
        </Button>

        <Button variant='outline' onClick={triggerLogin}>
          Sign In
        </Button>
        <Button onClick={() => router.push(routes.register)}>Sign Up</Button>
      </div>
    </header>
  );
}
