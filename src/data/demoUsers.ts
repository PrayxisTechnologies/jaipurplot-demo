import type { AuthenticatedUser, UserRole } from '@/types/user';

export interface DemoAccountPreset {
  role: UserRole;
  label: string;
  mobile: string;
  /** Development-only mock password shown on Demo Login panel; never used in production */
  passwordHint: string;
  user: AuthenticatedUser;
}

export const DEMO_USERS: readonly DemoAccountPreset[] = [
  {
    role: 'BUYER',
    label: 'Login as Buyer',
    mobile: '9000000001',
    passwordHint: 'Demo@123',
    user: {
      id: 'demo-user-buyer-1',
      fullName: 'Aarav Sharma',
      mobile: '9000000001',
      email: 'aarav.buyer@demo-plotmarketplace.in',
      role: 'BUYER',
      city: 'Jaipur',
      status: 'Active',
      isDemoAccount: true,
      joinedAt: '2026-09-12',
      buyerDetails: {
        preferredCity: 'Jaipur',
        preferredLocations: ['Jagatpura', 'Vaishali Nagar', 'Sirsi Road'],
        budgetRange: '₹40 Lakh – ₹90 Lakh',
        preferredPlotCategory: 'Residential',
        preferredPlotArea: '150 – 250 Sq. Yd.',
        buyingTimeline: 'Within 3 Months',
      },
    },
  },
  {
    role: 'OWNER',
    label: 'Login as Owner',
    mobile: '9000000002',
    passwordHint: 'Demo@123',
    user: {
      id: 'demo-user-owner-1',
      fullName: 'Vikram Rathore',
      mobile: '9000000002',
      email: 'vikram.owner@demo-plotmarketplace.in',
      role: 'OWNER',
      city: 'Jaipur',
      status: 'Active',
      isDemoAccount: true,
      joinedAt: '2026-08-04',
      ownerDetails: {
        ownershipType: 'Freehold Individual Owner',
        city: 'Jaipur',
        propertiesToListCount: 3,
      },
    },
  },
  {
    role: 'DEALER',
    label: 'Login as Dealer',
    mobile: '9000000003',
    passwordHint: 'Demo@123',
    user: {
      id: 'demo-user-dealer-1',
      fullName: 'Amit Khandelwal',
      mobile: '9000000003',
      email: 'amit.dealer@demo-plotmarketplace.in',
      role: 'DEALER',
      city: 'Jaipur',
      status: 'Active',
      isDemoAccount: true,
      joinedAt: '2026-06-18',
      dealerDetails: {
        agencyName: 'PinkCity Land Advisory (Demo)',
        businessAddress: '204, Mahal Road Commercial Plaza, Jagatpura, Jaipur',
        operatingLocations: ['Jagatpura', 'Tonk Road', 'Vatika Road', 'Ajmer Road'],
        experienceYears: 9,
        gstin: '08DEMOGST1234Z5',
      },
    },
  },
  {
    role: 'BUILDER',
    label: 'Login as Builder',
    mobile: '9000000004',
    passwordHint: 'Demo@123',
    user: {
      id: 'demo-user-builder-1',
      fullName: 'Rajesh Sharma',
      mobile: '9000000004',
      email: 'rajesh.builder@demo-plotmarketplace.in',
      role: 'BUILDER',
      city: 'Jaipur',
      status: 'Active',
      isDemoAccount: true,
      joinedAt: '2026-05-10',
      builderDetails: {
        companyName: 'Kesar Bhumi Developers (Demo)',
        developerProfile: 'Plotted residential & commercial township developer in Jaipur.',
        registeredOffice: 'C-Scheme Corporate Towers, Jaipur, Rajasthan',
        projectCount: 3,
        reraDetails: 'DEMO-RAJ-RERA-DEV-2026',
      },
    },
  },
  {
    role: 'SUPER_ADMIN',
    label: 'Login as Super Admin',
    mobile: '9000000005',
    passwordHint: 'Admin@123',
    user: {
      id: 'demo-user-admin-1',
      fullName: 'Platform Operations Admin',
      mobile: '9000000005',
      email: 'admin@demo-plotmarketplace.in',
      role: 'SUPER_ADMIN',
      city: 'Jaipur',
      status: 'Active',
      isDemoAccount: true,
      joinedAt: '2026-01-01',
    },
  },
] as const;
