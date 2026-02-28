'use client';

import * as React from 'react';
import { LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StitchCard } from '@/components/feed/StitchCard';
import { usePopularStitches } from '@/lib/hooks/useStitches';
import { useAuthGate } from './AuthGateContext';

export function PublicFeed() {
  const { triggerLogin } = useAuthGate();
  const { data: stitches, isLoading, error } = usePopularStitches();
  const sentinelRef = React.useRef<HTMLDivElement>(null);

  // Intersection observer to trigger login when user scrolls to the end
  React.useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          triggerLogin();
        }
      },
      { threshold: 0.5 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [triggerLogin, stitches]);

  if (isLoading) {
    return (
      <div className='mx-auto max-w-2xl space-y-6 p-6'>
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className='h-64 animate-pulse rounded-lg bg-muted' />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className='flex flex-col items-center justify-center gap-4 p-12 text-center'>
        <p className='text-muted-foreground'>Unable to load stitches right now.</p>
        <Button variant='outline' onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className='mx-auto max-w-2xl space-y-6 p-6'>
      {/* Page heading */}
      {/* <div>
        <h2 className='text-2xl font-bold'>Popular Stitches</h2>
        <p className='text-sm text-muted-foreground'>See what&apos;s trending in the community</p>
      </div> */}

      {/* Stitch cards with click interception */}
      {stitches?.map((stitch) => (
        <div
          key={stitch.id}
          onClickCapture={(e) => {
            // Allow the card to render normally but intercept all clicks
            const target = e.target as HTMLElement;
            // Allow the "Read more" / "Show less" toggle to still work visually
            // but block navigation and actions
            if (target.closest('a') || target.closest('button')) {
              e.preventDefault();
              e.stopPropagation();
              triggerLogin();
            }
          }}
        >
          <StitchCard stitch={stitch} />
        </div>
      ))}

      {/* Sign in banner / sentinel */}
      <div ref={sentinelRef} className='flex flex-col items-center gap-4 rounded-lg border border-dashed p-8 text-center'>
        <LogIn className='size-8 text-muted-foreground' />
        <div>
          <p className='text-lg font-semibold'>Want to see more?</p>
          <p className='text-sm text-muted-foreground'>Sign in to explore the full feed, react to stitches, and share your style.</p>
        </div>
        <Button onClick={triggerLogin}>Sign in to continue</Button>
      </div>
    </div>
  );
}
