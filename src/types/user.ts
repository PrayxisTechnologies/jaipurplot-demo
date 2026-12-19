export type UserRole = 'BUYER' | 'OWNER' | 'DEALER' | 'BUILDER' | 'SUPER_ADMIN';

export const ROLE_DASHBOARD_PATH: Record<UserRole, string> = {
  BUYER: '/dashboard/buyer',
  OWNER: '/dashboard/owner',
  DEALER: '/dashboard/dealer',
  BUILDER: '/dashboard/builder',
  SUPER_ADMIN: '/admin',
};

export const ROLE_DISPLAY_LABEL: Record<UserRole, string> = {
  BUYER: 'Buyer',
  OWNER: 'Property Owner',
  DEALER: 'Real Estate Dealer',
  BUILDER: 'Builder / Developer',
  SUPER_ADMIN: 'Super Admin',
};

export interface BuyerProfileDetails {
  preferredCity: string;
  preferredLocations: string[];
  budgetRange: string;
  preferredPlotCategory: string;
  preferredPlotArea: string;
  buyingTimeline: string;
}

export interface OwnerProfileDetails {
  ownershipType: string;
  city: string;
  propertiesToListCount: number;
}

export interface DealerProfileDetails {
  agencyName: string;
  businessAddress: string;
  operatingLocations: string[];
  experienceYears: number;
  gstin?: string;
}

export interface BuilderProfileDetails {
  companyName: string;
  developerProfile: string;
  registeredOffice: string;
  projectCount: number;
  reraDetails?: string;
}

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  role: UserRole;
  city: string;
  status: 'Active' | 'Suspended';
  isDemoAccount: boolean;
  joinedAt: string;
  buyerDetails?: BuyerProfileDetails;
  ownerDetails?: OwnerProfileDetails;
  dealerDetails?: DealerProfileDetails;
  builderDetails?: BuilderProfileDetails;
}
