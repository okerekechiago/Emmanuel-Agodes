import { HttpRequest, HttpResponseInit } from '@azure/functions';
import { authenticate } from './auth.js';
import { unauthorized, forbidden } from './responses.js';
import { AuthUser, Video } from '../types/index.js';

export interface AuthResult {
  isAllowed: boolean;
  user: AuthUser | null;
  errorResponse?: HttpResponseInit;
}

/**
 * Checks if the request is authenticated.
 * Returns 401 Unauthorized if unauthenticated.
 */
export function requireAuth(request: HttpRequest): AuthResult {
  const auth = authenticate(request);
  if (!auth.isAuthenticated || !auth.user) {
    return {
      isAllowed: false,
      user: null,
      errorResponse: unauthorized('Authentication required. Please sign in to access this endpoint.'),
    };
  }

  return {
    isAllowed: true,
    user: auth.user,
  };
}

/**
 * Checks if the request is from a user with 'creator' role.
 * Returns 401 Unauthorized if unauthenticated.
 * Returns 403 Forbidden if user has 'consumer' role.
 */
export function requireCreator(request: HttpRequest): AuthResult {
  const authResult = requireAuth(request);
  if (!authResult.isAllowed || !authResult.user) {
    return authResult;
  }

  if (authResult.user.role !== 'creator') {
    return {
      isAllowed: false,
      user: authResult.user,
      errorResponse: forbidden(
        'Access Forbidden: Only registered Creators are authorized to perform this operation on AGODES.'
      ),
    };
  }

  return {
    isAllowed: true,
    user: authResult.user,
  };
}

/**
 * Checks if the authenticated creator owns the target video.
 * Returns 403 Forbidden if the creator does not own the video.
 */
export function requireVideoOwnership(user: AuthUser, video: Video): { isAllowed: boolean; errorResponse?: HttpResponseInit } {
  if (user.role !== 'creator') {
    return {
      isAllowed: false,
      errorResponse: forbidden('Access Forbidden: Creator role required.'),
    };
  }

  if (video.creatorId !== user.id) {
    return {
      isAllowed: false,
      errorResponse: forbidden('Access Forbidden: You can only edit or delete your own video productions.'),
    };
  }

  return { isAllowed: true };
}
