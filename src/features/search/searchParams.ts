import type {
  AreaUnit,
  ListingKind,
  PlotCategory,
  PlotFacing,
  PlotSortOption,
  ReraStatus,
  SearchQueryState,
  SearchTab,
  SearchViewMode,
  SellerRoleLabel,
  VerificationStatus,
} from '@/types/property';

export const DEFAULT_SEARCH_STATE: SearchQueryState = {
  tab: 'buy-plots',
  city: 'Jaipur',
  localities: [],
  category: '',
  minPrice: '',
  maxPrice: '',
  minArea: '',
  maxArea: '',
  areaUnit: 'sq_yd',
  sellerTypes: [],
  features: [],
  facing: [],
  roadWidthMin: '',
  roadWidthMax: '',
  cornerOnly: false,
  amenities: [],
  reraStatuses: [],
  approvalStatuses: [],
  verifiedOnly: false,
  listingType: '',
  sort: 'relevance',
  view: 'list',
  page: 1,
};

const VALID_TABS = new Set<SearchTab>([
  'buy-plots',
  'projects',
  'agricultural-land',
  'commercial-land',
]);

const CATEGORY_FROM_PARAM: Record<string, PlotCategory> = {
  residential: 'Residential',
  commercial: 'Commercial',
  agricultural: 'Agricultural',
  industrial: 'Industrial',
};

const VALID_AREA_UNITS = new Set<AreaUnit>(['sq_yd', 'sq_ft', 'acres', 'hectares']);
const VALID_SORTS = new Set<PlotSortOption>([
  'relevance',
  'newest',
  'price_asc',
  'price_desc',
  'area_asc',
  'area_desc',
]);
const VALID_VIEWS = new Set<SearchViewMode>(['list', 'grid', 'map']);

const SELLER_FROM_PARAM: Record<string, SellerRoleLabel> = {
  owner: 'Owner',
  dealer: 'Dealer',
  builder: 'Builder',
};

const FACING_VALUES: readonly PlotFacing[] = [
  'North',
  'South',
  'East',
  'West',
  'North-East',
  'North-West',
  'South-East',
  'South-West',
];

const RERA_STATUS_VALUES: readonly ReraStatus[] = [
  'RERA Registered',
  'RERA Not Registered',
  'Registration Under Review',
  'RERA Not Applicable',
  'RERA Information Not Available',
];

const APPROVAL_STATUS_VALUES: readonly VerificationStatus[] = [
  'Verified',
  'Pending',
  'Not Verified',
  'Not Applicable',
  'Information Not Available',
];

function parseCsvList(value: string | null): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function budgetPresetToRange(preset: string): { minPrice: string; maxPrice: string } {
  switch (preset) {
    case 'under-25l':
      return { minPrice: '', maxPrice: '2500000' };
    case '25l-50l':
      return { minPrice: '2500000', maxPrice: '5000000' };
    case '50l-1cr':
      return { minPrice: '5000000', maxPrice: '10000000' };
    case '1cr-plus':
      return { minPrice: '10000000', maxPrice: '' };
    default:
      return { minPrice: '', maxPrice: '' };
  }
}

export function rangeToBudgetPreset(minPrice: string, maxPrice: string): string {
  if (!minPrice && maxPrice === '2500000') return 'under-25l';
  if (minPrice === '2500000' && maxPrice === '5000000') return '25l-50l';
  if (minPrice === '5000000' && maxPrice === '10000000') return '50l-1cr';
  if (minPrice === '10000000' && !maxPrice) return '1cr-plus';
  return '';
}

export function areaPresetToRange(preset: string): { minArea: string; maxArea: string } {
  switch (preset) {
    case 'under-100':
      return { minArea: '', maxArea: '100' };
    case '100-200':
      return { minArea: '100', maxArea: '200' };
    case '200-400':
      return { minArea: '200', maxArea: '400' };
    case '400-plus':
      return { minArea: '400', maxArea: '' };
    default:
      return { minArea: '', maxArea: '' };
  }
}

export function rangeToAreaPreset(minArea: string, maxArea: string): string {
  if (!minArea && maxArea === '100') return 'under-100';
  if (minArea === '100' && maxArea === '200') return '100-200';
  if (minArea === '200' && maxArea === '400') return '200-400';
  if (minArea === '400' && !maxArea) return '400-plus';
  return '';
}

export function parseSearchQueryParams(params: URLSearchParams): SearchQueryState {
  const tabParam = params.get('tab') as SearchTab | null;
  const tab = tabParam && VALID_TABS.has(tabParam) ? tabParam : DEFAULT_SEARCH_STATE.tab;

  const city = params.get('city')?.trim() ?? DEFAULT_SEARCH_STATE.city;
  const localities = parseCsvList(params.get('locality'));

  const categoryRaw = params.get('category')?.toLowerCase() ?? '';
  const category = CATEGORY_FROM_PARAM[categoryRaw] ?? '';

  const areaUnitRaw = params.get('areaUnit') as AreaUnit | null;
  const areaUnit =
    areaUnitRaw && VALID_AREA_UNITS.has(areaUnitRaw) ? areaUnitRaw : 'sq_yd';

  const sellerTypes = parseCsvList(params.get('sellerType'))
    .map((item) => SELLER_FROM_PARAM[item.toLowerCase()])
    .filter((item): item is SellerRoleLabel => Boolean(item));

  const facingRaw = parseCsvList(params.get('facing'));
  const facing = FACING_VALUES.filter((f) =>
    facingRaw.some((raw) => raw.toLowerCase() === f.toLowerCase()),
  );

  const reraRaw = parseCsvList(params.get('rera'));
  const reraStatuses = RERA_STATUS_VALUES.filter((r) =>
    reraRaw.some((raw) => raw.toLowerCase() === r.toLowerCase()),
  );

  const approvalRaw = parseCsvList(params.get('approval'));
  const approvalStatuses = APPROVAL_STATUS_VALUES.filter((a) =>
    approvalRaw.some((raw) => raw.toLowerCase() === a.toLowerCase()),
  );

  const listingTypeRaw = params.get('listingType');
  const listingType: ListingKind | '' =
    listingTypeRaw === 'individual' || listingTypeRaw === 'township' ? listingTypeRaw : '';

  const sortRaw = params.get('sort') as PlotSortOption | null;
  const sort = sortRaw && VALID_SORTS.has(sortRaw) ? sortRaw : 'relevance';

  const viewRaw = params.get('view') as SearchViewMode | null;
  const view = viewRaw && VALID_VIEWS.has(viewRaw) ? viewRaw : 'list';

  const pageParsed = Number.parseInt(params.get('page') ?? '1', 10);
  const page = Number.isFinite(pageParsed) && pageParsed > 0 ? pageParsed : 1;

  return {
    tab,
    city,
    localities,
    category,
    minPrice: params.get('minPrice') ?? '',
    maxPrice: params.get('maxPrice') ?? '',
    minArea: params.get('minArea') ?? '',
    maxArea: params.get('maxArea') ?? '',
    areaUnit,
    sellerTypes,
    features: parseCsvList(params.get('features')),
    facing,
    roadWidthMin: params.get('roadWidthMin') ?? '',
    roadWidthMax: params.get('roadWidthMax') ?? '',
    cornerOnly: params.get('corner') === '1',
    amenities: parseCsvList(params.get('amenities')),
    reraStatuses,
    approvalStatuses,
    verifiedOnly: params.get('verified') === '1',
    listingType,
    sort,
    view,
    page,
  };
}

export function buildSearchQueryParams(state: SearchQueryState): URLSearchParams {
  const params = new URLSearchParams();

  if (state.tab !== 'buy-plots') params.set('tab', state.tab);
  if (state.city.trim()) params.set('city', state.city.trim());
  if (state.localities.length > 0) params.set('locality', state.localities.join(','));
  if (state.category) params.set('category', state.category.toLowerCase());
  if (state.minPrice) params.set('minPrice', state.minPrice);
  if (state.maxPrice) params.set('maxPrice', state.maxPrice);
  if (state.minArea) params.set('minArea', state.minArea);
  if (state.maxArea) params.set('maxArea', state.maxArea);
  if (state.areaUnit !== 'sq_yd') params.set('areaUnit', state.areaUnit);
  if (state.sellerTypes.length > 0) {
    params.set(
      'sellerType',
      state.sellerTypes.map((s) => s.toLowerCase()).join(','),
    );
  }
  if (state.features.length > 0) params.set('features', state.features.join(','));
  if (state.facing.length > 0) {
    params.set('facing', state.facing.map((f) => f.toLowerCase()).join(','));
  }
  if (state.roadWidthMin) params.set('roadWidthMin', state.roadWidthMin);
  if (state.roadWidthMax) params.set('roadWidthMax', state.roadWidthMax);
  if (state.cornerOnly) params.set('corner', '1');
  if (state.amenities.length > 0) params.set('amenities', state.amenities.join(','));
  if (state.reraStatuses.length > 0) params.set('rera', state.reraStatuses.join(','));
  if (state.approvalStatuses.length > 0) params.set('approval', state.approvalStatuses.join(','));
  if (state.verifiedOnly) params.set('verified', '1');
  if (state.listingType) params.set('listingType', state.listingType);
  if (state.sort !== 'relevance') params.set('sort', state.sort);
  if (state.view !== 'list') params.set('view', state.view);
  if (state.page > 1) params.set('page', String(state.page));

  return params;
}
