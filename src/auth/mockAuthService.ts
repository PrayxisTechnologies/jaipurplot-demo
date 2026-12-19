import { DEMO_USERS } from '@/data/demoUsers';
import type { AuthSession, LoginCredentials, RegisterPayload } from '@/types/auth';
import type { AuthenticatedUser } from '@/types/user';

const SESSION_STORAGE_KEY = 'pm_demo_auth_session_v1';

/**
 * In-memory registry of newly registered demo accounts during this browser session.
 * Plain-text passwords are never written to localStorage.
 */
const runtimeRegisteredAccounts: Array<{
  mobile: string;
  password: string;
  user: AuthenticatedUser;
}> = [];

function createSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `demo-session-${Date.now()}`;
}

function saveSession(user: AuthenticatedUser): AuthSession {
  const session: AuthSession = {
    sessionId: createSessionId(),
    user,
    isDemoSession: true,
    createdAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors in restricted browser modes
  }

  return session;
}

export const mockAuthService = {
  getCurrentSession(): AuthSession | null {
    try {
      const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AuthSession;
      if (!parsed?.user?.id || !parsed?.user?.role) return null;
      return parsed;
    } catch {
      return null;
    }
  },

  async login(credentials: LoginCredentials): Promise<AuthSession> {
    const mobile = credentials.mobile.replace(/\D/g, '').slice(-10);

    const preset = DEMO_USERS.find((item) => item.mobile === mobile);
    if (preset) {
      if (credentials.password !== preset.passwordHint) {
        throw new Error('Invalid demo password for this mobile number.');
      }
      return saveSession(preset.user);
    }

    const custom = runtimeRegisteredAccounts.find((item) => item.mobile === mobile);
    if (custom) {
      if (credentials.password !== custom.password) {
        throw new Error('Invalid password for the registered demo account.');
      }
      return saveSession(custom.user);
    }

    throw new Error(
      'Mobile number not found. Use one of the 5 demo accounts or register a new demo account.',
    );
  },

  async register(payload: RegisterPayload): Promise<AuthSession> {
    // Public registration must never create a Super Admin account.
    if ((payload.role as string) === 'SUPER_ADMIN') {
      throw new Error('Public registration as Super Admin is not permitted.');
    }

    const normalizedMobile = payload.mobile.replace(/\D/g, '').slice(-10);
    const existsInDemo = DEMO_USERS.some((item) => item.mobile === normalizedMobile);
    const existsInRuntime = runtimeRegisteredAccounts.some(
      (item) => item.mobile === normalizedMobile,
    );

    if (existsInDemo || existsInRuntime) {
      throw new Error('This mobile number is already registered in demo mode.');
    }

    const city =
      payload.buyerDetails?.preferredCity ??
      payload.ownerDetails?.city ??
      'Jaipur';

    const newUser: AuthenticatedUser = {
      id: `demo-reg-${Date.now()}`,
      fullName: payload.fullName.trim(),
      mobile: normalizedMobile,
      email: payload.email.trim(),
      role: payload.role,
      city,
      status: 'Active',
      isDemoAccount: true,
      joinedAt: new Date().toISOString().slice(0, 10),
      buyerDetails: payload.buyerDetails,
      ownerDetails: payload.ownerDetails,
      dealerDetails: payload.dealerDetails,
      builderDetails: payload.builderDetails,
    };

    runtimeRegisteredAccounts.push({
      mobile: normalizedMobile,
      password: payload.password,
      user: newUser,
    });

    return saveSession(newUser);
  },

  async logout(): Promise<void> {
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  },

  updateSessionUser(updatedUser: AuthenticatedUser): AuthSession {
    return saveSession(updatedUser);
  },
};
