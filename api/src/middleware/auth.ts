import { HttpRequest } from '@azure/functions';
import { AuthContext, AuthUser, UserRole } from '../types/index.js';

/**
 * ============================================================================
 * DEVELOPMENT AUTHENTICATION MIDDLEWARE
 * ============================================================================
 * NOTE: This is a DEVELOPMENT ONLY authentication resolver.
 * In a future Azure production deployment, this will be replaced by:
 * 1. Azure App Service / Static Web Apps EasyAuth (x-ms-client-principal header)
 * 2. Or Azure Entra ID / JWT validation middleware.
 *
 * For local execution and testing, it resolves user identity from:
 * - Direct HTTP headers: 'x-user-id' and 'x-user-role'
 * - Or 'Authorization: Bearer agodes_jwt_token_<id>_<role>_...'
 * - Or 'Authorization: Bearer dev_<role>_<id>'
 * ============================================================================
 */

export const DEV_USERS: Record<string, AuthUser> = {
  'user-creator-1': {
    id: 'user-creator-1',
    username: 'alex_rivers',
    displayName: 'Alex Rivers',
    role: 'creator',
    email: 'creator@agodes.io',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    isVerified: true,
  },
  'user-creator-2': {
    id: 'user-creator-2',
    username: 'elena_rostova',
    displayName: 'Elena Rostova',
    role: 'creator',
    email: 'elena@agodes.io',
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&auto=format&fit=crop&q=80',
    isVerified: true,
  },
  'user-consumer-1': {
    id: 'user-consumer-1',
    username: 'maya_lin',
    displayName: 'Maya Lin',
    role: 'consumer',
    email: 'consumer@agodes.io',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&auto=format&fit=crop&q=80',
    isVerified: false,
  },
};

export function authenticate(request: HttpRequest): AuthContext {
  // 1. Check Azure Static Web Apps client principal header (Future Azure integration)
  const clientPrincipal = request.headers.get('x-ms-client-principal');
  if (clientPrincipal) {
    try {
      const decoded = JSON.parse(Buffer.from(clientPrincipal, 'base64').toString('ascii'));
      const roles = decoded.userRoles || [];
      const isCreator = roles.includes('creator');
      return {
        isAuthenticated: true,
        user: {
          id: decoded.userId,
          username: decoded.userDetails || 'azure_user',
          displayName: decoded.userDetails || 'Azure User',
          role: (isCreator ? 'creator' : 'consumer') as UserRole,
        },
      };
    } catch {
      // fallback to dev headers
    }
  }

  // 2. Development explicit headers: x-user-id and x-user-role
  const headerUserId = request.headers.get('x-user-id');
  const headerUserRole = request.headers.get('x-user-role') as UserRole | null;

  if (headerUserId) {
    const matchedDevUser = DEV_USERS[headerUserId];
    if (matchedDevUser) {
      return {
        isAuthenticated: true,
        user: {
          ...matchedDevUser,
          role: headerUserRole || matchedDevUser.role,
        },
      };
    }

    return {
      isAuthenticated: true,
      user: {
        id: headerUserId,
        username: headerUserId,
        displayName: headerUserId,
        role: headerUserRole || 'consumer',
      },
    };
  }

  // 3. Bearer Token parsing (agodes_jwt_token_<userId>_<role>_...)
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7).trim();
    
    // Pattern: agodes_jwt_token_<id>_<role>_<ts> or dev_<role>_<id>
    const match = token.match(/^(?:agodes_jwt_token|dev)_([a-zA-Z0-9-]+)_([a-zA-Z0-9-]+)/);
    if (match) {
      const p1 = match[1];
      const p2 = match[2];
      const role: UserRole = p1 === 'creator' || p2 === 'creator' ? 'creator' : 'consumer';
      const userId = p1 === 'creator' || p1 === 'consumer' ? p2 : p1;

      const matchedDevUser = DEV_USERS[userId];
      if (matchedDevUser) {
        return {
          isAuthenticated: true,
          user: { ...matchedDevUser, role },
        };
      }

      return {
        isAuthenticated: true,
        user: {
          id: userId,
          username: userId,
          displayName: userId,
          role,
        },
      };
    }
  }

  // Unauthenticated
  return {
    isAuthenticated: false,
    user: null,
  };
}
