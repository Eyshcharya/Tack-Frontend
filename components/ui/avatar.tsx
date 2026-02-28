import * as React from 'react';
import Image from 'next/image';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const avatarVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted',
  {
    variants: {
      size: {
        sm: 'size-8 text-xs',
        md: 'size-10 text-sm',
        lg: 'size-14 text-base',
        xl: 'size-20 text-lg',
        '2xl': 'size-28 text-2xl',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

interface AvatarProps extends VariantProps<typeof avatarVariants> {
  src?: string | null;
  alt?: string;
  initials?: string;
  className?: string;
}

function Avatar({ src, alt = '', initials, size, className }: AvatarProps) {
  return (
    <span className={cn(avatarVariants({ size }), className)}>
      {src ? (
        <Image src={src} alt={alt} fill className="object-cover" />
      ) : (
        <span className="font-medium text-muted-foreground select-none">
          {initials || '?'}
        </span>
      )}
    </span>
  );
}

export { Avatar, avatarVariants };
