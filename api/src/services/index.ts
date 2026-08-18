import {
  getVideoRepository,
  getUserRepository,
  getCommentRepository,
  getRatingRepository,
} from '../repositories/index.js';
import { VideoService } from './VideoService.js';
import { UserService } from './UserService.js';
import { CommentService } from './CommentService.js';
import { RatingService } from './RatingService.js';
import { StorageService } from './StorageService.js';

export * from './VideoService.js';
export * from './UserService.js';
export * from './CommentService.js';
export * from './RatingService.js';
export * from './StorageService.js';

// Singleton service container
export function getServices() {
  const videoRepo = getVideoRepository();
  const userRepo = getUserRepository();
  const commentRepo = getCommentRepository();
  const ratingRepo = getRatingRepository();

  return {
    videoService: new VideoService(videoRepo, ratingRepo, userRepo),
    userService: new UserService(userRepo, videoRepo),
    commentService: new CommentService(commentRepo, videoRepo),
    ratingService: new RatingService(ratingRepo, videoRepo),
    storageService: new StorageService(),
  };
}
