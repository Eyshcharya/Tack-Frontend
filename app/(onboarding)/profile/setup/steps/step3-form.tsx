'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useProfileSetupStore } from '@/lib/stores/profileStore';
import { profileStep3Schema, type ProfileStep3Form } from '@/lib/validators/profile-setup.schema';
import { BODY_TYPES } from '@/lib/types/profile';
import content from '@/lib/content/profile.json';

const t = content.setup.step3;
const bodyTypeLabels = content.bodyTypeLabels as Record<string, string>;

interface Step3FormProps {
  onSubmit: () => void;
  onBack: () => void;
  isSubmitting: boolean;
}

export function Step3Form({ onSubmit, onBack, isSubmitting }: Step3FormProps) {
  const store = useProfileSetupStore();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileStep3Form>({
    resolver: zodResolver(profileStep3Schema),
    defaultValues: {
      height: store.height,
      bodyType: store.bodyType,
    },
  });

  function handleFormSubmit(data: ProfileStep3Form) {
    store.setStep3({
      height: data.height || '',
      bodyType: data.bodyType || undefined,
    });
    onSubmit();
  }

  function handleSkip() {
    store.setStep3({ height: '', bodyType: undefined });
    onSubmit();
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="text-center space-y-1">
        <h2 className="text-lg font-semibold">{t.title}</h2>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="height">{t.height.label}</Label>
        <Input
          id="height"
          type="number"
          placeholder={t.height.placeholder}
          aria-invalid={!!errors.height}
          {...register('height')}
        />
        {errors.height && <p className="text-sm text-destructive">{errors.height.message}</p>}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="bodyType">{t.bodyType.label}</Label>
        <select
          id="bodyType"
          className="h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] md:text-sm dark:bg-input/30"
          defaultValue=""
          {...register('bodyType')}
        >
          <option value="" disabled>
            {t.bodyType.placeholder}
          </option>
          {BODY_TYPES.map((type) => (
            <option key={type} value={type}>
              {bodyTypeLabels[type]}
            </option>
          ))}
        </select>
        {errors.bodyType && <p className="text-sm text-destructive">{errors.bodyType.message}</p>}
      </div>

      <div className="flex flex-col gap-3">
        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? t.submittingButton : t.submitButton}
        </Button>
        <div className="flex gap-3">
          <Button type="button" variant="outline" className="flex-1" onClick={onBack}>
            Back
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="flex-1"
            onClick={handleSkip}
            disabled={isSubmitting}
          >
            {t.skipButton}
          </Button>
        </div>
      </div>
    </form>
  );
}
