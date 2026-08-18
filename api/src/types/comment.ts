import { UserSummary } from './user.js';

export interface Comment {
  id: string;
  videoId: string;
  userId: string;
  parentId: string | null;
  user: UserSummary;
  content: string;
  likesCount: number;
  replies?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentDTO {
  videoId: string;
  content: string;
  parentId?: string | null;
}
