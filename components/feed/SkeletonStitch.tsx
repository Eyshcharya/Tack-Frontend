'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface SkeletonStitchProps {
  className?: string;
}

export function SkeletonStitch({ className }: SkeletonStitchProps) {
  return (
    <Card className={cn('', className)}>
      {/* Image Skeleton */}
      <CardContent className="p-0">
        <Skeleton className="aspect-[4/3] w-full rounded-b-none" />
      </CardContent>

      {/* Header Skeleton */}
      <CardHeader className="gap-3 border-b-0">
        <div className="flex items-center gap-3">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      </CardHeader>

      {/* Content Skeleton */}
      <CardContent className="space-y-4">
        {/* Title */}
        <Skeleton className="h-6 w-3/4" />

        {/* Content lines */}
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>

        {/* Tags */}
        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>

        {/* Reaction bar */}
        <div className="flex items-center gap-6">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-12" />
        </div>
      </CardContent>
    </Card>
  );
}
