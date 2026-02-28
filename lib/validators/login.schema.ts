import content from '@/lib/content/auth.json';
import z from 'zod';
const t = content.login;

export const loginSchema = z.object({
  email: z.string().min(1, t.validation.emailRequired).email(t.validation.emailInvalid),
  password: z.string().min(1, t.validation.passwordRequired).min(8, t.validation.passwordMinLength),
});

export type LoginForm = z.infer<typeof loginSchema>;
