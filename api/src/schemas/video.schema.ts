import { z } from 'zod';

export const AGE_RATINGS = ['All Ages', 'G', 'PG', 'PG-13', '12+', '16+', '18+', 'R'] as const;

export const createVideoSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title cannot exceed 120 characters'),
  publisher: z
    .string({ required_error: 'Publisher is required' })
    .min(2, 'Publisher must be at least 2 characters')
    .max(80, 'Publisher cannot exceed 80 characters'),
  producer: z
    .string({ required_error: 'Producer is required' })
    .min(2, 'Producer must be at least 2 characters')
    .max(80, 'Producer cannot exceed 80 characters'),
  genre: z
    .string({ required_error: 'Genre is required' })
    .min(1, 'Genre is required'),
  ageRating: z.enum(AGE_RATINGS, {
    errorMap: () => ({ message: 'Please select a valid age rating (e.g. All Ages, PG, PG-13, 16+, 18+, R)' }),
  }),
  description: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional()
    .default(''),
  tags: z
    .array(z.string().min(1).max(30))
    .max(10, 'Maximum 10 tags allowed')
    .optional()
    .default([]),
  videoUrl: z
    .string({ required_error: 'Video URL is required' })
    .min(1, 'Video URL cannot be empty'),
  thumbnailUrl: z
    .string()
    .optional()
    .default('https://images.unsplash.com/photo-1536240478700-b869070f9279?w=1200&auto=format&fit=crop&q=80'),
  durationSeconds: z.number().nonnegative().optional().default(0),
  fileSizeBytes: z.number().nonnegative().optional().default(0),
  mimeType: z.string().optional().default('video/mp4'),
  visibility: z.enum(['public', 'unlisted', 'private']).optional().default('public'),
});

export const updateVideoSchema = z.object({
  title: z.string().min(3).max(120).optional(),
  publisher: z.string().min(2).max(80).optional(),
  producer: z.string().min(2).max(80).optional(),
  genre: z.string().min(1).optional(),
  ageRating: z.enum(AGE_RATINGS).optional(),
  description: z.string().max(2000).optional(),
  tags: z.array(z.string().min(1).max(30)).max(10).optional(),
  thumbnailUrl: z.string().optional(),
  visibility: z.enum(['public', 'unlisted', 'private']).optional(),
});
