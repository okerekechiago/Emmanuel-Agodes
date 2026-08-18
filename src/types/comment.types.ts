import { UserSummary } from './user.types';

export interface Comment {
  id: string;
  mediaId: string;
  user: UserSummary;
  content: string;
  parentId?: string | null; // for nested replies
  replies?: Comment[];
  likesCount: number;
  isLiked?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentDTO {
  mediaId: string;
  content: string;
  parentId?: string | null;
}
