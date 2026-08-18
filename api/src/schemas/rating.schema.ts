import { z } from 'zod';

export const createRatingSchema = z.object({
  stars: z
    .number({ required_error: 'Stars rating is required' })
    .int('Rating must be an integer')
    .min(1, 'Rating must be at least 1 star')
    .max(5, 'Rating cannot exceed 5 stars'),
});
