'use client';

import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { TagSelector } from '@/components/profile/tag-selector';
import { useProfileSetupStore } from '@/lib/stores/profileStore';
import { profileStep2Schema, type ProfileStep2Form } from '@/lib/validators/profile-setup.schema';
import content from '@/lib/content/profile.json';

const t = content.setup.step2;

interface Step2FormProps {
  onNext: () => void;
  onBack: () => void;
}

export function Step2Form({ onNext, onBack }: Step2FormProps) {
  const store = useProfileSetupStore();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProfileStep2Form>({
    resolver: zodResolver(profileStep2Schema),
    defaultValues: {
      fashionInterests: store.fashionInterests,
    },
  });

  const selected = watch('fashionInterests');

  function onSubmit(data: ProfileStep2Form) {
    store.setStep2({ fashionInterests: data.fashionInterests });
    onNext();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="text-center space-y-1">
        <h2 className="text-lg font-semibold">{t.title}</h2>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      <Controller
        control={control}
        name="fashionInterests"
        render={({ field }) => (
          <TagSelector value={field.value} onChange={field.onChange} max={5} />
        )}
      />

      <p className="text-center text-sm text-muted-foreground">
        {t.counter.replace('{count}', String(selected.length))}
      </p>

      {errors.fashionInterests && (
        <p className="text-sm text-center text-destructive">{errors.fashionInterests.message}</p>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onBack}>
          Back
        </Button>
        <Button type="submit" className="flex-1">
          {t.nextButton}
        </Button>
      </div>
    </form>
  );
}
