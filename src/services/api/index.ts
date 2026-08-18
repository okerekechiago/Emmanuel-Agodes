export * from './client';
export * from './authService';
export * from './videoService';
export * from './userService';
export * from './commentService';
export * from './ratingService';
export * from './storageService';
export * from './notificationApi';

// Legacy alias compatibility
export { authApi } from './authService';
export { videoService as mediaApi } from './videoService';
export { userService as userApi } from './userService';
export { commentService as commentApi } from './commentService';
