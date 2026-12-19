import axios from 'axios';
import { DEMO_MODE } from '@/config/demoMode';
import { JAIPUR_LOCATIONS } from '@/data/landingContent';
import { buildSearchQueryParams } from '@/features/search/searchParams';
import { apiClient } from '@/services/apiClient';
import {
  getListingByIdOrSlug,
  getPublicActiveProperties,
} from '@/store/demoPropertyStore';
import type { ApiResponse } from '@/types/common';
import type { LocationDiscoveryItem } from '@/types/project';
import type {
  AreaUnit,
  PlotSearchResult,
  PropertyListing,
  SearchQueryState,
} from '@/types/property';

interface BackendSearchPayload {
  items?: PropertyListing[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

const SQ_YD_MULTIPLIER: Record<AreaUnit, number> = {
  sq_yd: 1,
  sq_ft: 1 / 9,
  acres: 4840,
  hectares: 11959.9,
};

function convertToSqYd(value: string, unit: AreaUnit): number | null {
  const num = Number(value);
  if (!value || !Number.isFinite(num) || num <= 0) return null;
  return num * SQ_YD_MULTIPLIER[unit];
}

function filterAndSortDemoListings(queryState: SearchQueryState): PropertyListing[] {
  const cityTerm = queryState.city.trim().toLowerCase();
  const minPrice = queryState.minPrice ? Number(queryState.minPrice) : null;
  const maxPrice = queryState.maxPrice ? Number(queryState.maxPrice) : null;
  const minAreaSqYd = convertToSqYd(queryState.minArea, queryState.areaUnit);
  const maxAreaSqYd = convertToSqYd(queryState.maxArea, queryState.areaUnit);
  const minRoad = queryState.roadWidthMin ? Number(queryState.roadWidthMin) : null;
  const maxRoad = queryState.roadWidthMax ? Number(queryState.roadWidthMax) : null;

  const activeListings = getPublicActiveProperties();
  const filtered = activeListings.filter((item) => {
    if (queryState.tab === 'projects' && item.listingKind !== 'township') return false;
    if (queryState.tab === 'agricultural-land' && item.plotCategory !== 'Agricultural') {
      return false;
    }
    if (queryState.tab === 'commercial-land' && item.plotCategory !== 'Commercial') {
      return false;
    }

    if (cityTerm) {
      const haystack = `${item.city} ${item.locality} ${item.title} ${item.nearbyLandmark}`.toLowerCase();
      if (!haystack.includes(cityTerm)) return false;
    }

    if (queryState.localities.length > 0) {
      const locMatch = queryState.localities.some(
        (loc) => item.locality.toLowerCase() === loc.toLowerCase(),
      );
      if (!locMatch) return false;
    }

    if (queryState.category && item.plotCategory !== queryState.category) return false;
    if (minPrice !== null && item.priceInr < minPrice) return false;
    if (maxPrice !== null && item.priceInr > maxPrice) return false;
    if (minAreaSqYd !== null && item.areaSqYd < minAreaSqYd) return false;
    if (maxAreaSqYd !== null && item.areaSqYd > maxAreaSqYd) return false;

    if (queryState.sellerTypes.length > 0 && !queryState.sellerTypes.includes(item.sellerType)) {
      return false;
    }

    if (queryState.facing.length > 0 && !queryState.facing.includes(item.facing)) {
      return false;
    }

    if (minRoad !== null && item.roadWidthFt < minRoad) return false;
    if (maxRoad !== null && item.roadWidthFt > maxRoad) return false;

    if (queryState.cornerOnly && !item.isCornerPlot) return false;
    if (queryState.listingType && item.listingKind !== queryState.listingType) return false;
    if (queryState.verifiedOnly && !item.isVerified) return false;

    if (
      queryState.reraStatuses.length > 0 &&
      !queryState.reraStatuses.includes(item.legal.reraStatus)
    ) {
      return false;
    }

    if (
      queryState.approvalStatuses.length > 0 &&
      !queryState.approvalStatuses.includes(item.legal.layoutApprovalStatus)
    ) {
      return false;
    }

    if (queryState.amenities.length > 0) {
      const matchesAll = queryState.amenities.every((key) => {
        const val = item.amenities[key as keyof typeof item.amenities];
        return val === true;
      });
      if (!matchesAll) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (queryState.sort) {
    case 'newest':
      sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
      break;
    case 'price_asc':
      sorted.sort((a, b) => a.priceInr - b.priceInr);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.priceInr - a.priceInr);
      break;
    case 'area_asc':
      sorted.sort((a, b) => a.areaSqYd - b.areaSqYd);
      break;
    case 'area_desc':
      sorted.sort((a, b) => b.areaSqYd - a.areaSqYd);
      break;
    default:
      sorted.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
      break;
  }

  return sorted;
}

export async function getProperties(): Promise<PropertyListing[]> {
  if (DEMO_MODE) {
    return [...getPublicActiveProperties()];
  }
  const response = await apiClient.get<ApiResponse<BackendSearchPayload>>('/properties');
  return response.data.data?.items ?? [];
}

export async function getPropertyBySlug(
  slug: string,
  signal?: AbortSignal,
): Promise<{ item: PropertyListing | null; apiMode: 'demo' | 'live' | 'placeholder' }> {
  if (DEMO_MODE) {
    const match = getListingByIdOrSlug(slug) ?? null;
    return { item: match, apiMode: 'demo' };
  }

  try {
    const response = await apiClient.get<ApiResponse<{ item: PropertyListing | null }>>(
      `/properties/${slug}`,
      { signal },
    );
    return { item: response.data.data?.item ?? null, apiMode: 'live' };
  } catch (error) {
    if (axios.isCancel(error)) throw error;
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return { item: null, apiMode: 'placeholder' };
    }
    throw error;
  }
}

export async function searchProperties(
  queryState: SearchQueryState,
  signal?: AbortSignal,
): Promise<PlotSearchResult> {
  const limit = 12;

  if (DEMO_MODE) {
    const allMatches = filterAndSortDemoListings(queryState);
    const total = allMatches.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, queryState.page), totalPages);
    const start = (safePage - 1) * limit;

    return {
      items: allMatches.slice(start, start + limit),
      total,
      page: safePage,
      limit,
      totalPages,
      apiMode: 'demo',
    };
  }

  const params = buildSearchQueryParams(queryState);
  params.set('limit', String(limit));

  const response = await apiClient.get<ApiResponse<BackendSearchPayload>>('/properties', {
    params: Object.fromEntries(params.entries()),
    signal,
  });

  const data = response.data.data;
  return {
    items: data?.items ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? queryState.page,
    limit: data?.limit ?? limit,
    totalPages: data?.totalPages ?? 1,
    apiMode: 'live',
  };
}

export function getFeaturedProperties(limit = 6): PropertyListing[] {
  if (DEMO_MODE) {
    const featured = getPublicActiveProperties().filter((item) => item.isFeatured);
    return featured.slice(0, limit);
  }
  return [];
}

export function getRecentlyAddedProperties(limit = 6): PropertyListing[] {
  if (DEMO_MODE) {
    return [...getPublicActiveProperties()]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, limit);
  }
  return [];
}

export function getRelatedProperties(property: PropertyListing, limit = 3): PropertyListing[] {
  if (DEMO_MODE) {
    return getPublicActiveProperties()
      .filter(
        (item) =>
          item.id !== property.id &&
          (item.locality === property.locality || item.plotCategory === property.plotCategory),
      )
      .slice(0, limit);
  }
  return [];
}

export function getPropertiesByProject(projectSlug: string): PropertyListing[] {
  if (DEMO_MODE) {
    return getPublicActiveProperties().filter(
      (item) => item.project?.slug === projectSlug || item.projectId === projectSlug,
    );
  }
  return [];
}

export function getLocations(): LocationDiscoveryItem[] {
  if (DEMO_MODE) {
    const active = getPublicActiveProperties();
    return JAIPUR_LOCATIONS.map((loc) => ({
      ...loc,
      listingCount: active.filter(
        (item) => item.locality.toLowerCase() === loc.name.toLowerCase(),
      ).length,
    }));
  }
  return [...JAIPUR_LOCATIONS];
}

// Preserve backwards-compatible named aliases
export const searchPlotListings = searchProperties;
export const fetchPlotBySlug = getPropertyBySlug;
