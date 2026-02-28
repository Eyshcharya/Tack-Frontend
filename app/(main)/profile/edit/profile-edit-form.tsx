'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AvatarUpload } from '@/components/profile/avatar-upload';
import { TagSelector } from '@/components/profile/tag-selector';
import { useMyProfile, useUpdateProfile } from '@/lib/hooks/useProfile';
import { profileUpdateSchema, type ProfileUpdateForm } from '@/lib/validators/profile-setup.schema';
import { BODY_TYPES } from '@/lib/types/profile';
import content from '@/lib/content/profile.json';

const t = content.edit;
const bodyTypeLabels = content.bodyTypeLabels as Record<string, string>;

export function ProfileEditForm() {
  const router = useRouter();
  const { data: profile, isLoading } = useMyProfile();
  const updateMutation = useUpdateProfile();
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProfileUpdateForm>({
    resolver: zodResolver(profileUpdateSchema),
    values: profile
      ? {
          displayName: profile.displayName,
          bio: profile.bio || '',
          fashionInterests: profile.fashionInterests,
          height: profile.height != null ? String(profile.height) : '',
          bodyType: profile.bodyType || undefined,
        }
      : undefined,
  });

  const bioValue = watch('bio') || '';

  if (isLoading) return null;

  function onSubmit(data: ProfileUpdateForm) {
    updateMutation.mutate(
      {
        displayName: data.displayName,
        bio: data.bio || undefined,
        avatar: avatarFile || undefined,
        fashionInterests: data.fashionInterests,
        height: data.height || undefined,
        bodyType: data.bodyType || undefined,
      },
      {
        onSuccess: () => router.back(),
      },
    );
  }

  return (
    <div className="mx-auto max-w-2xl py-8 px-4">
      <Card>
        <CardHeader>
          <CardTitle>{t.title}</CardTitle>
          <CardDescription>{t.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="flex justify-center">
              <AvatarUpload
                currentUrl={profile?.avatarUrl}
                onFileSelect={setAvatarFile}
                initials={profile?.displayName?.[0]?.toUpperCase()}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="displayName">Display name</Label>
              <Input
                id="displayName"
                aria-invalid={!!errors.displayName}
                {...register('displayName')}
              />
              {errors.displayName && (
                <p className="text-sm text-destructive">{errors.displayName.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="bio">Bio</Label>
                <span className="text-xs text-muted-foreground">{bioValue.length}/160</span>
              </div>
              <Textarea id="bio" rows={3} aria-invalid={!!errors.bio} {...register('bio')} />
              {errors.bio && <p className="text-sm text-destructive">{errors.bio.message}</p>}
            </div>

            <div className="grid gap-2">
              <Label>Style interests</Label>
              <Controller
                control={control}
                name="fashionInterests"
                render={({ field }) => (
                  <TagSelector value={field.value} onChange={field.onChange} max={5} />
                )}
              />
              {errors.fashionInterests && (
                <p className="text-sm text-destructive">{errors.fashionInterests.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="height">Height (cm)</Label>
              <Input
                id="height"
                type="number"
                aria-invalid={!!errors.height}
                {...register('height')}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="bodyType">Body type</Label>
              <select
                id="bodyType"
                className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:text-sm dark:bg-input/30"
                {...register('bodyType')}
              >
                <option value="">None</option>
                {BODY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {bodyTypeLabels[type]}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => router.back()}
              >
                {t.cancelButton}
              </Button>
              <Button type="submit" className="flex-1" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? t.savingButton : t.saveButton}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
