'use client';

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Loader2, SearchX } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import type { Stitch } from '@/lib/types/stitch';

interface SearchDropdownProps {
  results: Stitch[];
  isLoading: boolean;
  query: string;
  onSelect: () => void;
  className?: string;
}

export function SearchDropdown({ results, isLoading, query, onSelect, className }: SearchDropdownProps) {
  const hasQuery = query.trim().length >= 2;

  if (!hasQuery) return null;

  return (
    <div className={cn('absolute top-full left-0 z-50 mt-1 w-full overflow-hidden rounded-lg border bg-popover shadow-lg', className)}>
      {/* Loading */}
      {isLoading && (
        <div className='flex items-center justify-center gap-2 px-4 py-6 text-sm text-muted-foreground'>
          <Loader2 className='size-4 animate-spin' />
          Searching...
        </div>
      )}

      {/* No results */}
      {!isLoading && results.length === 0 && (
        <div className='flex flex-col items-center gap-1 px-4 py-6 text-center'>
          <SearchX className='size-5 text-muted-foreground' />
          <p className='text-sm text-muted-foreground'>No results for &ldquo;{query}&rdquo;</p>
        </div>
      )}

      {/* Results */}
      {!isLoading && results.length > 0 && (
        <ul className='max-h-80 overflow-y-auto py-1'>
          {results.map((stitch) => (
            <li key={stitch.id}>
              <Link href={`/stitches/${stitch.id}`} onClick={onSelect} className='flex gap-3 px-4 py-2.5 transition-colors hover:bg-accent'>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>{stitch.title}</p>
                  <p className='truncate text-xs text-muted-foreground'>
                    @{stitch.author.username} · {formatDistanceToNow(new Date(stitch.createdAt), { addSuffix: true })}
                  </p>
                </div>

                {stitch.imageUrls?.[0] && (
                  <div className='relative size-10 shrink-0 overflow-hidden rounded-md'>
                    <Image src={stitch.imageUrls[0]} alt={stitch.title} fill className='object-cover' sizes='40px' />
                  </div>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
