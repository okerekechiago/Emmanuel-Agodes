import { Comment, CreateCommentDTO, UserSummary } from '../../types/index.js';

export interface ICommentRepository {
  findByVideoId(videoId: string): Promise<Comment[]>;
  create(author: UserSummary, dto: CreateCommentDTO): Promise<Comment>;
  delete(commentId: string): Promise<boolean>;
}
