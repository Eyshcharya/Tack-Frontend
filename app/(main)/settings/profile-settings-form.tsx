'use client';

import { useState, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AvatarUpload } from '@/components/profile/avatar-upload';
import { TagSelector } from '@/components/profile/tag-selector';
import { HairColorPicker } from '@/components/profile/hair-color-picker';
import { FaceImageUpload } from '@/components/profile/face-image-upload';
import { useFacialAnalysisLimits, useMyProfile, useUpdateProfile } from '@/lib/hooks/useProfile';
import { profileUpdateSchema, type ProfileUpdateForm } from '@/lib/validators/profile-setup.schema';
import { BODY_TYPES, HAIR_TYPES } from '@/lib/types/profile';
import content from '@/lib/content/profile.json';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '@/components/ui/checkbox';

const bodyTypeLabels = content.bodyTypeLabels as Record<string, string>;
const hairTypeLabels = content.hairTypeLabels as Record<string, string>;

export function ProfileSettingsForm() {
  const { data: profile, isLoading } = useMyProfile();
  const { data: facialAnalysisLimits, isLoading: isLimitsLoading, isError: isLimitsError } = useFacialAnalysisLimits();
  const updateMutation = useUpdateProfile();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [faceImageFile, setFaceImageFile] = useState<File | null>(null);
  const [faceImageRemoved, setFaceImageRemoved] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm<ProfileUpdateForm>({
    resolver: zodResolver(profileUpdateSchema),
    values: profile
      ? {
          displayName: profile.displayName,
          bio: profile.bio || '',
          fashionInterests: profile.fashionInterests,
          height: profile.height != null ? String(profile.height) : '',
          bodyType: profile.bodyType || undefined,
          weight: profile.weight != null ? String(profile.weight) : '',
          hairType: profile.hairType || undefined,
          hairColor: profile.hairColor || '',
          facialConsent: !!profile.facialConsentAt,
        }
      : undefined,
  });

  const bioValue = watch('bio') || '';

  function onSubmit(data: ProfileUpdateForm) {
    updateMutation.mutate(
      {
        displayName: data.displayName,
        bio: data.bio || undefined,
        avatar: avatarFile || undefined,
        fashionInterests: data.fashionInterests,
        height: data.height || undefined,
        bodyType: data.bodyType || undefined,
        weight: data.weight || undefined,
        hairType: data.hairType || undefined,
        hairColor: data.hairColor || undefined,
        faceImage: faceImageFile || undefined,
        removeFaceImage: faceImageRemoved || undefined,
        facialConsent: data.facialConsent || undefined,
      },
      {
        onSuccess: () => {
          setAvatarFile(null);
          setFaceImageFile(null);
          setFaceImageRemoved(false);
        },
      },
    );
  }

  if (!isMounted || isLoading) {
    return (
      <div className='space-y-6'>
        <Card>
          <CardHeader>
            <CardTitle>
              <Skeleton className='h-7 w-48' />
            </CardTitle>
            <CardDescription>
              <Skeleton className='h-4 w-96' />
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='flex justify-center'>
              <Skeleton className='h-24 w-24 rounded-full' />
            </div>
            <Skeleton className='h-10 w-full' />
            <Skeleton className='h-20 w-full' />
            <Skeleton className='h-32 w-full' />
          </CardContent>
        </Card>
      </div>
    );
  }

  const hasChanges = isDirty || avatarFile !== null || faceImageFile !== null || faceImageRemoved;

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
          <CardDescription>Update your public profile information and styling preferences</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-6'>
            {/* Avatar */}
            <div className='flex justify-center'>
              <AvatarUpload currentUrl={profile?.avatarUrl} onFileSelect={setAvatarFile} initials={profile?.displayName?.[0]?.toUpperCase()} />
            </div>

            {/* Display Name */}
            <div className='grid gap-2'>
              <Label htmlFor='displayName'>
                Display name
                <span className='text-destructive ml-1'>*</span>
              </Label>
              <Input id='displayName' placeholder='Enter your display name' aria-invalid={!!errors.displayName} {...register('displayName')} />
              {errors.displayName && <p className='text-sm text-destructive'>{errors.displayName.message}</p>}
            </div>

            {/* Bio */}
            <div className='grid gap-2'>
              <div className='flex items-center justify-between'>
                <Label htmlFor='bio'>Bio</Label>
                <span className='text-xs text-muted-foreground'>{bioValue.length}/160</span>
              </div>
              <Textarea id='bio' rows={3} placeholder='Tell us about your style...' aria-invalid={!!errors.bio} {...register('bio')} />
              {errors.bio && <p className='text-sm text-destructive'>{errors.bio.message}</p>}
            </div>

            {/* Fashion Interests */}
            <div className='grid gap-2'>
              <Label>
                Style interests
                <span className='text-destructive ml-1'>*</span>
              </Label>
              <Controller
                control={control}
                name='fashionInterests'
                render={({ field }) => <TagSelector value={field.value} onChange={field.onChange} max={5} />}
              />
              {errors.fashionInterests && <p className='text-sm text-destructive'>{errors.fashionInterests.message}</p>}
              <p className='text-xs text-muted-foreground'>Select 3-5 style interests</p>
            </div>

            {/* Height */}
            <div className='grid gap-2'>
              <Label htmlFor='height'>Height (cm)</Label>
              <Input id='height' type='number' min='100' max='250' aria-invalid={!!errors.height} {...register('height')} />
              {errors.height && <p className='text-sm text-destructive'>{errors.height.message}</p>}
            </div>

            {/* Body Type */}
            <div className='grid gap-2'>
              <Label htmlFor='bodyType'>Body type</Label>
              <select
                id='bodyType'
                className='h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:text-sm dark:bg-input/30'
                {...register('bodyType')}
              >
                <option value=''>Select body type (optional)</option>
                {BODY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {bodyTypeLabels[type]}
                  </option>
                ))}
              </select>
              <p className='text-xs text-muted-foreground'>This helps us provide better styling recommendations</p>
            </div>

            {/* Weight */}
            <div className='grid gap-2'>
              <Label htmlFor='weight'>Weight (kg)</Label>
              <Input id='weight' type='number' min='20' max='300' aria-invalid={!!errors.weight} {...register('weight')} />
              {errors.weight && <p className='text-sm text-destructive'>{errors.weight.message}</p>}
            </div>

            {/* Hair Type */}
            <div className='grid gap-2'>
              <Label htmlFor='hairType'>Hair type</Label>
              <select
                id='hairType'
                className='h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:text-sm dark:bg-input/30'
                {...register('hairType')}
              >
                <option value=''>Select hair type (optional)</option>
                {HAIR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {hairTypeLabels[type]}
                  </option>
                ))}
              </select>
            </div>

            {/* Hair Color */}
            <div className='grid gap-2'>
              <Label htmlFor='hairColor'>Hair color</Label>
              <Controller
                control={control}
                name='hairColor'
                render={({ field }) => <HairColorPicker value={field.value} onChange={field.onChange} />}
              />
              {errors.hairColor && <p className='text-sm text-destructive'>{errors.hairColor.message}</p>}
            </div>

            {/* Face Image */}
            <div className='grid gap-2'>
              <Label>Face image</Label>
              <FaceImageUpload
                currentUrl={faceImageRemoved ? null : profile?.faceImageUrl}
                onFileSelect={(file) => {
                  setFaceImageFile(file);
                  if (file) {
                    setFaceImageRemoved(false);
                  } else {
                    setFaceImageRemoved(true);
                  }
                }}
              />
              {isLimitsLoading ? (
                <p className='text-xs text-muted-foreground'>Checking daily facial analysis limit...</p>
              ) : isLimitsError ? (
                <p className='text-xs text-destructive'>Could not load your daily facial analysis limit right now.</p>
              ) : facialAnalysisLimits ? (
                <p className='text-xs text-muted-foreground'>
                  Remaining facial analyses today: {facialAnalysisLimits.remainingToday} of {facialAnalysisLimits.dailyLimit}
                </p>
              ) : null}
            </div>

            {/* Facial Data Consent */}
            <div className='rounded-lg border border-input bg-muted/30 p-4 space-y-2'>
              <div className='flex items-start gap-2'>
                <Controller
                  control={control}
                  name='facialConsent'
                  render={({ field }) => (
                    <Checkbox
                      id='facialConsent'
                      checked={field.value ?? false}
                      onCheckedChange={(checked) => field.onChange(checked === true)}
                      className='mt-0.5'
                    />
                  )}
                />
                <label htmlFor='facialConsent' className='text-sm leading-snug select-none'>
                  I consent to Tack processing my facial image and other data for the purpose of personalized styling recommendations. My data will
                  only be used for this purpose and I can delete it at any time.
                  <span className='text-destructive ml-1'>*</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className='flex gap-3 pt-4 border-t'>
              <Button type='submit' disabled={!hasChanges || updateMutation.isPending} className='flex-1'>
                {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
