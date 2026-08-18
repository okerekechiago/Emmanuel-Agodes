import { z } from 'zod';

export const userProfileSchema = z.object({
  displayName: z
    .string()
    .min(2, 'Display name must be at least 2 characters')
    .max(50, 'Display name must not exceed 50 characters'),
  bio: z
    .string()
    .max(250, 'Bio cannot exceed 250 characters')
    .optional(),
  website: z
    .string()
    .url('Please enter a valid URL (e.g. https://example.com)')
    .or(z.literal(''))
    .optional(),
  location: z
    .string()
    .max(50, 'Location cannot exceed 50 characters')
    .optional(),
  avatarUrl: z
    .string()
    .url('Please enter a valid image URL')
    .or(z.literal(''))
    .optional(),
  bannerUrl: z
    .string()
    .url('Please enter a valid banner image URL')
    .or(z.literal(''))
    .optional(),
});

export type UserProfileFormData = z.infer<typeof userProfileSchema>;
