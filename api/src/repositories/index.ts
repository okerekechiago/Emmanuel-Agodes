import { config } from '../config/env.js';
import { IVideoRepository } from './interfaces/IVideoRepository.js';
import { IUserRepository } from './interfaces/IUserRepository.js';
import { ICommentRepository } from './interfaces/ICommentRepository.js';
import { IRatingRepository } from './interfaces/IRatingRepository.js';

import { InMemoryVideoRepository } from './memory/InMemoryVideoRepository.js';
import { InMemoryUserRepository } from './memory/InMemoryUserRepository.js';
import { InMemoryCommentRepository } from './memory/InMemoryCommentRepository.js';
import { InMemoryRatingRepository } from './memory/InMemoryRatingRepository.js';

import { CosmosVideoRepository } from './cosmos/CosmosVideoRepository.js';
import { CosmosUserRepository } from './cosmos/CosmosUserRepository.js';
import { CosmosCommentRepository } from './cosmos/CosmosCommentRepository.js';
import { CosmosRatingRepository } from './cosmos/CosmosRatingRepository.js';

export * from './interfaces/IVideoRepository.js';
export * from './interfaces/IUserRepository.js';
export * from './interfaces/ICommentRepository.js';
export * from './interfaces/IRatingRepository.js';

// Singleton repository instances
let videoRepoInstance: IVideoRepository | null = null;
let userRepoInstance: IUserRepository | null = null;
let commentRepoInstance: ICommentRepository | null = null;
let ratingRepoInstance: IRatingRepository | null = null;

export function getVideoRepository(): IVideoRepository {
  if (!videoRepoInstance) {
    videoRepoInstance = config.useInMemoryDb
      ? new InMemoryVideoRepository()
      : new CosmosVideoRepository();
  }
  return videoRepoInstance;
}

export function getUserRepository(): IUserRepository {
  if (!userRepoInstance) {
    userRepoInstance = config.useInMemoryDb
      ? new InMemoryUserRepository()
      : new CosmosUserRepository();
  }
  return userRepoInstance;
}

export function getCommentRepository(): ICommentRepository {
  if (!commentRepoInstance) {
    commentRepoInstance = config.useInMemoryDb
      ? new InMemoryCommentRepository()
      : new CosmosCommentRepository();
  }
  return commentRepoInstance;
}

export function getRatingRepository(): IRatingRepository {
  if (!ratingRepoInstance) {
    ratingRepoInstance = config.useInMemoryDb
      ? new InMemoryRatingRepository()
      : new CosmosRatingRepository();
  }
  return ratingRepoInstance;
}

// Reset function for testing
export function resetRepositories(): void {
  videoRepoInstance = null;
  userRepoInstance = null;
  commentRepoInstance = null;
  ratingRepoInstance = null;
}
