'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Info, X } from 'lucide-react';
import { useMyProfile } from '@/lib/hooks/useProfile';
import { useAuthStore } from '@/lib/stores/authStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ProfileCompletionBanner() {
  const [dismissed, setDismissed] = useState(false);
  const { data: profile, isLoading } = useMyProfile();
  const user = useAuthStore((s) => s.user);

  if (dismissed || isLoading || !profile || user?.role === 'ADMIN') return null;

  const hasFaceImage = !!profile.faceImageUrl;
  const hasFashionInterests = profile.fashionInterests.length > 0;

  if (hasFaceImage && hasFashionInterests) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3 border-b bg-muted/50 px-4 py-3',
      )}
    >
      <div className="flex items-center gap-2 text-sm">
        <Info className="size-4 shrink-0 text-muted-foreground" />
        <p>
          To use intelligent fashion features, update your face image and style
          tags in{' '}
          <Button variant="link" size="sm" className="h-auto p-0" asChild>
            <Link href="/settings">settings</Link>
          </Button>
          .
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss banner"
      >
        <X />
      </Button>
    </div>
  );
}
