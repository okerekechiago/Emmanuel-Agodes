import { Comment, CreateCommentDTO } from '@/types';
import { apiClient, USE_MOCK_API } from './client';
import { mockDb } from './mock/mockDatabase';

export const commentApi = {
  getComments: async (mediaId: string): Promise<Comment[]> => {
    if (USE_MOCK_API) {
      return mockDb.getComments(mediaId);
    }
    const res = await apiClient.get<Comment[]>(`/media/${mediaId}/comments`);
    return res as unknown as Comment[];
  },

  createComment: async (dto: CreateCommentDTO): Promise<Comment> => {
    if (USE_MOCK_API) {
      return mockDb.createComment(dto);
    }
    const res = await apiClient.post<Comment>(`/media/${dto.mediaId}/comments`, dto);
    return res as unknown as Comment;
  },

  deleteComment: async (commentId: string): Promise<void> => {
    if (USE_MOCK_API) {
      return mockDb.deleteComment(commentId);
    }
    await apiClient.delete(`/comments/${commentId}`);
  },
};
