'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Image as ImageIcon, X, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { TagDropdown } from './TagDropdown';
import { useCreateStitch } from '@/lib/hooks/useStitches';
import { useTags } from '@/lib/hooks/useTags';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGES = 4;

const stitchSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be 200 characters or less'),
  content: z.string().min(1, 'Content is required').max(2000, 'Content must be 2000 characters or less'),
  tagIds: z.array(z.string()).min(1, 'Please select at least 1 tag').max(3, 'Maximum 3 tags allowed'),
  isDraft: z.boolean(),
});

type StitchFormData = z.infer<typeof stitchSchema>;

interface StitchComposerProps {
  className?: string;
}

export function StitchComposer({ className }: StitchComposerProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = React.useState<string[]>([]);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const { mutateAsync: createStitch, isPending: isCreating } = useCreateStitch();
  const { data: availableTags = [], isLoading: isLoadingTags } = useTags();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<StitchFormData>({
    resolver: zodResolver(stitchSchema),
    defaultValues: {
      title: '',
      content: '',
      tagIds: [],
      isDraft: false,
    },
  });

  const tagIds = watch('tagIds');

  const titleLength = watch('title')?.length || 0;
  const contentLength = watch('content')?.length || 0;

  const isSubmitting = isCreating;

  const validateFile = (file: File): boolean => {
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error(`${file.name} is not a valid image type`);
      return false;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error(`${file.name} exceeds 5MB limit`);
      return false;
    }

    return true;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (selectedFiles.length + files.length > MAX_IMAGES) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const validFiles = files.filter(validateFile);

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);

      // Generate previews
      validFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: StitchFormData) => {
    try {
      // Create stitch with images as FormData
      await createStitch({
        title: data.title,
        content: data.content,
        images: selectedFiles.length > 0 ? selectedFiles : undefined,
        tagIds: data.tagIds,
        isDraft: data.isDraft,
      });

      // Reset form
      reset();
      setSelectedFiles([]);
      setImagePreviews([]);
      setIsExpanded(false);
    } catch (error) {
      // Error handled by mutation
      console.error('Failed to create stitch:', error);
    }
  };

  return (
    <Card className={cn('', className)}>
      <CardHeader className='cursor-pointer transition-colors hover:bg-accent/50' onClick={() => !isSubmitting && setIsExpanded(!isExpanded)}>
        <div className='flex items-center justify-between'>
          <CardTitle className='text-base'>Create a Stitch</CardTitle>
          <button type='button' className='text-muted-foreground'>
            {isExpanded ? <ChevronUp className='size-5' /> : <ChevronDown className='size-5' />}
          </button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
            {/* Title Input */}
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <label htmlFor='title' className='text-sm font-medium'>
                  Title <span className='text-destructive'>*</span>
                </label>
                <span className='text-muted-foreground text-xs'>{titleLength}/200</span>
              </div>
              <Input id='title' {...register('title')} placeholder='Give your stitch a title' aria-invalid={!!errors.title} />
              {errors.title && <p className='text-destructive text-xs'>{errors.title.message}</p>}
            </div>

            {/* Content Textarea */}
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <label htmlFor='content' className='text-sm font-medium'>
                  Content <span className='text-destructive'>*</span>
                </label>
                <span className='text-muted-foreground text-xs'>{contentLength}/2000</span>
              </div>
              <Textarea
                id='content'
                {...register('content')}
                placeholder='Share your style inspiration...'
                rows={5}
                aria-invalid={!!errors.content}
              />
              {errors.content && <p className='text-destructive text-xs'>{errors.content.message}</p>}
            </div>

            {/* Image Upload */}
            <div className='space-y-2'>
              <label className='text-sm font-medium'>Images (Optional, max {MAX_IMAGES})</label>

              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className='group relative aspect-square overflow-hidden rounded-lg'>
                      <Image src={preview} alt={`Preview ${index + 1}`} fill className='object-cover' />
                      <button
                        type='button'
                        onClick={() => handleRemoveImage(index)}
                        className='absolute right-1 top-1 rounded-full bg-black/50 p-1 opacity-0 transition-opacity group-hover:opacity-100'
                        aria-label='Remove image'
                      >
                        <X className='size-4 text-white' />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Button */}
              {selectedFiles.length < MAX_IMAGES && (
                <Button type='button' variant='outline' onClick={() => fileInputRef.current?.click()} disabled={isSubmitting}>
                  <ImageIcon />
                  Add Images
                </Button>
              )}

              <input ref={fileInputRef} type='file' accept={ACCEPTED_IMAGE_TYPES.join(',')} multiple onChange={handleFileSelect} className='hidden' />
            </div>

            {/* Tag Input */}
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Tags <span className='text-destructive'>*</span> <span className='text-muted-foreground font-normal'>(1-3 required)</span>
              </label>
              <TagDropdown
                availableTags={availableTags}
                selectedTagIds={tagIds}
                onTagsChange={(ids) => setValue('tagIds', ids, { shouldValidate: true })}
                isLoading={isLoadingTags}
                maxTags={3}
                minTags={1}
                hasError={!!errors.tagIds}
              />
              {errors.tagIds && <p className='text-destructive text-xs'>{errors.tagIds.message}</p>}
            </div>

            {/* Save as Draft Checkbox */}
            <div className='flex items-center gap-2'>
              <input
                type='checkbox'
                id='isDraft'
                {...register('isDraft')}
                disabled={isSubmitting}
                className='size-4 rounded border-input accent-primary'
              />
              <label htmlFor='isDraft' className='text-sm text-muted-foreground cursor-pointer'>
                Save as draft
              </label>
            </div>

            {!watch('isDraft') && (
              <p className='text-xs text-muted-foreground'>
                By publishing this stitch, I acknowledge that this content will be publicly visible.
              </p>
            )}

            {/* Action Buttons */}
            <div className='flex justify-end gap-2 pt-2'>
              <Button
                type='button'
                variant='outline'
                onClick={() => {
                  reset();
                  setSelectedFiles([]);
                  setImagePreviews([]);
                  setIsExpanded(false);
                }}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting && <Loader2 className='animate-spin' />}
                {isSubmitting ? (watch('isDraft') ? 'Saving...' : 'Publishing...') : watch('isDraft') ? 'Save Draft' : 'Publish Stitch'}
              </Button>
            </div>
          </form>
        </CardContent>
      )}
    </Card>
  );
}
