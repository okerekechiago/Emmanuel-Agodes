import { Video, CreateVideoDTO, UpdateVideoDTO, VideoFilterParams, PaginatedResult } from '../../types/index.js';

export interface IVideoRepository {
  findById(id: string): Promise<Video | null>;
  findMany(params: VideoFilterParams): Promise<PaginatedResult<Video>>;
  findLatest(limit: number): Promise<Video[]>;
  search(query: string, params: VideoFilterParams): Promise<PaginatedResult<Video>>;
  findByCreatorId(creatorId: string): Promise<Video[]>;
  create(creatorId: string, creatorSummary: { id: string; username: string; displayName: string; role: 'creator'; avatarUrl: string }, dto: CreateVideoDTO): Promise<Video>;
  update(id: string, dto: UpdateVideoDTO): Promise<Video>;
  delete(id: string): Promise<boolean>;
  incrementViewCount(id: string): Promise<void>;
  updateRatings(id: string, average: number, count: number): Promise<void>;
}
