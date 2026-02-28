'use client';

import Link from 'next/link';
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

const t = content.login;

export function LoginForm() {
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

  async function onSubmit(data: LoginFormType) {
    loginMutation.mutate(data, {
      onSuccess: (res) => {
        router.push(res.user.role === 'ADMIN' ? routes.admin : routes.feed);
      },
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
          <FormInput
            name="email"
            control={control}
            label={t.form.email.label}
            type="email"
            placeholder={t.form.email.placeholder}
          />
          <div className='grid mb-1 gap-2'>
            <div className='flex items-center justify-between'>
              <Label htmlFor='password'>{t.form.password.label}</Label>
              <Link href={routes.forgotPassword} className='text-sm text-muted-foreground underline-offset-4 hover:underline'>
                {t.forgotPassword}
              </Link>
            </div>
            <PasswordInput
              id='password'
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
          <Link href={routes.register} className='font-medium text-foreground underline-offset-4 hover:underline'>
            {t.registerLink}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
