import { ICommentService, Comment, CreateCommentDTO } from '@/types';
import { apiClient, USE_MOCK_API } from './client';
import { mockDb } from './mock/mockDatabase';

export const commentService: ICommentService = {
  getComments: async (videoId: string): Promise<Comment[]> => {
    if (USE_MOCK_API) {
      return mockDb.getComments(videoId);
    }
    const res = await apiClient.get<Comment[]>(`/api/videos/${videoId}/comments`);
    return res as unknown as Comment[];
  },

  createComment: async (dto: CreateCommentDTO): Promise<Comment> => {
    if (USE_MOCK_API) {
      return mockDb.createComment(dto);
    }
    const res = await apiClient.post<Comment>(`/api/videos/${dto.mediaId}/comments`, dto);
    return res as unknown as Comment;
  },

  deleteComment: async (commentId: string): Promise<void> => {
    if (USE_MOCK_API) {
      return mockDb.deleteComment(commentId);
    }
    await apiClient.delete(`/api/comments/${commentId}`);
  },
};

export const commentApi = {
  getComments: commentService.getComments,
  createComment: commentService.createComment,
  deleteComment: commentService.deleteComment,
};
