import { DEMO_MODE } from '@/config/demoMode';
import { mockAuthService } from '@/auth/mockAuthService';
import { apiClient } from '@/services/apiClient';
import { extractApiErrorMessage } from '@/services/dashboardApiService';
import type { ApiResponse } from '@/types/common';
import type { AuthSession, LoginCredentials, RegisterPayload } from '@/types/auth';
import type { AuthenticatedUser } from '@/types/user';

interface BackendAuthData {
  user: AuthenticatedUser;
}

/**
 * Auth service facade.
 * Uses mockAuthService when DEMO_MODE is true, and live /api/v1/auth endpoints when false.
 */
export const authService = {
  getCurrentSession(): AuthSession | null {
    if (DEMO_MODE) {
      return mockAuthService.getCurrentSession();
    }
    return null;
  },

  async fetchLiveCurrentUser(): Promise<AuthenticatedUser | null> {
    if (DEMO_MODE) {
      return mockAuthService.getCurrentSession()?.user ?? null;
    }
    try {
      const response = await apiClient.get<ApiResponse<BackendAuthData>>('/auth/me');
      return response.data.data?.user ?? null;
    } catch {
      return null;
    }
  },

  async login(credentials: LoginCredentials): Promise<AuthSession> {
    if (DEMO_MODE) {
      return mockAuthService.login(credentials);
    }
    try {
      const response = await apiClient.post<ApiResponse<BackendAuthData>>('/auth/login', credentials);
      const user = response.data.data?.user;
      if (!user) {
        throw new Error(response.data.message || 'Login failed');
      }
      return {
        sessionId: user.id,
        user,
        isDemoSession: false as unknown as true,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(extractApiErrorMessage(error, 'Invalid mobile number or password'));
    }
  },

  async register(payload: RegisterPayload & { verificationToken?: string }): Promise<AuthSession> {
    if (DEMO_MODE) {
      return mockAuthService.register(payload);
    }
    try {
      const response = await apiClient.post<ApiResponse<BackendAuthData>>('/auth/register', payload);
      const user = response.data.data?.user;
      if (!user) {
        throw new Error(response.data.message || 'Registration failed');
      }
      return {
        sessionId: user.id,
        user,
        isDemoSession: false as unknown as true,
        createdAt: new Date().toISOString(),
      };
    } catch (error) {
      throw new Error(extractApiErrorMessage(error, 'Registration failed'));
    }
  },

  async logout(): Promise<void> {
    if (DEMO_MODE) {
      return mockAuthService.logout();
    }
    await apiClient.post('/auth/logout');
  },

  updateProfile(updatedUser: AuthenticatedUser): AuthSession {
    if (DEMO_MODE) {
      return mockAuthService.updateSessionUser(updatedUser);
    }
    void apiClient.patch('/users/profile', {
      fullName: updatedUser.fullName,
      email: updatedUser.email,
      city: updatedUser.city,
      buyerDetails: updatedUser.buyerDetails,
      ownerDetails: updatedUser.ownerDetails,
      dealerDetails: updatedUser.dealerDetails,
      builderDetails: updatedUser.builderDetails,
    });
    return {
      sessionId: updatedUser.id,
      user: updatedUser,
      isDemoSession: false as unknown as true,
      createdAt: new Date().toISOString(),
    };
  },
};
