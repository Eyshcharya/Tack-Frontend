'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { TermsModal } from '@/components/ui/terms-modal';
import { routes } from '@/config/routes';
import content from '@/lib/content/auth.json';
import { RegisterForm, registerSchema } from '@/lib/validators/register.schema';
import { useRegister } from '@/lib/hooks/useAuth';

const t = content.register;

export default function RegisterFormComponent() {
  const router = useRouter();
  const registerMutation = useRegister();
  const [isTermsOpen, setIsTermsOpen] = React.useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false as unknown as true,
    },
  });

  async function onSubmit(data: RegisterForm) {
    const { confirmPassword, acceptTerms, ...payload } = data;
    registerMutation.mutate(payload, {
      onSuccess: () => router.push(routes.profileSetup),
    });
  }

  return (
    <Card>
      <CardHeader className='text-center'>
        <CardTitle className='text-2xl'>{t.title}</CardTitle>
        <CardDescription>{t.subtitle}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className='grid gap-4' noValidate>
          <div className='grid gap-2'>
            <Label htmlFor='username'>{t.form.username.label}</Label>
            <Input id='username' type='text' placeholder={t.form.username.placeholder} aria-invalid={!!errors.username} {...register('username')} />
            {errors.username && <p className='text-sm text-destructive'>{errors.username.message}</p>}
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='email'>{t.form.email.label}</Label>
            <Input id='email' type='email' placeholder={t.form.email.placeholder} aria-invalid={!!errors.email} {...register('email')} />
            {errors.email && <p className='text-sm text-destructive'>{errors.email.message}</p>}
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='password'>{t.form.password.label}</Label>
            <PasswordInput id='password' placeholder={t.form.password.placeholder} aria-invalid={!!errors.password} {...register('password')} />
            {errors.password && <p className='text-sm text-destructive'>{errors.password.message}</p>}
          </div>
          <div className='grid gap-2'>
            <Label htmlFor='confirmPassword'>{t.form.confirmPassword.label}</Label>
            <PasswordInput
              id='confirmPassword'
              placeholder={t.form.confirmPassword.placeholder}
              aria-invalid={!!errors.confirmPassword}
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && <p className='text-sm text-destructive'>{errors.confirmPassword.message}</p>}
          </div>
          <div className='grid gap-1.5'>
            <div className='flex items-start gap-2'>
              <Controller
                name='acceptTerms'
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id='acceptTerms'
                    checked={field.value === true}
                    onCheckedChange={field.onChange}
                    aria-invalid={!!errors.acceptTerms}
                    className='mt-0.5'
                  />
                )}
              />
              <label htmlFor='acceptTerms' className='text-sm leading-snug select-none'>
                I agree to the{' '}
                <button
                  type='button'
                  onClick={() => setIsTermsOpen(true)}
                  className='font-medium text-foreground underline underline-offset-4 hover:text-primary'
                >
                  Terms and Conditions
                </button>
              </label>
            </div>
            {errors.acceptTerms && <p className='text-sm text-destructive'>{errors.acceptTerms.message}</p>}
          </div>
          <Button type='submit' className='w-full' disabled={isSubmitting || registerMutation.isPending}>
            {isSubmitting || registerMutation.isPending ? t.submittingButton : t.submitButton}
          </Button>
        </form>
      </CardContent>
      <CardFooter className='flex flex-col justify-center'>
        <Separator className='mb-4' />
        <p className='text-sm text-muted-foreground'>
          {t.hasAccount}{' '}
          <Link href={routes.login} className='font-medium text-foreground underline-offset-4 hover:underline'>
            {t.loginLink}
          </Link>
        </p>
      </CardFooter>
      <TermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
    </Card>
  );
}
