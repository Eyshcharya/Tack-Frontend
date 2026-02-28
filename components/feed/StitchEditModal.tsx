'use client';

import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Image as ImageIcon, X, Loader2, GlobeIcon, Send } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TagDropdown } from './TagDropdown';
import { useUpdateStitch } from '@/lib/hooks/useStitches';
import { useTags } from '@/lib/hooks/useTags';
import { cn } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import type { Stitch } from '@/lib/types/stitch';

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

interface StitchEditModalProps {
  stitch: Stitch;
  isOpen: boolean;
  onClose: () => void;
}

export function StitchEditModal({ stitch, isOpen, onClose }: StitchEditModalProps) {
  const [existingImages, setExistingImages] = React.useState<string[]>(stitch.imageUrls || []);
  const [newFiles, setNewFiles] = React.useState<File[]>([]);
  const [newPreviews, setNewPreviews] = React.useState<string[]>([]);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const { mutateAsync: updateStitch, isPending: isUpdating } = useUpdateStitch(stitch.id);
  const { data: availableTags = [], isLoading: isLoadingTags } = useTags();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    control,
    formState: { errors },
  } = useForm<StitchFormData>({
    resolver: zodResolver(stitchSchema),
    defaultValues: {
      title: stitch.title,
      content: stitch.content,
      tagIds: stitch.tags?.map((t) => t.id) || [],
      isDraft: stitch.isDraft || false,
    },
  });


  // Reset form when stitch changes or modal opens
  React.useEffect(() => {
    if (isOpen) {
      reset({
        title: stitch.title,
        content: stitch.content,
        tagIds: stitch.tags?.map((t) => t.id) || [],
        isDraft: stitch.isDraft || false,
      });
      setExistingImages(stitch.imageUrls || []);
      setNewFiles([]);
      setNewPreviews([]);
    }
  }, [isOpen, stitch, reset]);

  // Handle escape key and body scroll
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const titleLength = watch('title')?.length || 0;
  const contentLength = watch('content')?.length || 0;
  const totalImages = existingImages.length + newFiles.length;
  const isSubmitting = isUpdating;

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

  const isDuplicateFile = (file: File, existingFiles: File[]): boolean => {
    return existingFiles.some(
      (existing) => existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified,
    );
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (totalImages + files.length > MAX_IMAGES) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const validFiles = files.filter(validateFile);

    // Filter out duplicates
    const newFilesToAdd = validFiles.filter((file) => {
      if (isDuplicateFile(file, newFiles)) {
        toast.error(`${file.name} has already been added`);
        return false;
      }
      return true;
    });

    if (newFilesToAdd.length > 0) {
      setNewFiles((prev) => [...prev, ...newFilesToAdd]);

      // Generate previews
      newFilesToAdd.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setNewPreviews((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };;

  const handleRemoveExistingImage = (index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveNewImage = (index: number) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const publishOnSubmitRef = React.useRef(false);

  const onSubmit = async (data: StitchFormData) => {
    try {
      const shouldPublish = publishOnSubmitRef.current;
      publishOnSubmitRef.current = false;

      // Update stitch with images as FormData
      await updateStitch({
        title: data.title,
        content: data.content,
        imageUrls: existingImages.length > 0 ? existingImages : undefined,
        images: newFiles.length > 0 ? newFiles : undefined,
        tagIds: data.tagIds,
        isDraft: shouldPublish ? false : data.isDraft,
      });

      onClose();
    } catch (error) {
      // Error handled by mutation
      console.error('Failed to update stitch:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4' onClick={() => !isSubmitting && onClose()}>
      <div
        className={cn(
          'bg-card relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border p-6 shadow-lg',
          'animate-in fade-in-0 zoom-in-95',
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className='mb-6 flex items-center justify-between'>
          <h2 className='text-xl font-semibold'>Edit Stitch</h2>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className='text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50'
            aria-label='Close modal'
          >
            <X className='size-5' />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          {/* Title Input */}
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <label htmlFor='edit-title' className='text-sm font-medium'>
                Title <span className='text-destructive'>*</span>
              </label>
              <span className='text-muted-foreground text-xs'>{titleLength}/200</span>
            </div>
            <Input id='edit-title' {...register('title')} placeholder='Give your stitch a title' aria-invalid={!!errors.title} />
            {errors.title && <p className='text-destructive text-xs'>{errors.title.message}</p>}
          </div>

          {/* Content Textarea */}
          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <label htmlFor='edit-content' className='text-sm font-medium'>
                Content <span className='text-destructive'>*</span>
              </label>
              <span className='text-muted-foreground text-xs'>{contentLength}/2000</span>
            </div>
            <Textarea
              id='edit-content'
              {...register('content')}
              placeholder='Share your style inspiration...'
              rows={5}
              aria-invalid={!!errors.content}
            />
            {errors.content && <p className='text-destructive text-xs'>{errors.content.message}</p>}
          </div>

          {/* Image Management */}
          <div className='space-y-2'>
            <label className='text-sm font-medium'>Images (max {MAX_IMAGES})</label>

            {/* Existing Images */}
            {(existingImages.length > 0 || newPreviews.length > 0) && (
              <div className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
                {existingImages.map((url, index) => (
                  <div key={`existing-${index}`} className='group relative aspect-square overflow-hidden rounded-lg'>
                    <Image src={url} alt={`Image ${index + 1}`} fill className='object-cover' />
                    <button
                      type='button'
                      onClick={() => handleRemoveExistingImage(index)}
                      className='absolute right-1 top-1 rounded-full bg-black/50 p-1 opacity-0 transition-opacity group-hover:opacity-100'
                      aria-label='Remove image'
                    >
                      <X className='size-4 text-white' />
                    </button>
                  </div>
                ))}
                {newPreviews.map((preview, index) => (
                  <div key={`new-${index}`} className='group relative aspect-square overflow-hidden rounded-lg'>
                    <Image src={preview} alt={`New image ${index + 1}`} fill className='object-cover' />
                    <div className='absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground'>New</div>
                    <button
                      type='button'
                      onClick={() => handleRemoveNewImage(index)}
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
            {totalImages < MAX_IMAGES && (
              <Button type='button' variant='outline' onClick={() => fileInputRef.current?.click()} disabled={isSubmitting}>
                <ImageIcon />
                Add Images
              </Button>
            )}

            <input ref={fileInputRef} type='file' accept={ACCEPTED_IMAGE_TYPES.join(',')} multiple onChange={handleFileSelect} className='hidden' />
          </div>

          {/* Tag Input */}
          <div className='flex flex-col gap-2'>
            <label className='text-sm font-medium'>
              Tags <span className='text-destructive'>*</span>
            </label>
            <Controller
              name='tagIds'
              control={control}
              render={({ field, fieldState: { error } }) => (
                <TagDropdown
                  availableTags={availableTags}
                  selectedTagIds={field.value}
                  onTagsChange={(ids) => field.onChange(ids)}
                  isLoading={isLoadingTags}
                  maxTags={3}
                  minTags={1}
                  error={error?.message}
                />
              )}
            />
          </div>

          {/* Actions */}
          <div className='flex justify-end gap-2 pt-2'>
            {!stitch.isDraft && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className='text-sm flex items-center border px-3 py-1.75 rounded-md text-muted-foreground self-center cursor-default'>
                      <GlobeIcon className='mr-1' size={16} />
                      Public
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>The post is visible publicly</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            <Button type='button' variant='outline' onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            {stitch.isDraft ? (
              <>
                <Button type='submit' variant='outline' disabled={isSubmitting}>
                  {isSubmitting && !publishOnSubmitRef.current && <Loader2 className='animate-spin' />}
                  Save Draft
                </Button>
                <Button
                  type='submit'
                  disabled={isSubmitting}
                  onClick={() => { publishOnSubmitRef.current = true; }}
                >
                  {isSubmitting && publishOnSubmitRef.current && <Loader2 className='animate-spin' />}
                  <Send className='size-4' />
                  Publish
                </Button>
              </>
            ) : (
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting && <Loader2 className='animate-spin' />}
                Save Changes
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
