import { IVideoRepository } from '../interfaces/IVideoRepository.js';
import { Video, CreateVideoDTO, UpdateVideoDTO, VideoFilterParams, PaginatedResult } from '../../types/index.js';
import { getCosmosContainer } from './cosmosClient.js';
import { config } from '../../config/env.js';

export class CosmosVideoRepository implements IVideoRepository {
  private get container() {
    return getCosmosContainer(config.cosmos.containers.videos);
  }

  async findById(id: string): Promise<Video | null> {
    const { resources } = await this.container.items
      .query({
        query: 'SELECT * FROM c WHERE c.id = @id',
        parameters: [{ name: '@id', value: id }],
      })
      .fetchAll();
    return resources[0] || null;
  }

  async findMany(params: VideoFilterParams): Promise<PaginatedResult<Video>> {
    const { page = 1, pageSize = 12, genre, ageRating, publisher, producer, creatorId, sortBy = 'latest' } = params;

    let query = 'SELECT * FROM c WHERE c.visibility = "public"';
    const parameters: { name: string; value: string | number }[] = [];

    if (genre && genre !== 'All') {
      query += ' AND c.genre = @genre';
      parameters.push({ name: '@genre', value: genre });
    }

    if (ageRating) {
      query += ' AND c.ageRating = @ageRating';
      parameters.push({ name: '@ageRating', value: ageRating });
    }

    if (publisher) {
      query += ' AND CONTAINS(LOWER(c.publisher), LOWER(@publisher))';
      parameters.push({ name: '@publisher', value: publisher });
    }

    if (producer) {
      query += ' AND CONTAINS(LOWER(c.producer), LOWER(@producer))';
      parameters.push({ name: '@producer', value: producer });
    }

    if (creatorId) {
      query += ' AND c.creatorId = @creatorId';
      parameters.push({ name: '@creatorId', value: creatorId });
    }

    if (sortBy === 'latest') {
      query += ' ORDER BY c.uploadDate DESC';
    }

    const { resources: allItems } = await this.container.items
      .query<Video>({ query, parameters })
      .fetchAll();

    const totalItems = allItems.length;
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const items = allItems.slice(startIndex, startIndex + pageSize);

    return {
      items,
      currentPage: page,
      pageSize,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  async findLatest(limit = 6): Promise<Video[]> {
    const query = 'SELECT TOP @limit * FROM c WHERE c.visibility = "public" ORDER BY c.uploadDate DESC';
    const { resources } = await this.container.items
      .query<Video>({ query, parameters: [{ name: '@limit', value: limit }] })
      .fetchAll();
    return resources;
  }

  async search(queryText: string, params: VideoFilterParams): Promise<PaginatedResult<Video>> {
    const { page = 1, pageSize = 12 } = params;
    const q = queryText.toLowerCase().trim();

    const query = `
      SELECT * FROM c 
      WHERE c.visibility = "public" 
      AND (
        CONTAINS(LOWER(c.title), @q) OR 
        CONTAINS(LOWER(c.publisher), @q) OR 
        CONTAINS(LOWER(c.producer), @q) OR 
        CONTAINS(LOWER(c.genre), @q) OR 
        CONTAINS(LOWER(c.description), @q)
      )
      ORDER BY c.uploadDate DESC
    `;

    const { resources: allItems } = await this.container.items
      .query<Video>({ query, parameters: [{ name: '@q', value: q }] })
      .fetchAll();

    const totalItems = allItems.length;
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const items = allItems.slice(startIndex, startIndex + pageSize);

    return {
      items,
      currentPage: page,
      pageSize,
      totalItems,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  async findByCreatorId(creatorId: string): Promise<Video[]> {
    const query = 'SELECT * FROM c WHERE c.creatorId = @creatorId ORDER BY c.uploadDate DESC';
    const { resources } = await this.container.items
      .query<Video>({ query, parameters: [{ name: '@creatorId', value: creatorId }] })
      .fetchAll();
    return resources;
  }

  async create(
    creatorId: string,
    creatorSummary: { id: string; username: string; displayName: string; role: 'creator'; avatarUrl: string },
    dto: CreateVideoDTO
  ): Promise<Video> {
    const newVideo: Video = {
      id: `vid-${Date.now()}`,
      creatorId,
      creator: creatorSummary,
      title: dto.title,
      publisher: dto.publisher,
      producer: dto.producer,
      genre: dto.genre,
      ageRating: dto.ageRating,
      description: dto.description || '',
      tags: dto.tags || [],
      videoUrl: dto.videoUrl,
      thumbnailUrl: dto.thumbnailUrl || 'https://images.unsplash.com/photo-1536240478700-b869070f9279?w=1200&auto=format&fit=crop&q=80',
      durationSeconds: dto.durationSeconds || 120,
      fileSizeBytes: dto.fileSizeBytes || 25000000,
      mimeType: dto.mimeType || 'video/mp4',
      visibility: dto.visibility || 'public',
      uploadDate: new Date().toISOString(),
      viewCount: 0,
      likesCount: 0,
      commentsCount: 0,
      ratings: { average: 0, count: 0 },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const { resource } = await this.container.items.create(newVideo);
    return resource as unknown as Video;
  }

  async update(id: string, dto: UpdateVideoDTO): Promise<Video> {
    const existing = await this.findById(id);
    if (!existing) throw new Error(`Video ${id} not found`);

    const updated = { ...existing, ...dto, updatedAt: new Date().toISOString() };
    const { resource } = await this.container.item(id, existing.creatorId).replace(updated);
    return resource as unknown as Video;
  }

  async delete(id: string): Promise<boolean> {
    const existing = await this.findById(id);
    if (!existing) return false;
    await this.container.item(id, existing.creatorId).delete();
    return true;
  }

  async incrementViewCount(id: string): Promise<void> {
    const existing = await this.findById(id);
    if (existing) {
      await this.container.item(id, existing.creatorId).patch([
        { op: 'incr', path: '/viewCount', value: 1 },
      ]);
    }
  }

  async updateRatings(id: string, average: number, count: number): Promise<void> {
    const existing = await this.findById(id);
    if (existing) {
      await this.container.item(id, existing.creatorId).patch([
        { op: 'set', path: '/ratings', value: { average, count } },
      ]);
    }
  }
}
