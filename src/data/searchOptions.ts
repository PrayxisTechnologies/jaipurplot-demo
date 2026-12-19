import type {
  AreaUnit,
  ListingKind,
  PlotCategory,
  PlotFacing,
  PlotSortOption,
  ReraStatus,
  SellerRoleLabel,
  VerificationStatus,
} from '@/types/property';

export const JAIPUR_POPULAR_LOCALITIES = [
  'Jagatpura',
  'Ajmer Road',
  'Tonk Road',
  'Vaishali Nagar',
  'Mansarovar',
  'Sikar Road',
  'Sirsi Road',
  'Kalwar Road',
  'Vatika Road',
  'Mahindra SEZ',
  'Bagru',
  'Renwal',
  'Chaksu',
  'Agra Road',
  'Delhi Road',
] as const;

export const PLOT_CATEGORY_OPTIONS: readonly { value: PlotCategory; label: string }[] = [
  { value: 'Residential', label: 'Residential' },
  { value: 'Commercial', label: 'Commercial' },
  { value: 'Agricultural', label: 'Agricultural' },
  { value: 'Industrial', label: 'Industrial' },
] as const;

export const BUDGET_PRESET_RANGES = [
  { id: 'under-25l', label: 'Under ₹25 Lakh', minPrice: '', maxPrice: '2500000' },
  { id: '25l-50l', label: '₹25L – ₹50L', minPrice: '2500000', maxPrice: '5000000' },
  { id: '50l-1cr', label: '₹50L – ₹1 Cr', minPrice: '5000000', maxPrice: '10000000' },
  { id: '1cr-plus', label: '₹1 Cr & Above', minPrice: '10000000', maxPrice: '' },
] as const;

export const AREA_UNIT_OPTIONS: readonly { value: AreaUnit; label: string }[] = [
  { value: 'sq_yd', label: 'Sq. Yd.' },
  { value: 'sq_ft', label: 'Sq. Ft.' },
  { value: 'acres', label: 'Acres' },
  { value: 'hectares', label: 'Hectares' },
] as const;

export const SELLER_TYPE_OPTIONS: readonly { value: SellerRoleLabel; label: string }[] = [
  { value: 'Owner', label: 'Owner' },
  { value: 'Dealer', label: 'Dealer' },
  { value: 'Builder', label: 'Builder / Developer' },
] as const;

export const PLOT_FACING_OPTIONS: readonly PlotFacing[] = [
  'North',
  'South',
  'East',
  'West',
  'North-East',
  'North-West',
  'South-East',
  'South-West',
] as const;

export const LISTING_TYPE_OPTIONS: readonly { value: ListingKind; label: string }[] = [
  { value: 'individual', label: 'Individual Plot' },
  { value: 'township', label: 'Township Project Inventory' },
] as const;

export const AMENITY_FILTER_OPTIONS = [
  { id: 'internalRoads', label: 'Internal Roads' },
  { id: 'streetLights', label: 'Street Lights' },
  { id: 'waterSupply', label: 'Water Supply' },
  { id: 'electricity', label: 'Electricity' },
  { id: 'drainage', label: 'Drainage' },
  { id: 'park', label: 'Park' },
  { id: 'gatedCommunity', label: 'Gated Community' },
  { id: 'security', label: 'Security' },
] as const;

export const RERA_STATUS_FILTER_OPTIONS: readonly ReraStatus[] = [
  'RERA Registered',
  'Registration Under Review',
  'RERA Not Registered',
  'RERA Not Applicable',
  'RERA Information Not Available',
] as const;

export const APPROVAL_STATUS_FILTER_OPTIONS: readonly VerificationStatus[] = [
  'Verified',
  'Pending',
  'Not Verified',
  'Not Applicable',
] as const;

export const SORT_OPTIONS: readonly { value: PlotSortOption; label: string }[] = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'area_asc', label: 'Area: Low to High' },
  { value: 'area_desc', label: 'Area: High to Low' },
] as const;
