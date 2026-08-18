import {
  IVideoService,
  VideoItem,
  CreateVideoDTO,
  UpdateVideoDTO,
  VideoFilterParams,
  VideoReportDTO,
  PaginationResponse,
  UploadProgress,
} from '@/types';
import { apiClient, USE_MOCK_API } from './client';
import { mockDb } from './mock/mockDatabase';
import { storageService } from './storageService';

export const videoService: IVideoService = {
  getVideos: async (params: VideoFilterParams = {}): Promise<PaginationResponse<VideoItem>> => {
    if (USE_MOCK_API) {
      return mockDb.getVideos(params);
    }
    const res = await apiClient.get<PaginationResponse<VideoItem>>('/api/videos', { params });
    return res as unknown as PaginationResponse<VideoItem>;
  },

  getVideoById: async (id: string): Promise<VideoItem | null> => {
    if (USE_MOCK_API) {
      return mockDb.getVideoById(id);
    }
    const res = await apiClient.get<VideoItem>(`/api/videos/${id}`);
    return res as unknown as VideoItem;
  },

  createVideo: async (
    dto: CreateVideoDTO,
    onProgress?: (progress: UploadProgress) => void,
    signal?: AbortSignal
  ): Promise<VideoItem> => {
    let finalVideoUrl = dto.videoUrl;

    // Direct Azure Blob Storage upload if file is supplied
    if (dto.file && !dto.videoUrl) {
      finalVideoUrl = await storageService.uploadBlob({
        file: dto.file,
        onProgress: (pct, loaded, total) => {
          if (onProgress) {
            onProgress({
              percentage: pct,
              loaded,
              total,
              speedBytesPerSec: 2500000,
              estimatedSecondsRemaining: 1,
            });
          }
        },
        signal,
      });
    }

    if (USE_MOCK_API) {
      return mockDb.createVideo({
        ...dto,
        videoUrl: finalVideoUrl,
      });
    }

    const payload = {
      title: dto.title,
      description: dto.description || '',
      publisher: dto.publisher,
      producer: dto.producer,
      genre: dto.genre,
      ageRating: dto.ageRating,
      videoUrl: finalVideoUrl,
      thumbnailUrl: dto.thumbnailUrl,
      tags: dto.tags || [],
      visibility: dto.visibility || 'public',
      durationSeconds: dto.durationSeconds,
      fileSizeBytes: dto.fileSizeBytes,
      mimeType: dto.mimeType,
    };

    const res = await apiClient.post<VideoItem>('/api/videos', payload, { signal });
    return res as unknown as VideoItem;
  },

  updateVideo: async (id: string, dto: UpdateVideoDTO): Promise<VideoItem> => {
    if (USE_MOCK_API) {
      return mockDb.updateVideo(id, dto);
    }
    const res = await apiClient.put<VideoItem>(`/api/videos/${id}`, dto);
    return res as unknown as VideoItem;
  },

  deleteVideo: async (id: string): Promise<void> => {
    if (USE_MOCK_API) {
      return mockDb.deleteVideo(id);
    }
    await apiClient.delete(`/api/videos/${id}`);
  },

  searchVideos: async (query: string, params: VideoFilterParams = {}): Promise<PaginationResponse<VideoItem>> => {
    if (USE_MOCK_API) {
      return mockDb.searchVideos(query, params);
    }
    const res = await apiClient.get<PaginationResponse<VideoItem>>('/api/videos/search', {
      params: { q: query, ...params },
    });
    return res as unknown as PaginationResponse<VideoItem>;
  },

  getLatestVideos: async (limit = 6): Promise<VideoItem[]> => {
    if (USE_MOCK_API) {
      return mockDb.getLatestVideos(limit);
    }
    const res = await apiClient.get<VideoItem[]>('/api/videos/latest', { params: { limit } });
    return res as unknown as VideoItem[];
  },

  toggleLike: async (id: string): Promise<{ isLiked: boolean; likesCount: number }> => {
    if (USE_MOCK_API) {
      return mockDb.toggleLike(id);
    }
    const res = await apiClient.post<{ isLiked: boolean; likesCount: number }>(`/api/videos/${id}/like`);
    return res as unknown as { isLiked: boolean; likesCount: number };
  },

  toggleSave: async (id: string): Promise<{ isSaved: boolean }> => {
    if (USE_MOCK_API) {
      return mockDb.toggleSave(id);
    }
    const res = await apiClient.post<{ isSaved: boolean }>(`/api/videos/${id}/save`);
    return res as unknown as { isSaved: boolean };
  },

  incrementViews: async (id: string): Promise<void> => {
    if (USE_MOCK_API) {
      return mockDb.incrementViews(id);
    }
    await apiClient.post(`/api/videos/${id}/view`);
  },

  getGenres: async (): Promise<string[]> => {
    if (USE_MOCK_API) {
      return mockDb.getGenres();
    }
    const res = await apiClient.get<string[]>('/api/genres');
    return res as unknown as string[];
  },

  reportVideo: async (dto: VideoReportDTO): Promise<{ success: boolean; message: string }> => {
    if (USE_MOCK_API) {
      return mockDb.reportVideo(dto);
    }
    const res = await apiClient.post<{ success: boolean; message: string }>('/api/reports', dto);
    return res as unknown as { success: boolean; message: string };
  },
};

// Aliases for compatibility
export const mediaApi = {
  getMediaList: videoService.getVideos,
  getMediaById: videoService.getVideoById,
  createMedia: videoService.createVideo,
  updateMedia: videoService.updateVideo,
  deleteMedia: videoService.deleteVideo,
  toggleLikeMedia: videoService.toggleLike,
  toggleSaveMedia: videoService.toggleSave,
  incrementViews: videoService.incrementViews,
  getCategories: async () => {
    const genres = await videoService.getGenres();
    return genres.map((g, idx) => ({
      id: `gen-${idx + 1}`,
      name: g,
      slug: g.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    }));
  },
  getTrendingTags: async () => {
    return [
      { tag: 'cyberpunk', count: 18 },
      { tag: 'sci-fi', count: 14 },
      { tag: 'ue5', count: 12 },
      { tag: 'nature', count: 9 },
      { tag: 'vfx', count: 8 },
    ];
  },
  reportMedia: (dto: { mediaId: string; reason: 'spam' | 'inappropriate' | 'copyright' | 'harassment' | 'other'; details?: string }) =>
    videoService.reportVideo({ videoId: dto.mediaId, reason: dto.reason, details: dto.details }),
};
