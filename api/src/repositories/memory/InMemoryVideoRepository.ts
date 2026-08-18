import { IVideoRepository } from '../interfaces/IVideoRepository.js';
import { Video, CreateVideoDTO, UpdateVideoDTO, VideoFilterParams, PaginatedResult } from '../../types/index.js';
import { SEED_USERS } from './InMemoryUserRepository.js';

export const SEED_VIDEOS: Video[] = [
  {
    id: 'vid-1',
    creatorId: 'user-creator-1',
    creator: {
      id: SEED_USERS[0].id,
      username: SEED_USERS[0].username,
      displayName: SEED_USERS[0].displayName,
      avatarUrl: SEED_USERS[0].avatarUrl,
      role: 'creator',
      isVerified: true,
    },
    title: 'Neon Horizon: Cyberpunk 2099',
    publisher: 'Aetheria Interactive Studios',
    producer: 'Alex Rivers',
    genre: 'Sci-Fi & Cyberpunk',
    ageRating: '16+',
    description: 'An expansive cinematic exploration of a multi-tiered cyberpunk megalopolis in 4K HDR.',
    tags: ['cyberpunk', 'sci-fi', '4k', 'ue5'],
    uploadDate: '2026-02-10T14:30:00Z',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1200&auto=format&fit=crop&q=80',
    durationSeconds: 734,
    fileSizeBytes: 48500000,
    mimeType: 'video/mp4',
    visibility: 'public',
    viewCount: 64200,
    likesCount: 5120,
    commentsCount: 148,
    ratings: { average: 4.8, count: 320 },
    createdAt: '2026-02-10T14:30:00Z',
    updatedAt: '2026-02-10T14:30:00Z',
  },
  {
    id: 'vid-2',
    creatorId: 'user-creator-2',
    creator: {
      id: SEED_USERS[1].id,
      username: SEED_USERS[1].username,
      displayName: SEED_USERS[1].displayName,
      avatarUrl: SEED_USERS[1].avatarUrl,
      role: 'creator',
      isVerified: true,
    },
    title: 'Sanctuary of Ice: Arctic Caverns',
    publisher: 'National Geographic Vanguard',
    producer: 'Elena Rostova',
    genre: 'Documentary & Nature',
    ageRating: 'All Ages',
    description: 'FPV drone flight inside the sub-zero ice caves of Vatnajökull glacier in Iceland.',
    tags: ['iceland', 'nature', 'fpv', 'glacier', 'documentary'],
    uploadDate: '2026-02-08T09:15:00Z',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&auto=format&fit=crop&q=80',
    durationSeconds: 596,
    fileSizeBytes: 62400000,
    mimeType: 'video/mp4',
    visibility: 'public',
    viewCount: 98400,
    likesCount: 9450,
    commentsCount: 312,
    ratings: { average: 4.9, count: 610 },
    createdAt: '2026-02-08T09:15:00Z',
    updatedAt: '2026-02-08T09:15:00Z',
  },
  {
    id: 'vid-3',
    creatorId: 'user-creator-1',
    creator: {
      id: SEED_USERS[0].id,
      username: SEED_USERS[0].username,
      displayName: SEED_USERS[0].displayName,
      avatarUrl: SEED_USERS[0].avatarUrl,
      role: 'creator',
      isVerified: true,
    },
    title: 'Interstellar Voyage: Nebula Core',
    publisher: 'Cosmos Media Group',
    producer: 'Alex Rivers',
    genre: 'Sci-Fi & Cyberpunk',
    ageRating: 'All Ages',
    description: 'Deep-space visual symphony charting a journey into a stellar nursery 4,000 light-years away.',
    tags: ['space', 'astronomy', 'cosmos', 'jwst'],
    uploadDate: '2026-02-01T12:00:00Z',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80',
    durationSeconds: 15,
    fileSizeBytes: 41200000,
    mimeType: 'video/mp4',
    visibility: 'public',
    viewCount: 78900,
    likesCount: 7210,
    commentsCount: 215,
    ratings: { average: 4.9, count: 480 },
    createdAt: '2026-02-01T12:00:00Z',
    updatedAt: '2026-02-01T12:00:00Z',
  },
];

export class InMemoryVideoRepository implements IVideoRepository {
  private videos: Video[] = [...SEED_VIDEOS];

  async findById(id: string): Promise<Video | null> {
    const video = this.videos.find((v) => v.id === id);
    return video ? { ...video } : null;
  }

  async findMany(params: VideoFilterParams): Promise<PaginatedResult<Video>> {
    const { page = 1, pageSize = 12, genre, ageRating, publisher, producer, creatorId, sortBy = 'latest' } = params;

    let filtered = [...this.videos].filter((v) => v.visibility === 'public');

    if (genre && genre !== 'All') {
      filtered = filtered.filter((v) => v.genre.toLowerCase() === genre.toLowerCase());
    }

    if (ageRating) {
      filtered = filtered.filter((v) => v.ageRating === ageRating);
    }

    if (publisher) {
      filtered = filtered.filter((v) => v.publisher.toLowerCase().includes(publisher.toLowerCase()));
    }

    if (producer) {
      filtered = filtered.filter((v) => v.producer.toLowerCase().includes(producer.toLowerCase()));
    }

    if (creatorId) {
      filtered = filtered.filter((v) => v.creatorId === creatorId);
    }

    // Sorting
    if (sortBy === 'rating') {
      filtered.sort((a, b) => b.ratings.average - a.ratings.average || b.ratings.count - a.ratings.count);
    } else if (sortBy === 'popular' || sortBy === 'views') {
      filtered.sort((a, b) => b.viewCount + b.likesCount * 2 - (a.viewCount + a.likesCount * 2));
    } else {
      // default: latest
      filtered.sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
    }

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const items = filtered.slice(startIndex, startIndex + pageSize);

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
    const sorted = [...this.videos]
      .filter((v) => v.visibility === 'public')
      .sort((a, b) => new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime());
    return sorted.slice(0, limit);
  }

  async search(query: string, params: VideoFilterParams): Promise<PaginatedResult<Video>> {
    const q = (query || '').toLowerCase().trim();
    const { page = 1, pageSize = 12 } = params;

    const filtered = this.videos.filter((v) => {
      if (v.visibility !== 'public') return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.publisher.toLowerCase().includes(q) ||
        v.producer.toLowerCase().includes(q) ||
        v.genre.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const items = filtered.slice(startIndex, startIndex + pageSize);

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
    return this.videos.filter((v) => v.creatorId === creatorId);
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

    this.videos.unshift(newVideo);
    return { ...newVideo };
  }

  async update(id: string, dto: UpdateVideoDTO): Promise<Video> {
    const index = this.videos.findIndex((v) => v.id === id);
    if (index === -1) throw new Error(`Video ${id} not found`);

    this.videos[index] = {
      ...this.videos[index],
      ...dto,
      updatedAt: new Date().toISOString(),
    };

    return { ...this.videos[index] };
  }

  async delete(id: string): Promise<boolean> {
    const index = this.videos.findIndex((v) => v.id === id);
    if (index === -1) return false;
    this.videos.splice(index, 1);
    return true;
  }

  async incrementViewCount(id: string): Promise<void> {
    const video = this.videos.find((v) => v.id === id);
    if (video) video.viewCount += 1;
  }

  async updateRatings(id: string, average: number, count: number): Promise<void> {
    const video = this.videos.find((v) => v.id === id);
    if (video) {
      video.ratings = { average, count };
    }
  }
}
