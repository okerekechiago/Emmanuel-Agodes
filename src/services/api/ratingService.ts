import { IRatingService, RatingStats, CreateRatingDTO, Rating } from '@/types';
import { apiClient, USE_MOCK_API } from './client';
import { mockDb } from './mock/mockDatabase';

export const ratingService: IRatingService = {
  rateVideo: async (dto: CreateRatingDTO): Promise<RatingStats> => {
    if (USE_MOCK_API) {
      return mockDb.rateVideo(dto);
    }
    const res = await apiClient.post<RatingStats>(`/api/videos/${dto.videoId}/rating`, { stars: dto.stars });
    return res as unknown as RatingStats;
  },

  getVideoRating: async (videoId: string): Promise<RatingStats> => {
    if (USE_MOCK_API) {
      const vid = await mockDb.getVideoById(videoId);
      return vid?.ratings || { average: 0, count: 0 };
    }
    const res = await apiClient.get<RatingStats>(`/api/videos/${videoId}/rating`);
    return res as unknown as RatingStats;
  },

  getUserRating: async (videoId: string, userId: string): Promise<Rating | null> => {
    if (USE_MOCK_API) {
      const vid = await mockDb.getVideoById(videoId);
      if (vid?.ratings.userRating) {
        return {
          id: `rat-user`,
          videoId,
          userId,
          stars: vid.ratings.userRating,
          createdAt: new Date().toISOString(),
        };
      }
      return null;
    }
    const res = await apiClient.get<Rating | null>(`/api/videos/${videoId}/ratings/user`);
    return res as unknown as Rating | null;
  },
};
