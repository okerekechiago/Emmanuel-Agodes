import { IUserService, User, VideoItem, UpdateUserProfileDTO } from '@/types';
import { apiClient, USE_MOCK_API } from './client';
import { mockDb } from './mock/mockDatabase';

export const userService: IUserService = {
  getUserProfile: async (idOrUsername: string): Promise<User | null> => {
    if (USE_MOCK_API) {
      return mockDb.getUserProfile(idOrUsername);
    }
    const res = await apiClient.get<User>(`/api/users/${idOrUsername}`);
    return res as unknown as User;
  },

  getUserVideos: async (userId: string): Promise<VideoItem[]> => {
    if (USE_MOCK_API) {
      return mockDb.getUserVideos(userId);
    }
    const res = await apiClient.get<VideoItem[]>(`/api/users/${userId}/videos`);
    return res as unknown as VideoItem[];
  },

  getTopCreators: async (limit = 6): Promise<User[]> => {
    if (USE_MOCK_API) {
      return mockDb.getTopCreators(limit);
    }
    const res = await apiClient.get<User[]>('/api/creators/top', { params: { limit } });
    return res as unknown as User[];
  },

  updateUserProfile: async (userId: string, dto: UpdateUserProfileDTO): Promise<User> => {
    if (USE_MOCK_API) {
      return mockDb.updateUserProfile(userId, dto);
    }
    const res = await apiClient.put<User>(`/api/users/${userId}`, dto);
    return res as unknown as User;
  },

  toggleFollow: async (userId: string): Promise<{ isFollowing: boolean; followersCount: number }> => {
    if (USE_MOCK_API) {
      return mockDb.toggleFollow(userId);
    }
    const res = await apiClient.post<{ isFollowing: boolean; followersCount: number }>(`/api/users/${userId}/follow`);
    return res as unknown as { isFollowing: boolean; followersCount: number };
  },
};

export const userApi = {
  getUserProfile: userService.getUserProfile,
  getTopCreators: userService.getTopCreators,
  updateUserProfile: userService.updateUserProfile,
  toggleFollowUser: userService.toggleFollow,
};
