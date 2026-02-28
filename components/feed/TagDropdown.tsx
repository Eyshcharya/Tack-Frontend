'use client';

import * as React from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { StitchTag } from '@/lib/types/stitch';

// Predefined color palette for tags - cycles through these colors
const TAG_COLORS = [
  { bg: 'bg-rose-100 dark:bg-rose-900/30', text: 'text-rose-700 dark:text-rose-300', border: 'border-rose-200 dark:border-rose-800' },
  { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-700 dark:text-blue-300', border: 'border-blue-200 dark:border-blue-800' },
  { bg: 'bg-emerald-100 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-300', border: 'border-emerald-200 dark:border-emerald-800' },
  { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800' },
  { bg: 'bg-violet-100 dark:bg-violet-900/30', text: 'text-violet-700 dark:text-violet-300', border: 'border-violet-200 dark:border-violet-800' },
  { bg: 'bg-cyan-100 dark:bg-cyan-900/30', text: 'text-cyan-700 dark:text-cyan-300', border: 'border-cyan-200 dark:border-cyan-800' },
  { bg: 'bg-pink-100 dark:bg-pink-900/30', text: 'text-pink-700 dark:text-pink-300', border: 'border-pink-200 dark:border-pink-800' },
  { bg: 'bg-lime-100 dark:bg-lime-900/30', text: 'text-lime-700 dark:text-lime-300', border: 'border-lime-200 dark:border-lime-800' },
  { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-300', border: 'border-orange-200 dark:border-orange-800' },
  { bg: 'bg-indigo-100 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-300', border: 'border-indigo-200 dark:border-indigo-800' },
] as const;

// Get consistent color for a tag based on its name (hash-based)
function getTagColor(tagName: string) {
  let hash = 0;
  for (let i = 0; i < tagName.length; i++) {
    hash = tagName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % TAG_COLORS.length;
  return TAG_COLORS[index];
}

interface TagDropdownProps {
  availableTags: StitchTag[];
  selectedTagIds: string[];
  onTagsChange: (tagIds: string[]) => void;
  maxTags?: number;
  minTags?: number;
  isLoading?: boolean;
  className?: string;
  hasError?: boolean;
  error?: string;
}

export function TagDropdown({
  availableTags,
  selectedTagIds,
  onTagsChange,
  maxTags = 3,
  minTags = 0,
  isLoading = false,
  className,
  hasError = false,
  error,
}: TagDropdownProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Get selected tags with full details
  const selectedTags = React.useMemo(() => {
    return availableTags.filter((tag) => selectedTagIds.includes(tag.id));
  }, [availableTags, selectedTagIds]);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter tags based on search query
  const filteredTags = React.useMemo(() => {
    if (!searchQuery.trim()) return availableTags;
    const query = searchQuery.toLowerCase();
    return availableTags.filter((tag) => tag.name.toLowerCase().includes(query));
  }, [availableTags, searchQuery]);

  const handleToggleTag = (tagId: string) => {
    if (selectedTagIds.includes(tagId)) {
      onTagsChange(selectedTagIds.filter((id) => id !== tagId));
    } else if (selectedTagIds.length < maxTags) {
      onTagsChange([...selectedTagIds, tagId]);
    }
  };

  const handleRemoveTag = (tagId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onTagsChange(selectedTagIds.filter((id) => id !== tagId));
  };

  const atMaxTags = selectedTagIds.length >= maxTags;

  return (
    <div className={cn('space-y-3', className)} ref={dropdownRef}>
      {/* Selected Tags */}
      {selectedTags.length > 0 && (
        <div className='flex mt-2 flex-wrap gap-2'>
          {selectedTags.map((tag) => {
            const color = getTagColor(tag.name);
            return (
              <Badge key={tag.id} className={cn('gap-1.5 pr-1.5 border', color.bg, color.text, color.border)}>
                {tag.name}
                <button
                  type='button'
                  onClick={(e) => handleRemoveTag(tag.id, e)}
                  className='hover:bg-black/10 dark:hover:bg-white/10 rounded-full p-0.5 transition-colors'
                  aria-label={`Remove ${tag.name} tag`}
                >
                  <X className='size-3' />
                </button>
              </Badge>
            );
          })}
        </div>
      )}

      {/* Dropdown Trigger */}
      <div className='relative'>
        <Button
          type='button'
          variant='outline'
          onClick={() => setIsOpen(!isOpen)}
          disabled={atMaxTags && !isOpen}
          className={cn('w-full justify-between', hasError && 'border-destructive')}
        >
          <span className='text-muted-foreground'>{atMaxTags ? `Maximum ${maxTags} tags reached` : 'Select tags...'}</span>
          <ChevronDown className={cn('size-4 transition-transform', isOpen && 'rotate-180')} />
        </Button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className='absolute top-full z-50 mt-1 w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-lg'>
            {/* Search Input */}
            <div className='border-b p-2'>
              <input
                type='text'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search tags...'
                className='w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring'
                autoFocus
              />
            </div>

            {/* Tags List */}
            <div className='max-h-60 overflow-y-auto p-1'>
              {isLoading ? (
                <div className='px-3 py-6 text-center text-sm text-muted-foreground'>Loading tags...</div>
              ) : filteredTags.length === 0 ? (
                <div className='px-3 py-6 text-center text-sm text-muted-foreground'>{searchQuery ? 'No tags found' : 'No tags available'}</div>
              ) : (
                filteredTags.map((tag) => {
                  const isSelected = selectedTagIds.includes(tag.id);
                  const isDisabled = atMaxTags && !isSelected;
                  const color = getTagColor(tag.name);

                  return (
                    <button
                      key={tag.id}
                      type='button'
                      onClick={() => handleToggleTag(tag.id)}
                      disabled={isDisabled}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm transition-colors',
                        'hover:bg-accent hover:text-accent-foreground',
                        isDisabled && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      {/* Color indicator */}
                      <span className={cn('size-3 rounded-full border', color.bg, color.border)} />

                      {/* Tag name */}
                      <span className='flex-1 text-left'>{tag.name}</span>

                      {/* Use count */}
                      {/* <span className='text-xs text-muted-foreground'>
                        {tag.useCount} {tag.useCount === 1 ? 'use' : 'uses'}
                      </span> */}

                      {/* Check mark for selected */}
                      {isSelected && <Check className='size-4 text-primary' />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Helper Text */}
      <p className={cn('text-xs', !!error ? 'text-destructive' : 'text-muted-foreground')}>{error}</p>
    </div>
  );
}

export { getTagColor, TAG_COLORS };
