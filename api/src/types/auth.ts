import { UserRole } from './user.js';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  email?: string;
  avatarUrl?: string;
  isVerified?: boolean;
}

export interface AuthContext {
  isAuthenticated: boolean;
  user: AuthUser | null;
}
