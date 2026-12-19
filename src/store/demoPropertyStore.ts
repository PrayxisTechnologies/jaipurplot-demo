import { useSyncExternalStore } from 'react';
import { INITIAL_OWNER_LISTINGS } from '@/data/dashboardDemoData';
import { DEMO_LISTINGS } from '@/data/demoListings';
import type {
  ListingModerationStatus,
  PropertyListing,
  SellerRoleLabel,
} from '@/types/property';

const STORAGE_KEY = 'pm_unified_demo_listings_v1';

type Listener = () => void;

const listeners = new Set<Listener>();

function buildInitialListings(): PropertyListing[] {
  const ownerPresetBySlug = new Map(
    INITIAL_OWNER_LISTINGS.map((item) => [item.slug, item]),
  );

  return DEMO_LISTINGS.map((listing) => {
    const ownerPreset = ownerPresetBySlug.get(listing.slug);
    const defaultOwnerId =
      listing.sellerType === 'Owner' && listing.seller.name === 'Vikram Rathore'
        ? 'demo-user-owner-1'
        : listing.sellerType === 'Dealer'
          ? 'demo-user-dealer-1'
          : listing.sellerType === 'Builder'
            ? 'demo-user-builder-1'
            : undefined;

    const reraVerificationState =
      listing.legal.reraStatus === 'RERA Registered' && listing.legal.reraNumber
        ? 'Verified'
        : listing.legal.reraStatus === 'Registration Under Review'
          ? 'Pending Verification'
          : 'Not Verified';

    return {
      ...listing,
      moderationStatus: ownerPreset?.status ?? 'Active',
      ownerId: defaultOwnerId,
      projectId: listing.project?.slug,
      country: 'India',
      pincode: listing.pincode ?? '302017',
      projectColonyName: listing.project?.name ?? listing.locality,
      locationConfirmed: Boolean(listing.coordinates),
      viewsCount: ownerPreset?.views ?? 120 + (Number(listing.id.replace(/\D/g, '')) % 18) * 14,
      enquiriesCount: ownerPreset?.enquiries ?? (Number(listing.id.replace(/\D/g, '')) % 7) + 1,
      latchAllowed: ownerPreset?.latchAllowed ?? true,
      reraDetails: listing.reraDetails ?? {
        applicable: listing.legal.reraApplicable ? 'Yes' : 'No',
        registrationNumber: listing.legal.reraNumber ?? '',
        projectRegistrationStatus:
          listing.legal.reraStatus === 'RERA Registered'
            ? 'Registered'
            : listing.legal.reraStatus === 'Registration Under Review'
              ? 'Application Submitted'
              : listing.legal.reraStatus === 'RERA Not Applicable'
                ? 'Not Applicable'
                : listing.legal.reraStatus === 'RERA Not Registered'
                  ? 'Not Registered'
                  : 'Not Verified',
        verificationState: reraVerificationState,
        documents: [],
      },
    };
  });
}

function loadFromStorage(): PropertyListing[] {
  if (typeof window === 'undefined') {
    return buildInitialListings();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return buildInitialListings();
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return buildInitialListings();
    }
    return parsed as PropertyListing[];
  } catch {
    return buildInitialListings();
  }
}

let cachedListings: PropertyListing[] = loadFromStorage();

function persistToStorage(next: PropertyListing[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Fallback if local image/doc base64 exceeds browser localStorage quota
    try {
      const compact = next.map((item) => ({
        ...item,
        reraDetails: item.reraDetails
          ? {
              ...item.reraDetails,
              documents: item.reraDetails.documents.map((doc) => ({
                ...doc,
                previewUrl: undefined,
              })),
            }
          : undefined,
      }));
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compact));
    } catch {
      // Keep in-memory store updated even if browser storage is full
    }
  }
}

function commit(next: PropertyListing[]): PropertyListing[] {
  cachedListings = next;
  persistToStorage(next);
  listeners.forEach((listener) => listener());
  return cachedListings;
}

export function subscribeDemoProperties(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAllDemoProperties(): PropertyListing[] {
  return cachedListings;
}

export function getPublicActiveProperties(): PropertyListing[] {
  return cachedListings.filter(
    (item) => (item.moderationStatus ?? 'Active') === 'Active',
  );
}

export function getSellerListingsForUser(params: {
  userId?: string;
  sellerName?: string;
  sellerRole: SellerRoleLabel;
}): PropertyListing[] {
  return cachedListings.filter((item) => {
    if (params.userId && item.ownerId === params.userId) {
      return true;
    }
    if (params.sellerName && item.seller.name === params.sellerName && item.sellerType === params.sellerRole) {
      return true;
    }
    if (params.sellerRole === 'Dealer' && item.sellerType === 'Dealer') {
      return true;
    }
    if (params.sellerRole === 'Builder' && item.sellerType === 'Builder') {
      return true;
    }
    return false;
  });
}

export function getListingByIdOrSlug(idOrSlug: string): PropertyListing | undefined {
  return cachedListings.find(
    (item) => item.id === idOrSlug || item.slug === idOrSlug,
  );
}

function ensureUniqueSlug(desiredSlug: string, excludeId?: string): string {
  const normalizedBase =
    desiredSlug
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || `plot-${Date.now()}`;

  const conflict = (candidate: string) =>
    cachedListings.some((item) => item.slug === candidate && item.id !== excludeId);

  if (!conflict(normalizedBase)) {
    return normalizedBase;
  }
  let counter = 2;
  while (conflict(`${normalizedBase}-${counter}`)) {
    counter += 1;
  }
  return `${normalizedBase}-${counter}`;
}

export function upsertDemoProperty(listing: PropertyListing): PropertyListing {
  const existingIdx = cachedListings.findIndex((item) => item.id === listing.id);
  const safeSlug = ensureUniqueSlug(listing.slug || listing.title, listing.id);
  const prepared: PropertyListing = {
    ...listing,
    slug: safeSlug,
    updatedAt: new Date().toISOString().slice(0, 10),
    seo: listing.seo
      ? {
          ...listing.seo,
          slug: safeSlug,
        }
      : undefined,
  };

  if (existingIdx >= 0) {
    const next = [...cachedListings];
    next[existingIdx] = prepared;
    commit(next);
    return prepared;
  }

  commit([prepared, ...cachedListings]);
  return prepared;
}

export function updateDemoPropertyStatus(
  id: string,
  moderationStatus: ListingModerationStatus,
): PropertyListing | undefined {
  let updated: PropertyListing | undefined;
  const next = cachedListings.map((item) => {
    if (item.id !== id) return item;
    const isNowActive = moderationStatus === 'Active';
    const nextReraState =
      isNowActive && item.reraDetails?.verificationState === 'Pending Verification'
        ? 'Verified'
        : isNowActive && item.reraDetails?.verificationState === 'Pending Reverification'
          ? 'Verified'
          : item.reraDetails?.verificationState;

    updated = {
      ...item,
      moderationStatus,
      isVerified: isNowActive
        ? item.legal.ownershipDocsStatus === 'Verified' ||
          item.reraDetails?.verificationState === 'Verified' ||
          Boolean(item.reraDetails?.documents.length)
        : item.isVerified,
      legal: isNowActive
        ? {
            ...item.legal,
            ownershipDocsStatus:
              item.reraDetails && item.reraDetails.documents.length > 0
                ? 'Verified'
                : item.legal.ownershipDocsStatus,
            layoutApprovalStatus:
              item.reraDetails && item.reraDetails.documents.length > 0
                ? 'Verified'
                : item.legal.layoutApprovalStatus,
            reraStatus:
              item.reraDetails?.applicable === 'Yes' &&
              item.reraDetails.registrationNumber.trim().length > 0
                ? 'RERA Registered'
                : item.legal.reraStatus,
          }
        : item.legal,
      reraDetails: item.reraDetails
        ? {
            ...item.reraDetails,
            verificationState: nextReraState ?? item.reraDetails.verificationState,
          }
        : undefined,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    return updated;
  });

  if (updated) {
    commit(next);
  }
  return updated;
}

export function toggleDemoPropertyLatch(id: string): void {
  const next = cachedListings.map((item) =>
    item.id === id ? { ...item, latchAllowed: !(item.latchAllowed ?? true) } : item,
  );
  commit(next);
}

export function deleteDemoProperty(id: string): void {
  commit(cachedListings.filter((item) => item.id !== id));
}

export function useDemoProperties(): PropertyListing[] {
  return useSyncExternalStore(
    subscribeDemoProperties,
    getAllDemoProperties,
    getAllDemoProperties,
  );
}
