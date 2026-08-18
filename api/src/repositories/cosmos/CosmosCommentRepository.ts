import { ICommentRepository } from '../interfaces/ICommentRepository.js';
import { Comment, CreateCommentDTO, UserSummary } from '../../types/index.js';
import { getCosmosContainer } from './cosmosClient.js';
import { config } from '../../config/env.js';

export class CosmosCommentRepository implements ICommentRepository {
  private get container() {
    return getCosmosContainer(config.cosmos.containers.comments);
  }

  async findByVideoId(videoId: string): Promise<Comment[]> {
    const query = 'SELECT * FROM c WHERE c.videoId = @videoId AND (IS_NULL(c.parentId) OR NOT IS_DEFINED(c.parentId)) ORDER BY c.createdAt DESC';
    const { resources } = await this.container.items
      .query<Comment>({ query, parameters: [{ name: '@videoId', value: videoId }] })
      .fetchAll();
    return resources;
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
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const { resource } = await this.container.items.create(newComment);
    return resource as unknown as Comment;
  }

  async delete(commentId: string): Promise<boolean> {
    const { resources } = await this.container.items
      .query<Comment>({
        query: 'SELECT * FROM c WHERE c.id = @id',
        parameters: [{ name: '@id', value: commentId }],
      })
      .fetchAll();

    if (!resources[0]) return false;
    await this.container.item(commentId, resources[0].videoId).delete();
    return true;
  }
}
