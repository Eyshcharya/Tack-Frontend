'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { AvatarUpload } from '@/components/profile/avatar-upload';
import { useProfileSetupStore } from '@/lib/stores/profileStore';
import { profileStep1Schema, type ProfileStep1Form } from '@/lib/validators/profile-setup.schema';
import content from '@/lib/content/profile.json';

const t = content.setup.step1;

interface Step1FormProps {
  onNext: () => void;
}

export function Step1Form({ onNext }: Step1FormProps) {
  const store = useProfileSetupStore();
  const [avatarFile, setAvatarFile] = useState<File | null>(store.avatarFile);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProfileStep1Form>({
    resolver: zodResolver(profileStep1Schema),
    defaultValues: {
      displayName: store.displayName,
      bio: store.bio,
    },
  });

  const bioValue = watch('bio') || '';

  function onSubmit(data: ProfileStep1Form) {
    store.setStep1({
      displayName: data.displayName,
      bio: data.bio || '',
      avatarFile,
    });
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="flex justify-center">
        <AvatarUpload
          onFileSelect={setAvatarFile}
          initials={store.displayName?.[0]?.toUpperCase()}
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="displayName">{t.displayName.label}</Label>
        <Input
          id="displayName"
          placeholder={t.displayName.placeholder}
          aria-invalid={!!errors.displayName}
          {...register('displayName')}
        />
        {errors.displayName && (
          <p className="text-sm text-destructive">{errors.displayName.message}</p>
        )}
      </div>

      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="bio">{t.bio.label}</Label>
          <span className="text-xs text-muted-foreground">{bioValue.length}/160</span>
        </div>
        <Textarea
          id="bio"
          placeholder={t.bio.placeholder}
          rows={3}
          aria-invalid={!!errors.bio}
          {...register('bio')}
        />
        {errors.bio && <p className="text-sm text-destructive">{errors.bio.message}</p>}
      </div>

      <Button type="submit" className="w-full">
        {t.nextButton}
      </Button>
    </form>
  );
}
