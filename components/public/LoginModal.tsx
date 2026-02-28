'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { PasswordInput } from '@/components/ui/password-input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { FormInput } from '@/components/form';
import { routes } from '@/config/routes';
import content from '@/lib/content/auth.json';
import { LoginForm as LoginFormType, loginSchema } from '@/lib/validators/login.schema';
import { useLogin } from '@/lib/hooks/useAuth';
import { useAuthGate } from './AuthGateContext';

const t = content.login;
const common = content.common;

export function LoginModal() {
  const { isLoginOpen, closeLogin } = useAuthGate();
  const router = useRouter();
  const loginMutation = useLogin();

  const {
    control,
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormType>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Prevent body scroll when open
  React.useEffect(() => {
    if (isLoginOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isLoginOpen]);

  if (!isLoginOpen) return null;

  async function onSubmit(data: LoginFormType) {
    loginMutation.mutate(data, {
      onSuccess: (res) => {
        closeLogin();
        router.push(res.user.role === 'ADMIN' ? routes.admin : routes.feed);
      },
    });
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm'>
      {/* Backdrop click to close */}
      <div className='absolute inset-0' onClick={closeLogin} aria-hidden='true' />

      <div className='relative z-10 w-full max-w-md px-4'>
        {/* Close button */}
        <button
          type='button'
          onClick={closeLogin}
          className='absolute -top-2 right-6 flex size-8 items-center justify-center rounded-full bg-card text-muted-foreground shadow-sm hover:text-foreground'
          aria-label='Close'
        >
          <X className='size-4' />
        </button>

        {/* Header */}
        <div className='mb-6 text-center'>
          <h1 className='text-3xl font-bold tracking-tight text-white'>{common.appName}</h1>
          <p className='mt-2 text-white/70'>{common.appTagline}</p>
        </div>

        {/* Login Card */}
        <Card>
          <CardHeader className='text-center'>
            <CardTitle className='text-2xl'>{t.title}</CardTitle>
            <CardDescription>{t.subtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className='grid gap-4' noValidate>
              <FormInput
                name='email'
                control={control}
                label={t.form.email.label}
                type='email'
                placeholder={t.form.email.placeholder}
              />
              <div className='mb-1 grid gap-2'>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='modal-password'>{t.form.password.label}</Label>
                </div>
                <PasswordInput
                  id='modal-password'
                  placeholder={t.form.password.placeholder}
                  aria-invalid={!!errors.password}
                  {...register('password')}
                />
                {errors.password && <p className='text-sm text-destructive'>{errors.password.message}</p>}
              </div>
              <Button type='submit' className='w-full' disabled={isSubmitting || loginMutation.isPending}>
                {isSubmitting || loginMutation.isPending ? t.submittingButton : t.submitButton}
              </Button>
            </form>
          </CardContent>
          <CardFooter className='flex flex-col justify-center'>
            <Separator className='mb-4' />
            <p className='text-sm text-muted-foreground'>
              {t.noAccount}{' '}
              <a href={routes.register} className='font-medium text-foreground underline-offset-4 hover:underline'>
                {t.registerLink}
              </a>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
