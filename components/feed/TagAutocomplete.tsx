'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { StitchTag } from '@/lib/types/stitch';

interface TagAutocompleteProps {
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  suggestions?: StitchTag[];
  maxTags?: number;
  className?: string;
}

export function TagAutocomplete({
  selectedTags,
  onTagsChange,
  suggestions = [],
  maxTags = 10,
  className,
}: TagAutocompleteProps) {
  const [inputValue, setInputValue] = React.useState('');
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [focusedIndex, setFocusedIndex] = React.useState(-1);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Filter suggestions based on input
  const filteredSuggestions = React.useMemo(() => {
    if (!inputValue.trim()) return [];

    const query = inputValue.toLowerCase();
    return suggestions
      .filter((tag) =>
        tag.name.toLowerCase().includes(query) &&
        !selectedTags.includes(tag.name)
      )
      .slice(0, 5);
  }, [inputValue, suggestions, selectedTags]);

  const handleAddTag = (tagName: string) => {
    const trimmedTag = tagName.trim();

    if (!trimmedTag) return;
    if (selectedTags.length >= maxTags) return;
    if (selectedTags.includes(trimmedTag)) return;

    onTagsChange([...selectedTags, trimmedTag]);
    setInputValue('');
    setShowSuggestions(false);
    setFocusedIndex(-1);
    inputRef.current?.focus();
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onTagsChange(selectedTags.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Enter or comma: add tag
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();

      // If suggestion is focused, use it
      if (focusedIndex >= 0 && filteredSuggestions[focusedIndex]) {
        handleAddTag(filteredSuggestions[focusedIndex].name);
      } else if (inputValue.trim()) {
        // Otherwise, add the input value as new tag
        handleAddTag(inputValue);
      }
    }

    // Backspace: remove last tag if input is empty
    if (e.key === 'Backspace' && !inputValue && selectedTags.length > 0) {
      handleRemoveTag(selectedTags[selectedTags.length - 1]);
    }

    // Arrow navigation
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) =>
        Math.min(prev + 1, filteredSuggestions.length - 1)
      );
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => Math.max(prev - 1, -1));
    }

    // Escape: close suggestions
    if (e.key === 'Escape') {
      setShowSuggestions(false);
      setFocusedIndex(-1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setShowSuggestions(value.length > 0);
    setFocusedIndex(-1);
  };

  const atMaxTags = selectedTags.length >= maxTags;

  return (
    <div className={cn('space-y-3', className)}>
      {/* Selected Tags */}
      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedTags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="gap-1.5 pr-1.5"
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="hover:bg-muted rounded-full p-0.5 transition-colors"
                aria-label={`Remove ${tag} tag`}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Input with Autocomplete */}
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(inputValue.length > 0)}
          onBlur={() => {
            // Delay to allow click on suggestion
            setTimeout(() => setShowSuggestions(false), 200);
          }}
          placeholder={
            atMaxTags
              ? `Maximum ${maxTags} tags reached`
              : 'Add tags (press Enter or comma)'
          }
          disabled={atMaxTags}
          className="w-full"
        />

        {/* Suggestions Dropdown */}
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="bg-popover text-popover-foreground absolute top-full z-10 mt-1 w-full overflow-hidden rounded-md border shadow-lg">
            {filteredSuggestions.map((tag, index) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => handleAddTag(tag.name)}
                className={cn(
                  'flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors',
                  'hover:bg-accent hover:text-accent-foreground',
                  focusedIndex === index && 'bg-accent text-accent-foreground'
                )}
              >
                <span>{tag.name}</span>
                <span className="text-muted-foreground text-xs">
                  {tag.useCount} {tag.useCount === 1 ? 'use' : 'uses'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Helper Text */}
      <p className="text-muted-foreground text-xs">
        {selectedTags.length}/{maxTags} tags
        {!atMaxTags && ' · Press Enter or comma to add tags'}
      </p>
    </div>
  );
}
