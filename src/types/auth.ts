import type {
  AuthenticatedUser,
  BuilderProfileDetails,
  BuyerProfileDetails,
  DealerProfileDetails,
  OwnerProfileDetails,
  UserRole,
} from '@/types/user';

export type PublicRegisterRole = Exclude<UserRole, 'SUPER_ADMIN'>;

export interface LoginCredentials {
  mobile: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  mobile: string;
  email: string;
  password: string;
  role: PublicRegisterRole;
  buyerDetails?: BuyerProfileDetails;
  ownerDetails?: OwnerProfileDetails;
  dealerDetails?: DealerProfileDetails;
  builderDetails?: BuilderProfileDetails;
}

/**
 * Simulated session persisted in localStorage for demo continuity.
 * Plain-text passwords are NEVER stored here.
 */
export interface AuthSession {
  sessionId: string;
  user: AuthenticatedUser;
  isDemoSession: true;
  createdAt: string;
}
