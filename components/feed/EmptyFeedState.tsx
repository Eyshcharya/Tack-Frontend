'use client';

import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyFeedStateProps {
  className?: string;
}

export function EmptyFeedState({ className }: EmptyFeedStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center',
        className
      )}
    >
      <div className="bg-primary/10 text-primary mb-4 flex size-16 items-center justify-center rounded-full">
        <Sparkles className="size-8" />
      </div>
      <h3 className="mb-2 text-xl font-semibold">No stitches yet</h3>
      <p className="text-muted-foreground mb-6 max-w-sm text-sm">
        Be the first to share your style! Create a stitch to showcase your fashion inspiration and
        connect with the community.
      </p>
    </div>
  );
}
