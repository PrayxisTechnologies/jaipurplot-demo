import { createContext, useContext } from 'react';
import type { LoginCredentials, RegisterPayload } from '@/types/auth';
import type { AuthenticatedUser, UserRole } from '@/types/user';

export interface AuthContextValue {
  user: AuthenticatedUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthenticatedUser>;
  register: (payload: RegisterPayload) => Promise<AuthenticatedUser>;
  logout: () => Promise<void>;
  updateUser: (updatedUser: AuthenticatedUser) => void;
  getDashboardRoute: (role?: UserRole) => string;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
