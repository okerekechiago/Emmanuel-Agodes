import { IUserRepository } from '../interfaces/IUserRepository.js';
import { User } from '../../types/index.js';

export const SEED_USERS: User[] = [
  {
    id: 'user-creator-1',
    username: 'alex_rivers',
    displayName: 'Alex Rivers',
    role: 'creator',
    email: 'creator@agodes.io',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1600&auto=format&fit=crop&q=80',
    bio: 'Cinematographer and Unreal Engine director. Producing immersive sci-fi shorts.',
    website: 'https://alexrivers.studio',
    location: 'Los Angeles, CA',
    isVerified: true,
    stats: {
      followersCount: 38400,
      followingCount: 142,
      uploadsCount: 12,
      totalLikesReceived: 94200,
      totalViewsReceived: 450000,
      averageRatingReceived: 4.8,
    },
    createdAt: '2025-01-10T10:00:00Z',
    updatedAt: '2026-01-15T12:00:00Z',
  },
  {
    id: 'user-creator-2',
    username: 'elena_rostova',
    displayName: 'Elena Rostova',
    role: 'creator',
    email: 'elena@agodes.io',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&auto=format&fit=crop&q=80',
    bio: 'Wildlife documentary producer. Filming Arctic expeditions in 8K.',
    website: 'https://arctic-lens.org',
    location: 'Reykjavik, Iceland',
    isVerified: true,
    stats: {
      followersCount: 52100,
      followingCount: 95,
      uploadsCount: 24,
      totalLikesReceived: 180000,
      totalViewsReceived: 890000,
      averageRatingReceived: 4.9,
    },
    createdAt: '2024-11-20T08:30:00Z',
    updatedAt: '2026-02-01T15:00:00Z',
  },
  {
    id: 'user-consumer-1',
    username: 'maya_lin',
    displayName: 'Maya Lin',
    role: 'consumer',
    email: 'consumer@agodes.io',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    bannerUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1600&auto=format&fit=crop&q=80',
    bio: 'Film enthusiast, sci-fi buff, and digital media reviewer on AGODES.',
    location: 'Seattle, WA',
    isVerified: false,
    stats: {
      followersCount: 120,
      followingCount: 45,
      uploadsCount: 0,
      totalLikesReceived: 0,
      totalViewsReceived: 0,
    },
    createdAt: '2025-03-01T12:00:00Z',
    updatedAt: '2026-02-10T11:00:00Z',
  },
];

export class InMemoryUserRepository implements IUserRepository {
  private users: User[] = [...SEED_USERS];

  async findById(id: string): Promise<User | null> {
    const user = this.users.find((u) => u.id === id);
    return user ? { ...user } : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const user = this.users.find((u) => u.username.toLowerCase() === username.toLowerCase());
    return user ? { ...user } : null;
  }

  async create(user: User): Promise<User> {
    const newUser = { ...user };
    this.users.push(newUser);
    return newUser;
  }

  async update(id: string, partialUser: Partial<User>): Promise<User> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) throw new Error(`User ${id} not found`);
    this.users[index] = { ...this.users[index], ...partialUser, updatedAt: new Date().toISOString() };
    return { ...this.users[index] };
  }
}
