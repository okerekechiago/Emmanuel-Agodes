import { z } from 'zod';

export const createSasTokenSchema = z.object({
  filename: z
    .string({ required_error: 'Filename is required' })
    .min(1, 'Filename cannot be empty'),
  contentType: z
    .string({ required_error: 'Content type is required' })
    .min(1, 'Content type cannot be empty'),
});
