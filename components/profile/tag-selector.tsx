'use client';

import { cn } from '@/lib/utils';
import { FASHION_INTERESTS, type FashionInterest } from '@/lib/types/profile';
import content from '@/lib/content/profile.json';

interface TagSelectorProps {
  value: FashionInterest[];
  onChange: (value: FashionInterest[]) => void;
  max?: number;
}

const labels = content.fashionInterestLabels as Record<FashionInterest, string>;

export function TagSelector({ value = [], onChange, max = 5 }: TagSelectorProps) {
  function toggle(interest: FashionInterest) {
    if (value.includes(interest)) {
      onChange(value.filter((v) => v !== interest));
    } else if (value.length < max) {
      onChange([...value, interest]);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {FASHION_INTERESTS.map((interest) => {
        const selected = value.includes(interest);
        return (
          <button
            key={interest}
            type="button"
            onClick={() => toggle(interest)}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              selected
                ? 'bg-primary text-primary-foreground'
                : 'bg-background border border-border text-foreground hover:bg-accent hover:text-accent-foreground',
              !selected && value.length >= max && 'opacity-50 cursor-not-allowed',
            )}
            disabled={!selected && value.length >= max}
          >
            {labels[interest]}
          </button>
        );
      })}
    </div>
  );
}
