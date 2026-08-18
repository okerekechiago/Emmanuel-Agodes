import { z } from 'zod';

export const AGE_RATINGS = ['All Ages', 'G', 'PG', 'PG-13', '12+', '16+', '18+', 'R'] as const;

export const GENRES = [
  'Sci-Fi & Cyberpunk',
  'Action & Adventure',
  'Documentary & Nature',
  'Animation & 3D',
  'Drama & Cinema',
  'Tech & Tutorial',
  'Music & Visualizer',
  'Comedy & Short',
] as const;

export const videoUploadSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(120, 'Title cannot exceed 120 characters'),
  publisher: z
    .string()
    .min(2, 'Publisher is required (e.g. Paramount, Warner, Syncopy, Indie)')
    .max(80, 'Publisher cannot exceed 80 characters'),
  producer: z
    .string()
    .min(2, 'Producer / Director name is required')
    .max(80, 'Producer cannot exceed 80 characters'),
  genre: z.string().min(1, 'Please select a genre'),
  ageRating: z.enum(AGE_RATINGS, {
    errorMap: () => ({ message: 'Please select a valid age rating' }),
  }),
  description: z
    .string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .optional(),
  tags: z
    .array(z.string().min(1).max(30))
    .min(1, 'Please provide at least one search tag')
    .max(10, 'Maximum 10 tags allowed'),
  visibility: z.enum(['public', 'unlisted', 'private']),
});

export type VideoUploadFormData = z.infer<typeof videoUploadSchema>;
export type MediaUploadMetadataFormData = VideoUploadFormData;
export const mediaUploadMetadataSchema = videoUploadSchema;

export const ratingSchema = z.object({
  stars: z
    .number()
    .min(1, 'Rating must be at least 1 star')
    .max(5, 'Rating cannot exceed 5 stars'),
});

export type RatingFormData = z.infer<typeof ratingSchema>;

export const reportVideoSchema = z.object({
  reason: z.enum(['spam', 'inappropriate', 'copyright', 'harassment', 'other'], {
    errorMap: () => ({ message: 'Please select a valid report reason' }),
  }),
  details: z.string().max(500, 'Details cannot exceed 500 characters').optional(),
});

export type ReportVideoFormData = z.infer<typeof reportVideoSchema>;
export type ReportMediaFormData = ReportVideoFormData;
export const reportMediaSchema = reportVideoSchema;

export const commentSchema = z.object({
  content: z
    .string()
    .min(1, 'Comment cannot be empty')
    .max(500, 'Comment cannot exceed 500 characters'),
});

export type CommentFormData = z.infer<typeof commentSchema>;
