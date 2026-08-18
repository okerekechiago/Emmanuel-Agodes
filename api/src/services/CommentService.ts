import { ICommentRepository } from '../repositories/interfaces/ICommentRepository.js';
import { IVideoRepository } from '../repositories/interfaces/IVideoRepository.js';
import { Comment, CreateCommentDTO, AuthUser } from '../types/index.js';

export class CommentService {
  constructor(
    private commentRepo: ICommentRepository,
    private videoRepo: IVideoRepository
  ) {}

  async getCommentsByVideoId(videoId: string): Promise<Comment[]> {
    return this.commentRepo.findByVideoId(videoId);
  }

  async createComment(author: AuthUser, dto: CreateCommentDTO): Promise<Comment> {
    const authorSummary = {
      id: author.id,
      username: author.username,
      displayName: author.displayName,
      role: author.role,
      avatarUrl: author.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80',
    };

    const comment = await this.commentRepo.create(authorSummary, dto);

    // Increment video comments count
    const video = await this.videoRepo.findById(dto.videoId);
    if (video) {
      await this.videoRepo.update(dto.videoId, {
        commentsCount: video.commentsCount + 1,
      } as unknown as Record<string, unknown>);
    }

    return comment;
  }
}
