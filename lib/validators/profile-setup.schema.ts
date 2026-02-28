import { z } from 'zod';
import { FASHION_INTERESTS, BODY_TYPES, HAIR_TYPES } from '@/lib/types/profile';
import content from '@/lib/content/profile.json';

const t = content.setup.validation;

export const profileStep1Schema = z.object({
  displayName: z
    .string()
    .min(1, t.displayNameRequired)
    .min(2, t.displayNameMinLength)
    .max(50, t.displayNameMaxLength),
  bio: z.string().max(160, t.bioMaxLength).optional().or(z.literal('')),
});

export type ProfileStep1Form = z.infer<typeof profileStep1Schema>;

export const profileStep2Schema = z.object({
  fashionInterests: z
    .array(z.enum(FASHION_INTERESTS))
    .min(3, t.fashionInterestsMin)
    .max(5, t.fashionInterestsMax),
});

export type ProfileStep2Form = z.infer<typeof profileStep2Schema>;

export const profileStep3Schema = z.object({
  height: z.string().optional().or(z.literal('')),
  bodyType: z.enum(BODY_TYPES).optional().or(z.literal('')),
});

export type ProfileStep3Form = z.infer<typeof profileStep3Schema>;

export const profileUpdateSchema = z.object({
  displayName: z
    .string()
    .min(1, t.displayNameRequired)
    .min(2, t.displayNameMinLength)
    .max(50, t.displayNameMaxLength),
  bio: z.string().max(160, t.bioMaxLength).optional().or(z.literal('')),
  fashionInterests: z
    .array(z.enum(FASHION_INTERESTS))
    .min(3, t.fashionInterestsMin)
    .max(5, t.fashionInterestsMax),
  height: z.string().optional().or(z.literal('')),
  bodyType: z.enum(BODY_TYPES).optional().or(z.literal('')),
  weight: z.string().optional().or(z.literal('')),
  hairType: z.enum(HAIR_TYPES).optional().or(z.literal('')),
  hairColor: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine((val) => !val || /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(val), t.hairColorInvalid),
  facialConsent: z.boolean().optional(),
});

export type ProfileUpdateForm = z.infer<typeof profileUpdateSchema>;
