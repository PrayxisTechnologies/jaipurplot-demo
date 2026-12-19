export type PlotCategory = 'Residential' | 'Commercial' | 'Agricultural' | 'Industrial';

export type SearchTab =
  | 'buy-plots'
  | 'projects'
  | 'agricultural-land'
  | 'commercial-land';

export type SellerRoleLabel = 'Owner' | 'Dealer' | 'Builder';

export type PlotFacing =
  | 'North'
  | 'South'
  | 'East'
  | 'West'
  | 'North-East'
  | 'North-West'
  | 'South-East'
  | 'South-West';

export type AreaUnit = 'sq_yd' | 'sq_ft' | 'acres' | 'hectares';

export type ListingKind = 'individual' | 'township';

export type PlotSortOption =
  | 'relevance'
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'area_asc'
  | 'area_desc';

export type SearchViewMode = 'list' | 'grid' | 'map';

export type VerificationStatus =
  | 'Verified'
  | 'Pending'
  | 'Pending Reverification'
  | 'Not Verified'
  | 'Not Applicable'
  | 'Information Not Available';

export type ListingModerationStatus =
  | 'Draft'
  | 'Pending Review'
  | 'Active'
  | 'Rejected'
  | 'Suspended'
  | 'Sold';

export type WizardAreaUnit = 'Sq. Yd.' | 'Sq. Ft.' | 'Sq. Meter' | 'Acre' | 'Bigha';

export type ReraApplicableChoice = 'Yes' | 'No' | 'Not Sure';

export type ReraProjectRegistrationStatus =
  | 'Registered'
  | 'Application Submitted'
  | 'Not Registered'
  | 'Not Applicable'
  | 'Not Verified';

export type ReraVerificationState =
  | 'Verified'
  | 'Pending Verification'
  | 'Pending Reverification'
  | 'Not Verified';

export type LegalDocumentType =
  | 'RERA Certificate'
  | 'Ownership Document'
  | 'Approved Layout Plan'
  | 'Registry / Sale Deed'
  | 'NOC / Other Legal Documents';

export interface LegalDocumentAttachment {
  id: string;
  docType: LegalDocumentType;
  fileName: string;
  fileSizeBytes: number;
  fileType: string;
  uploadedAt: string;
  previewUrl?: string;
  status: 'Uploaded (Pending Verification)' | 'Verified' | 'Rejected';
}

export interface PropertyReraVerificationDetails {
  applicable: ReraApplicableChoice;
  registrationNumber: string;
  projectRegistrationStatus: ReraProjectRegistrationStatus;
  verificationState: ReraVerificationState;
  lastVerifiedLegalSignature?: string;
  documents: LegalDocumentAttachment[];
}

export interface MediaImageItem {
  id: string;
  url: string;
  name: string;
  isCover: boolean;
  progress: number;
}

export type MediaVideoSource = 'upload' | 'youtube' | 'instagram';

export interface MediaVideoItem {
  id: string;
  source: MediaVideoSource;
  url: string;
  title: string;
  embedUrl?: string;
  progress?: number;
}

export interface PropertySeoMarketing {
  seoTitle: string;
  metaDescription: string;
  slug: string;
  focusKeywords: string[];
  nearbyLocationKeywords: string[];
  highlights: string[];
  sellingPoints: string[];
  marketingDescription: string;
}

export type ReraStatus =
  | 'RERA Registered'
  | 'RERA Not Registered'
  | 'Registration Under Review'
  | 'RERA Not Applicable'
  | 'RERA Information Not Available';

export interface PlotCoordinates {
  lat: number;
  lng: number;
}

export interface PlotLegalDetails {
  reraApplicable: boolean;
  reraStatus: ReraStatus;
  reraNumber: string | null;
  approvingAuthority: string;
  layoutApprovalStatus: VerificationStatus;
  conversionStatus: VerificationStatus;
  landUseApproval: string;
  pattaRegistryInfo: string;
  ownershipDocsStatus: VerificationStatus;
  titleVerificationStatus: VerificationStatus;
  encumbranceInfo: string;
  legalVerificationDate: string;
}

export interface PlotSellerInfo {
  name: string;
  type: SellerRoleLabel;
  companyName?: string;
  profileImage?: string;
  verificationStatus: VerificationStatus;
  experienceYears: number;
  contactAvailable: boolean;
}

export interface PlotAmenities {
  internalRoads: boolean;
  streetLights: boolean;
  waterSupply: boolean;
  electricity: boolean;
  drainage: boolean;
  park: boolean;
  gatedCommunity: boolean;
  security: boolean;
  nearbySchools: string;
  nearbyHospitals: string;
  nearbyMarkets: string;
  publicTransport: string;
}

export interface PlotProjectSummary {
  slug: string;
  name: string;
  developerName: string;
  totalPlots: number;
  availablePlots: number;
  soldPlots: number;
  description: string;
  amenities: string[];
  approvalInfo: string;
}

export interface PlotSearchFilters {
  tab: SearchTab;
  cityOrLocality: string;
  plotCategory: PlotCategory | '';
  budget: string;
  area: string;
}

export interface SearchQueryState {
  tab: SearchTab;
  city: string;
  localities: string[];
  category: PlotCategory | '';
  minPrice: string;
  maxPrice: string;
  minArea: string;
  maxArea: string;
  areaUnit: AreaUnit;
  sellerTypes: SellerRoleLabel[];
  features: string[];
  facing: PlotFacing[];
  roadWidthMin: string;
  roadWidthMax: string;
  cornerOnly: boolean;
  amenities: string[];
  reraStatuses: ReraStatus[];
  approvalStatuses: VerificationStatus[];
  verifiedOnly: boolean;
  listingType: ListingKind | '';
  sort: PlotSortOption;
  view: SearchViewMode;
  page: number;
}

export interface PropertyListing {
  id: string;
  slug: string;
  referenceNumber: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  listingType: 'For Sale' | 'Resale' | 'New Plot';
  listingKind: ListingKind;
  createdAt: string;
  updatedAt: string;
  postedAt: string;

  // Location
  state: string;
  city: string;
  locality: string;
  nearbyLandmark: string;
  fullAddress: string;
  location: string;
  coordinates?: PlotCoordinates;
  mapAvailable: boolean;

  // Property Details
  plotCategory: PlotCategory;
  plotArea: number;
  areaSqYd: number;
  areaUnit: AreaUnit;
  areaDisplay: string;
  dimensions: string;
  frontageFt: number;
  depthFt: number;
  facing: PlotFacing;
  isCornerPlot: boolean;
  roadWidthFt: number;
  roadAccess: string;
  boundaryWall: boolean;
  landUse: string;
  ownershipType: 'Freehold' | 'Leasehold' | 'Cooperative' | 'Ancestral';
  availabilityStatus: 'Available' | 'Reserved' | 'Sold';

  // Pricing
  priceInr: number;
  priceDisplay: string;
  pricePerSqYd: number;
  pricePerSqYdDisplay: string;
  negotiable: boolean;
  bookingAmountDisplay: string;
  additionalChargesNote: string;

  // Legal, Seller, Amenities, Media, Project
  legal: PlotLegalDetails;
  seller: PlotSellerInfo;
  sellerType: SellerRoleLabel;
  amenities: PlotAmenities;
  imageUrl: string;
  images: string[];
  hasVideo: boolean;
  videoUrl?: string;
  layoutImageUrl?: string;
  isVerified: boolean;
  isFeatured?: boolean;
  project?: PlotProjectSummary;

  // Extended unified seller listing & editing fields
  moderationStatus?: ListingModerationStatus;
  ownerId?: string;
  projectId?: string;
  country?: string;
  pincode?: string;
  projectColonyName?: string;
  locationConfirmed?: boolean;
  wizardAreaUnit?: WizardAreaUnit;
  bookingAmountInr?: number;
  additionalChargesInr?: number;
  stampDutyInfo?: string;
  maintenanceCharges?: string;
  reraDetails?: PropertyReraVerificationDetails;
  plotFeaturesList?: string[];
  nearbyFacilitiesList?: string[];
  customAmenities?: string[];
  mediaImages?: MediaImageItem[];
  mediaVideos?: MediaVideoItem[];
  seo?: PropertySeoMarketing;
  viewsCount?: number;
  enquiriesCount?: number;
  latchAllowed?: boolean;
}

export interface PlotSearchResult {
  items: PropertyListing[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  apiMode: 'demo' | 'live' | 'placeholder';
}
