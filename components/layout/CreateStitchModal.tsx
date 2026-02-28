'use client';

import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Image as ImageIcon, X, Loader2, GlobeIcon } from 'lucide-react';
import Image from 'next/image';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TagDropdown } from '@/components/feed/TagDropdown';
import { useCreateStitch } from '@/lib/hooks/useStitches';
import { useTags } from '@/lib/hooks/useTags';
import { useUIStore } from '@/lib/stores/uiStore';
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

export function CreateStitchModal() {
  const isOpen = useUIStore((s) => s.isCreateModalOpen);
  const closeModal = useUIStore((s) => s.closeCreateModal);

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
    control,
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

  // Prevent body scroll when modal is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting) {
        closeModal();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, isSubmitting, closeModal]);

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
      (existing) => existing.name === file.name && existing.size === file.size && existing.lastModified === file.lastModified
    );
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (selectedFiles.length + files.length > MAX_IMAGES) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const validFiles = files.filter(validateFile);

    // Filter out duplicates
    const newFiles = validFiles.filter((file) => {
      if (isDuplicateFile(file, selectedFiles)) {
        toast.error(`${file.name} has already been added`);
        return false;
      }
      return true;
    });

    if (newFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...newFiles]);

      // Generate previews
      newFiles.forEach((file) => {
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

  const resetForm = () => {
    reset();
    setSelectedFiles([]);
    setImagePreviews([]);
  };

  const handleClose = () => {
    if (!isSubmitting) {
      resetForm();
      closeModal();
    }
  };

  const onSubmit = async (data: StitchFormData) => {
    try {
      await createStitch({
        title: data.title,
        content: data.content,
        images: selectedFiles.length > 0 ? selectedFiles : undefined,
        tagIds: data.tagIds,
        isDraft: data.isDraft,
      });

      resetForm();
      closeModal();
    } catch (error) {
      console.error('Failed to create stitch:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center'>
      {/* Backdrop */}
      <div className='absolute inset-0 bg-black/50' onClick={handleClose} aria-hidden='true' />

      {/* Modal */}
      <div className='relative z-50 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg bg-card shadow-lg mx-4'>
        {/* Header */}
        <div className='sticky top-0 z-10 flex items-center justify-between border-b bg-card px-6 py-4'>
          <h2 className='text-lg font-semibold'>Create a Stitch</h2>
          <Button variant='ghost' size='icon' onClick={handleClose} disabled={isSubmitting} aria-label='Close'>
            <X className='size-5' />
          </Button>
        </div>

        {/* Content */}
        <div className='p-6'>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
            {/* Title Input */}
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <label htmlFor='modal-title' className='text-sm font-medium'>
                  Title <span className='text-destructive'>*</span>
                </label>
                <span className='text-muted-foreground text-xs'>{titleLength}/200</span>
              </div>
              <Input id='modal-title' {...register('title')} placeholder='Give your stitch a title' aria-invalid={!!errors.title} />
              {errors.title && <p className='text-destructive text-xs'>{errors.title.message}</p>}
            </div>

            {/* Content Textarea */}
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <label htmlFor='modal-content' className='text-sm font-medium'>
                  Content <span className='text-destructive'>*</span>
                </label>
                <span className='text-muted-foreground text-xs'>{contentLength}/2000</span>
              </div>
              <Textarea
                id='modal-content'
                {...register('content')}
                placeholder='Share your style inspiration...'
                rows={5}
                aria-invalid={!!errors.content}
              />
              {errors.content && <p className='text-destructive text-xs'>{errors.content.message}</p>}
            </div>

            {/* Image Upload */}
            <div className='space-y-2'>
              <div className='flex items-center justify-between'>
                <label className='text-sm font-medium'>Images</label>
                {selectedFiles.length < MAX_IMAGES && (
                  <Button type='button' variant='outline' size='sm' onClick={() => fileInputRef.current?.click()} disabled={isSubmitting}>
                    <ImageIcon />
                    Add Images
                  </Button>
                )}
              </div>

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

            {/* Save as Draft Checkbox */}
            <div className='flex items-center gap-2'>
              <input
                type='checkbox'
                id='modal-isDraft'
                {...register('isDraft')}
                disabled={isSubmitting}
                className='size-4 rounded border-input accent-primary'
              />
              <label htmlFor='modal-isDraft' className='text-sm text-muted-foreground cursor-pointer'>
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
              {!watch('isDraft') && (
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
              <Button type='button' variant='outline' onClick={handleClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type='submit' disabled={isSubmitting}>
                {isSubmitting && <Loader2 className='animate-spin' />}
                {isSubmitting ? (watch('isDraft') ? 'Saving...' : 'Publishing...') : watch('isDraft') ? 'Save Draft' : 'Publish Stitch'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
