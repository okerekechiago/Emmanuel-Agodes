import { describe, it, expect } from 'vitest';
import { videoUploadSchema } from '@/schemas';

describe('Video Upload Schema Validation (AGODES)', () => {
  it('validates complete video metadata successfully', () => {
    const validData = {
      title: 'Neon Odyssey',
      publisher: 'Aetheria Interactive Studios',
      producer: 'Alex Rivers',
      genre: 'Sci-Fi & Cyberpunk',
      ageRating: '16+',
      description: 'Mastered in 4K HDR with custom spatial audio.',
      tags: ['cyberpunk', 'sci-fi'],
      visibility: 'public',
    };

    const result = videoUploadSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('fails when title is too short', () => {
    const invalidData = {
      title: 'No',
      publisher: 'Studio',
      producer: 'Producer',
      genre: 'Sci-Fi & Cyberpunk',
      ageRating: '16+',
      tags: ['test'],
      visibility: 'public',
    };

    const result = videoUploadSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toContain('at least 3 characters');
    }
  });

  it('fails when publisher or producer is missing', () => {
    const invalidData = {
      title: 'Valid Title Here',
      publisher: '',
      producer: '',
      genre: 'Sci-Fi & Cyberpunk',
      ageRating: '16+',
      tags: ['test'],
      visibility: 'public',
    };

    const result = videoUploadSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });

  it('fails when age rating is invalid', () => {
    const invalidData = {
      title: 'Valid Title',
      publisher: 'Studio',
      producer: 'Producer',
      genre: 'Sci-Fi & Cyberpunk',
      ageRating: 'INVALID_RATING',
      tags: ['test'],
      visibility: 'public',
    };

    const result = videoUploadSchema.safeParse(invalidData);
    expect(result.success).toBe(false);
  });
});
