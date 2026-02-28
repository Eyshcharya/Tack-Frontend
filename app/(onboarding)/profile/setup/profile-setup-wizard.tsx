'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProgressSteps } from '@/components/profile/progress-steps';
import { useProfileSetupStore } from '@/lib/stores/profileStore';
import { useSetupProfile } from '@/lib/hooks/useProfile';
import { routes } from '@/config/routes';
import { useAuthStore } from '@/lib/stores/authStore';
import content from '@/lib/content/profile.json';
import { Step1Form } from './steps/step1-form';
import { Step2Form } from './steps/step2-form';
import { Step3Form } from './steps/step3-form';

const t = content.setup;

export function ProfileSetupWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const router = useRouter();
  const store = useProfileSetupStore();
  const setupMutation = useSetupProfile();
  const user = useAuthStore((s) => s.user);

  function handleNext() {
    setCurrentStep((s) => s + 1);
  }

  function handleBack() {
    setCurrentStep((s) => s - 1);
  }

  function handleSubmit() {
    setupMutation.mutate(
      {
        displayName: store.displayName,
        bio: store.bio || undefined,
        avatar: store.avatarFile || undefined,
        fashionInterests: store.fashionInterests,
        height: store.height || undefined,
        bodyType: store.bodyType,
      },
      {
        onSuccess: () => {
          store.reset();
          router.push(user?.role === 'ADMIN' ? routes.admin : routes.feed);
        },
      },
    );
  }

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{t.title}</h1>
        <p className="text-muted-foreground">{t.subtitle}</p>
      </div>

      <ProgressSteps steps={t.steps} currentStep={currentStep} />

      <div className="mt-6">
        {currentStep === 0 && <Step1Form onNext={handleNext} />}
        {currentStep === 1 && <Step2Form onNext={handleNext} onBack={handleBack} />}
        {currentStep === 2 && (
          <Step3Form
            onSubmit={handleSubmit}
            onBack={handleBack}
            isSubmitting={setupMutation.isPending}
          />
        )}
      </div>
    </div>
  );
}
