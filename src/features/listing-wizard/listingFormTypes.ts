import type {
  AreaUnit,
  LegalDocumentAttachment,
  LegalDocumentType,
  ListingModerationStatus,
  MediaImageItem,
  MediaVideoItem,
  PlotCategory,
  PlotCoordinates,
  PlotFacing,
  ReraApplicableChoice,
  ReraProjectRegistrationStatus,
  ReraVerificationState,
  SellerRoleLabel,
  WizardAreaUnit,
} from '@/types/property';

export interface ListingWizardStepDef {
  step: number;
  shortTitle: string;
  title: string;
  description: string;
}

export const LISTING_WIZARD_STEPS: readonly ListingWizardStepDef[] = [
  {
    step: 1,
    shortTitle: 'Basic Info',
    title: 'Basic Property Information',
    description: 'Plot category, dimensions, facing, road width and availability',
  },
  {
    step: 2,
    shortTitle: 'Location & Map',
    title: 'Location & Interactive Map',
    description: 'Address, locality autocomplete and confirmed map pin',
  },
  {
    step: 3,
    shortTitle: 'Pricing',
    title: 'Pricing & Financial Details',
    description: 'Total asking price, auto unit rate and charge breakdown',
  },
  {
    step: 4,
    shortTitle: 'RERA & Legal',
    title: 'RERA & Legal Verification',
    description: 'Optional RERA details and verification documents',
  },
  {
    step: 5,
    shortTitle: 'Amenities',
    title: 'Amenities & Nearby Facilities',
    description: 'Plot infrastructure features, nearby landmarks and custom tags',
  },
  {
    step: 6,
    shortTitle: 'Media',
    title: 'Images, Videos & Media',
    description: 'Gallery photos, cover selection and YouTube / Instagram / local video',
  },
  {
    step: 7,
    shortTitle: 'SEO & Marketing',
    title: 'SEO & Marketing Information',
    description: 'Search snippet, URL slug, focus keywords and highlights',
  },
  {
    step: 8,
    shortTitle: 'Preview & Submit',
    title: 'Preview & Submission',
    description: 'Review complete marketplace listing and submit or save draft',
  },
] as const;

export type WizardListingType = 'New Plot' | 'Resale Plot';
export type WizardOwnershipType = 'Freehold' | 'Leasehold' | 'Other';
export type WizardRoadAccessType = 'Main Road' | 'Internal Road' | 'Other';
export type WizardAvailabilityType = 'Available' | 'Reserved' | 'Sold';

export const WIZARD_AREA_UNIT_OPTIONS: readonly WizardAreaUnit[] = [
  'Sq. Yd.',
  'Sq. Ft.',
  'Sq. Meter',
  'Acre',
  'Bigha',
] as const;

export const WIZARD_OWNERSHIP_OPTIONS: readonly WizardOwnershipType[] = [
  'Freehold',
  'Leasehold',
  'Other',
] as const;

export const WIZARD_ROAD_ACCESS_OPTIONS: readonly WizardRoadAccessType[] = [
  'Main Road',
  'Internal Road',
  'Other',
] as const;

export const WIZARD_AVAILABILITY_OPTIONS: readonly WizardAvailabilityType[] = [
  'Available',
  'Reserved',
  'Sold',
] as const;

export const WIZARD_FACING_OPTIONS: readonly PlotFacing[] = [
  'North',
  'South',
  'East',
  'West',
  'North-East',
  'North-West',
  'South-East',
  'South-West',
] as const;

export const WIZARD_CATEGORY_OPTIONS: readonly PlotCategory[] = [
  'Residential',
  'Commercial',
  'Industrial',
  'Agricultural',
] as const;

export const RERA_APPLICABLE_OPTIONS: readonly ReraApplicableChoice[] = [
  'Yes',
  'No',
  'Not Sure',
] as const;

export const RERA_PROJECT_STATUS_OPTIONS: readonly ReraProjectRegistrationStatus[] = [
  'Registered',
  'Application Submitted',
  'Not Registered',
  'Not Applicable',
  'Not Verified',
] as const;

export const LEGAL_DOCUMENT_TYPES: readonly LegalDocumentType[] = [
  'RERA Certificate',
  'Ownership Document',
  'Approved Layout Plan',
  'Registry / Sale Deed',
  'NOC / Other Legal Documents',
] as const;

export const PLOT_FEATURES_OPTIONS: readonly string[] = [
  'Gated Community',
  '24x7 Security',
  'CCTV Surveillance',
  'Boundary Wall',
  'Internal Blacktop / Concrete Road',
  'Street Lights',
  'Drainage System',
  'Water Supply',
  'Electricity Connection',
  'Underground Cabling',
  'Park / Green Area',
  'Children Play Area',
  'Clubhouse',
  'Jogging Track',
  'Rainwater Harvesting',
  'Corner Plot Advantage',
  'Vastu Compliant',
  'Wide Road Access',
  'Loan Facility Available',
  'JDA / RERA Approved Layout',
] as const;

export const NEARBY_FACILITIES_OPTIONS: readonly string[] = [
  'School',
  'Hospital',
  'Market / Mall',
  'Bus Stand',
  'Metro Station',
  'Railway Station',
  'Airport',
  'Highway Access',
  'IT Park / Industrial Hub',
  'Petrol Pump',
  'Bank / ATM',
  'Police Station',
  'Temple / Religious Place',
  'Park / Garden',
] as const;

export const KEY_SELLING_POINTS_OPTIONS: readonly string[] = [
  'Prime Location',
  'Corner Plot',
  'Main Road Facing',
  'JDA / Local Authority Approved',
  'High Appreciation Potential',
  'Ready for Immediate Construction',
  'Bank Loan Available',
  'Gated Township',
  'Clear Title',
  'Best Investment Opportunity',
] as const;

export interface LocationSuggestion {
  label: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
}

export const LOCATION_AUTOCOMPLETE_SUGGESTIONS: readonly LocationSuggestion[] = [
  { label: 'Jagatpura, Jaipur, Rajasthan', locality: 'Jagatpura', city: 'Jaipur', state: 'Rajasthan', pincode: '302017', lat: 26.8295, lng: 75.8621 },
  { label: 'Mahal Road, Jagatpura, Jaipur', locality: 'Jagatpura', city: 'Jaipur', state: 'Rajasthan', pincode: '302017', lat: 26.8091, lng: 75.8664 },
  { label: 'Vaishali Nagar, Jaipur, Rajasthan', locality: 'Vaishali Nagar', city: 'Jaipur', state: 'Rajasthan', pincode: '302021', lat: 26.9124, lng: 75.7418 },
  { label: 'Ajmer Road, Jaipur, Rajasthan', locality: 'Ajmer Road', city: 'Jaipur', state: 'Rajasthan', pincode: '302026', lat: 26.8856, lng: 75.6989 },
  { label: 'Tonk Road, Jaipur, Rajasthan', locality: 'Tonk Road', city: 'Jaipur', state: 'Rajasthan', pincode: '302022', lat: 26.7845, lng: 75.8147 },
  { label: 'Mansarovar Extension, Jaipur, Rajasthan', locality: 'Mansarovar', city: 'Jaipur', state: 'Rajasthan', pincode: '302020', lat: 26.8358, lng: 75.7524 },
  { label: 'Sirsi Road, Jaipur, Rajasthan', locality: 'Sirsi Road', city: 'Jaipur', state: 'Rajasthan', pincode: '302034', lat: 26.9219, lng: 75.7102 },
  { label: 'Sikar Road, Jaipur, Rajasthan', locality: 'Sikar Road', city: 'Jaipur', state: 'Rajasthan', pincode: '302013', lat: 26.9896, lng: 75.7749 },
  { label: 'Kalwar Road, Jaipur, Rajasthan', locality: 'Kalwar Road', city: 'Jaipur', state: 'Rajasthan', pincode: '302012', lat: 26.9438, lng: 75.6845 },
  { label: 'Vatika Road, Jaipur, Rajasthan', locality: 'Vatika Road', city: 'Jaipur', state: 'Rajasthan', pincode: '303905', lat: 26.7429, lng: 75.8398 },
  { label: 'Mahindra SEZ, Jaipur, Rajasthan', locality: 'Mahindra SEZ', city: 'Jaipur', state: 'Rajasthan', pincode: '302037', lat: 26.8185, lng: 75.6471 },
  { label: 'Bagru, Jaipur, Rajasthan', locality: 'Bagru', city: 'Jaipur', state: 'Rajasthan', pincode: '303007', lat: 26.8141, lng: 75.5458 },
  { label: 'Agra Road, Jaipur, Rajasthan', locality: 'Agra Road', city: 'Jaipur', state: 'Rajasthan', pincode: '302031', lat: 26.8832, lng: 75.9012 },
  { label: 'Delhi Road, Jaipur, Rajasthan', locality: 'Delhi Road', city: 'Jaipur', state: 'Rajasthan', pincode: '302028', lat: 26.9964, lng: 75.8935 },
  { label: 'Chaksu, Jaipur, Rajasthan', locality: 'Chaksu', city: 'Jaipur', state: 'Rajasthan', pincode: '303901', lat: 26.6012, lng: 75.9482 },
] as const;

export interface PropertyListingFormValues {
  // Meta context (preserved on edit)
  id?: string;
  referenceNumber?: string;
  createdAt?: string;
  existingModerationStatus?: ListingModerationStatus;
  existingViewsCount?: number;
  existingEnquiriesCount?: number;
  latchAllowed: boolean;
  projectId?: string;
  originalLegalSignature?: string;
  originalVerificationState?: ReraVerificationState;

  // Step 1 — Basic Information
  title: string;
  listingType: WizardListingType;
  plotCategory: PlotCategory;
  ownershipType: WizardOwnershipType;
  description: string;
  plotArea: string;
  areaUnit: WizardAreaUnit;
  frontageFt: string;
  depthFt: string;
  facing: PlotFacing;
  isCornerPlot: boolean;
  roadWidthFt: string;
  roadAccess: WizardRoadAccessType;
  availabilityStatus: WizardAvailabilityType;

  // Step 2 — Location & Map
  country: string;
  state: string;
  city: string;
  locality: string;
  projectColonyName: string;
  fullAddress: string;
  pincode: string;
  nearbyLandmark: string;
  coordinates: PlotCoordinates;
  locationConfirmed: boolean;

  // Step 3 — Pricing & Financial
  totalPriceInr: string;
  negotiable: boolean;
  bookingAmountInr: string;
  additionalChargesInr: string;
  stampDutyInfo: string;
  maintenanceCharges: string;

  // Step 4 — RERA & Legal
  reraApplicable: ReraApplicableChoice;
  reraNumber: string;
  reraProjectStatus: ReraProjectRegistrationStatus;
  reraVerificationState: ReraVerificationState;
  approvingAuthority: string;
  legalDocuments: LegalDocumentAttachment[];

  // Step 5 — Amenities & Nearby Facilities
  plotFeatures: string[];
  nearbyFacilities: string[];
  customAmenities: string[];

  // Step 6 — Images, Videos & Media
  mediaImages: MediaImageItem[];
  mediaVideos: MediaVideoItem[];

  // Step 7 — SEO & Marketing
  seoTitle: string;
  metaDescription: string;
  slug: string;
  focusKeywords: string[];
  nearbyLocationKeywords: string[];
  highlights: string[];
  sellingPoints: string[];
  marketingDescription: string;
}

export interface WizardSellerContext {
  userId?: string;
  sellerName: string;
  sellerRole: SellerRoleLabel;
  companyName?: string;
  projectSlug?: string;
  projectName?: string;
}

export function mapWizardUnitToCoreUnit(unit: WizardAreaUnit): AreaUnit {
  switch (unit) {
    case 'Sq. Ft.':
      return 'sq_ft';
    case 'Acre':
      return 'acres';
    case 'Sq. Meter':
    case 'Bigha':
    case 'Sq. Yd.':
    default:
      return 'sq_yd';
  }
}
