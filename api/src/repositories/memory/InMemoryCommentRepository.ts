import { ICommentRepository } from '../interfaces/ICommentRepository.js';
import { Comment, CreateCommentDTO, UserSummary } from '../../types/index.js';
import { SEED_USERS } from './InMemoryUserRepository.js';

export const SEED_COMMENTS: Comment[] = [
  {
    id: 'com-1',
    videoId: 'vid-1',
    userId: 'user-consumer-1',
    parentId: null,
    user: {
      id: SEED_USERS[2].id,
      username: SEED_USERS[2].username,
      displayName: SEED_USERS[2].displayName,
      role: 'consumer',
      avatarUrl: SEED_USERS[2].avatarUrl,
    },
    content: 'The lighting on the wet pavement is unreal! Outstanding work Alex, easily 5 stars.',
    likesCount: 28,
    replies: [
      {
        id: 'com-1-reply',
        videoId: 'vid-1',
        userId: 'user-creator-1',
        parentId: 'com-1',
        user: {
          id: SEED_USERS[0].id,
          username: SEED_USERS[0].username,
          displayName: SEED_USERS[0].displayName,
          role: 'creator',
          avatarUrl: SEED_USERS[0].avatarUrl,
          isVerified: true,
        },
        content: 'Thanks Maya! Used custom Lumen hardware raytracing for the neon reflections.',
        likesCount: 14,
        createdAt: '2026-02-10T15:45:00Z',
        updatedAt: '2026-02-10T15:45:00Z',
      },
    ],
    createdAt: '2026-02-10T15:10:00Z',
    updatedAt: '2026-02-10T15:10:00Z',
  },
];

export class InMemoryCommentRepository implements ICommentRepository {
  private comments: Comment[] = [...SEED_COMMENTS];

  async findByVideoId(videoId: string): Promise<Comment[]> {
    return this.comments.filter((c) => c.videoId === videoId && !c.parentId);
  }

  async create(author: UserSummary, dto: CreateCommentDTO): Promise<Comment> {
    const newComment: Comment = {
      id: `com-${Date.now()}`,
      videoId: dto.videoId,
      userId: author.id,
      parentId: dto.parentId || null,
      user: author,
      content: dto.content,
      likesCount: 0,
      replies: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    if (dto.parentId) {
      const parent = this.comments.find((c) => c.id === dto.parentId);
      if (parent) {
        if (!parent.replies) parent.replies = [];
        parent.replies.push(newComment);
      }
    } else {
      this.comments.unshift(newComment);
    }

    return { ...newComment };
  }

  async delete(commentId: string): Promise<boolean> {
    const idx = this.comments.findIndex((c) => c.id === commentId);
    if (idx === -1) return false;
    this.comments.splice(idx, 1);
    return true;
  }
}
