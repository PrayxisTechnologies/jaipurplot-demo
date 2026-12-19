import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AuthContext } from '@/auth/AuthContext';
import { authService } from '@/auth/authService';
import { DEMO_MODE } from '@/config/demoMode';
import { useAppStore } from '@/store/useAppStore';
import type { LoginCredentials, RegisterPayload } from '@/types/auth';
import {
  ROLE_DASHBOARD_PATH,
  type AuthenticatedUser,
  type UserRole,
} from '@/types/user';

function toStoreRole(role: UserRole): 'buyer' | 'owner' | 'dealer' | 'builder' | 'admin' {
  if (role === 'SUPER_ADMIN') return 'admin';
  return role.toLowerCase() as 'buyer' | 'owner' | 'dealer' | 'builder';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthenticatedUser | null>(() => {
    return authService.getCurrentSession()?.user ?? null;
  });
  const [isLoading, setIsLoading] = useState(!DEMO_MODE);

  const setStoreUser = useAppStore((s) => s.setUser);
  const resetStoreSession = useAppStore((s) => s.resetSession);

  useEffect(() => {
    if (DEMO_MODE) return;
    let mounted = true;
    void authService.fetchLiveCurrentUser().then((liveUser) => {
      if (mounted) {
        setUser(liveUser);
        setIsLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (user) {
      setStoreUser({
        id: user.id,
        name: user.fullName,
        role: toStoreRole(user.role),
      });
    } else {
      resetStoreSession();
    }
  }, [user, setStoreUser, resetStoreSession]);

  const login = useCallback(async (credentials: LoginCredentials) => {
    setIsLoading(true);
    try {
      const session = await authService.login(credentials);
      setUser(session.user);
      return session.user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    setIsLoading(true);
    try {
      const session = await authService.register(payload);
      setUser(session.user);
      return session.user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateUser = useCallback((updatedUser: AuthenticatedUser) => {
    const session = authService.updateProfile(updatedUser);
    setUser(session.user);
  }, []);

  const getDashboardRoute = useCallback(
    (role?: UserRole) => {
      const target = role ?? user?.role;
      return target ? ROLE_DASHBOARD_PATH[target] : '/login';
    },
    [user?.role],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        register,
        logout,
        updateUser,
        getDashboardRoute,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
