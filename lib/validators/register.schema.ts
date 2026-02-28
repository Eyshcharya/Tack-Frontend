import content from '@/lib/content/auth.json';
import z from 'zod';
const t = content.register;

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(1, t.validation.usernameRequired)
      .min(3, t.validation.usernameMinLength)
      .regex(/^[a-zA-Z0-9_]+$/, t.validation.usernamePattern),
    email: z.string().min(1, t.validation.emailRequired).email(t.validation.emailInvalid),
    password: z
      .string()
      .min(1, t.validation.passwordRequired)
      .min(8, t.validation.passwordMinLength)
      .regex(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, t.validation.passwordComplexity),
    confirmPassword: z.string().min(1, t.validation.confirmPasswordRequired),
    acceptTerms: z.literal(true, { message: t.validation.acceptTermsRequired }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: t.validation.confirmPasswordMismatch,
    path: ['confirmPassword'],
  });

export type RegisterForm = z.infer<typeof registerSchema>;
