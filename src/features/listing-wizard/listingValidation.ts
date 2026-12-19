import { DEMO_PROJECTS } from '@/data/demoProjects';
import {
  AGRICULTURAL_LAND_IMAGES,
  COMMERCIAL_PLOT_IMAGES,
  INDUSTRIAL_PLOT_IMAGES,
  RESIDENTIAL_PLOT_IMAGES,
} from '@/data/mediaAssets';
import type {
  LegalDocumentAttachment,
  ListingModerationStatus,
  MediaImageItem,
  PlotCategory,
  PlotLegalDetails,
  PropertyListing,
  ReraStatus,
  WizardAreaUnit,
} from '@/types/property';
import {
  mapWizardUnitToCoreUnit,
  type PropertyListingFormValues,
  type WizardSellerContext,
} from './listingFormTypes';

const SQ_YD_FACTOR: Record<WizardAreaUnit, number> = {
  'Sq. Yd.': 1,
  'Sq. Ft.': 1 / 9,
  'Sq. Meter': 1.19599,
  Acre: 4840,
  Bigha: 3025,
};

export function toSqYd(areaValue: number, unit: WizardAreaUnit): number {
  if (!Number.isFinite(areaValue) || areaValue <= 0) return 0;
  return Number((areaValue * SQ_YD_FACTOR[unit]).toFixed(2));
}

export function formatIndianCurrency(amountInr: number): string {
  if (!Number.isFinite(amountInr) || amountInr <= 0) return '₹0';
  return `₹${Math.round(amountInr).toLocaleString('en-IN')}`;
}

export function formatShortIndianPrice(amountInr: number): string {
  if (!Number.isFinite(amountInr) || amountInr <= 0) return '₹0';
  if (amountInr >= 10_000_000) {
    return `₹${(amountInr / 10_000_000).toFixed(2)} Cr`;
  }
  if (amountInr >= 100_000) {
    return `₹${(amountInr / 100_000).toFixed(2)} Lakh`;
  }
  return formatIndianCurrency(amountInr);
}

export function calculatePricePerUnit(totalPrice: number, area: number): number {
  if (!Number.isFinite(totalPrice) || !Number.isFinite(area) || area <= 0 || totalPrice <= 0) {
    return 0;
  }
  return Math.round(totalPrice / area);
}

export function slugifyText(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function parseVideoUrl(rawUrl: string): {
  source: 'youtube' | 'instagram' | null;
  embedUrl?: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { source: null, error: 'Please enter a YouTube or Instagram video URL.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { source: null, error: 'Enter a valid https:// YouTube or Instagram URL.' };
  }

  const host = parsed.hostname.toLowerCase();

  // YouTube
  if (host.includes('youtube.com') || host.includes('youtu.be')) {
    let videoId = '';
    if (host.includes('youtu.be')) {
      videoId = parsed.pathname.replace('/', '').split('/')[0] ?? '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] ?? '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] ?? '';
    } else {
      videoId = parsed.searchParams.get('v') ?? '';
    }

    if (!videoId || videoId.length < 5) {
      return {
        source: null,
        error: 'Could not extract a valid YouTube video ID (supports watch, shorts, youtu.be).',
      };
    }

    return {
      source: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
    };
  }

  // Instagram
  if (host.includes('instagram.com')) {
    const match = parsed.pathname.match(/\/(reel|p|tv)\/([A-Za-z0-9_-]+)/);
    if (!match) {
      return {
        source: null,
        error: 'Enter an Instagram Reel or Post URL (e.g. instagram.com/reel/...).',
      };
    }
    return {
      source: 'instagram',
      embedUrl: `https://www.instagram.com/${match[1]}/${match[2]}/embed`,
    };
  }

  return {
    source: null,
    error: 'Only YouTube (youtube.com / youtu.be) and Instagram (instagram.com) links are supported.',
  };
}

export function generateSuggestedSeo(values: PropertyListingFormValues): {
  seoTitle: string;
  metaDescription: string;
  slug: string;
  focusKeywords: string[];
  nearbyLocationKeywords: string[];
} {
  const areaLabel = values.plotArea ? `${values.plotArea} ${values.areaUnit}` : 'Prime Plot';
  const locality = values.locality.trim() || 'Jaipur';
  const city = values.city.trim() || 'Jaipur';
  const priceLabel = values.totalPriceInr
    ? formatShortIndianPrice(Number(values.totalPriceInr))
    : 'Attractive Price';
  const titleBase =
    values.title.trim() ||
    `${values.facing} Facing ${areaLabel} ${values.plotCategory} Plot in ${locality}`;

  const seoTitle = `${titleBase} | ${locality}, ${city} Plot for Sale`.slice(0, 68);
  const reraNote =
    values.reraApplicable === 'Yes' && values.reraNumber.trim()
      ? `RERA Ref: ${values.reraNumber.trim()}.`
      : 'Plot-only marketplace listing.';
  const metaDescription = `Explore this ${areaLabel} ${values.ownershipType.toLowerCase()} ${values.plotCategory.toLowerCase()} plot at ${locality}, ${city} (${priceLabel}). ${values.facing} facing, ${values.roadWidthFt || '40'} ft road. ${reraNote}`.slice(
    0,
    158,
  );
  const slug = slugifyText(`${titleBase}-${locality}-${city}`);

  const focusKeywords = [
    `${values.plotCategory.toLowerCase()} plot in ${locality.toLowerCase()}`,
    `${locality.toLowerCase()} plots for sale`,
    `${values.ownershipType.toLowerCase()} plot ${city.toLowerCase()}`,
  ];

  const nearbyLocationKeywords = [
    locality,
    city,
    values.nearbyLandmark.trim(),
    values.projectColonyName.trim(),
  ].filter((token, idx, arr) => token.length > 0 && arr.indexOf(token) === idx);

  return {
    seoTitle,
    metaDescription,
    slug,
    focusKeywords,
    nearbyLocationKeywords,
  };
}

export function getLegalSignature(values: {
  reraApplicable: string;
  reraNumber: string;
  reraProjectStatus: string;
  approvingAuthority: string;
  legalDocuments: LegalDocumentAttachment[];
}): string {
  const docTokens = values.legalDocuments
    .map((doc) => `${doc.docType}:${doc.fileName}`)
    .sort()
    .join('|');
  return [
    values.reraApplicable,
    values.reraNumber.trim(),
    values.reraProjectStatus,
    values.approvingAuthority.trim(),
    docTokens,
  ].join('::');
}

export function validateWizardStep(
  step: number,
  values: PropertyListingFormValues,
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (step === 1) {
    if (values.title.trim().length < 8) {
      errors.title = 'Enter a descriptive property title (at least 8 characters).';
    }
    if (!values.description.trim() || values.description.trim().length < 20) {
      errors.description = 'Enter a clear plot description (at least 20 characters).';
    }
    const areaNum = Number(values.plotArea);
    if (!Number.isFinite(areaNum) || areaNum <= 0) {
      errors.plotArea = 'Enter a valid plot area greater than 0.';
    }
    const frontageNum = Number(values.frontageFt);
    const depthNum = Number(values.depthFt);
    if (!Number.isFinite(frontageNum) || frontageNum <= 0) {
      errors.frontageFt = 'Enter plot frontage in ft.';
    }
    if (!Number.isFinite(depthNum) || depthNum <= 0) {
      errors.depthFt = 'Enter plot depth in ft.';
    }
    const roadWidth = Number(values.roadWidthFt);
    if (!Number.isFinite(roadWidth) || roadWidth <= 0) {
      errors.roadWidthFt = 'Enter abutting road width in ft.';
    }
  }

  if (step === 2) {
    if (!values.state.trim()) errors.state = 'State is required.';
    if (!values.city.trim()) errors.city = 'City is required.';
    if (!values.locality.trim()) errors.locality = 'Locality / Area is required.';
    if (!values.fullAddress.trim() || values.fullAddress.trim().length < 8) {
      errors.fullAddress = 'Enter a complete plot address or sector/khasra reference.';
    }
    if (!/^\d{6}$/.test(values.pincode.trim())) {
      errors.pincode = 'Enter a valid 6-digit Indian pincode.';
    }
    if (!values.locationConfirmed) {
      errors.locationConfirmed =
        'Confirm the plot coordinates on the interactive map using "Use This Location".';
    }
  }

  if (step === 3) {
    const totalPrice = Number(values.totalPriceInr);
    if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
      errors.totalPriceInr = 'Enter a valid total asking price in INR (₹).';
    }
    if (values.bookingAmountInr.trim()) {
      const booking = Number(values.bookingAmountInr);
      if (!Number.isFinite(booking) || booking < 0) {
        errors.bookingAmountInr = 'Booking amount must be a valid positive number.';
      }
    }
    if (values.additionalChargesInr.trim()) {
      const extra = Number(values.additionalChargesInr);
      if (!Number.isFinite(extra) || extra < 0) {
        errors.additionalChargesInr = 'Additional charges must be a valid positive number.';
      }
    }
  }

  if (step === 6) {
    if (values.mediaImages.length === 0) {
      errors.mediaImages = 'Upload at least 1 plot or layout image (or add sample plot photos).';
    }
  }

  if (step === 7) {
    if (values.seoTitle.trim().length > 75) {
      errors.seoTitle = 'Keep SEO title concise (recommended under 75 characters).';
    }
    if (!values.slug.trim()) {
      errors.slug = 'Provide a clean URL slug or click "Generate Suggested SEO".';
    }
  }

  return errors;
}

export function validateRequiredForSubmission(
  values: PropertyListingFormValues,
): { firstInvalidStep: number | null; errors: Record<string, string> } {
  const requiredSteps = [1, 2, 3, 6, 7];
  for (const step of requiredSteps) {
    const errs = validateWizardStep(step, values);
    if (Object.keys(errs).length > 0) {
      return { firstInvalidStep: step, errors: errs };
    }
  }
  return { firstInvalidStep: null, errors: {} };
}

export function getFallbackCategoryGallery(category: PlotCategory): readonly string[] {
  switch (category) {
    case 'Commercial':
      return COMMERCIAL_PLOT_IMAGES;
    case 'Agricultural':
      return AGRICULTURAL_LAND_IMAGES;
    case 'Industrial':
      return INDUSTRIAL_PLOT_IMAGES;
    case 'Residential':
    default:
      return RESIDENTIAL_PLOT_IMAGES;
  }
}

export function createDefaultWizardValues(
  context?: Partial<WizardSellerContext> & { projectSlug?: string },
): PropertyListingFormValues {
  const matchedProject = context?.projectSlug
    ? DEMO_PROJECTS.find((p) => p.slug === context.projectSlug)
    : undefined;

  return {
    latchAllowed: true,
    projectId: matchedProject?.slug,
    title: '',
    listingType: 'New Plot',
    plotCategory: 'Residential',
    ownershipType: 'Freehold',
    description: '',
    plotArea: '',
    areaUnit: 'Sq. Yd.',
    frontageFt: '30',
    depthFt: '60',
    facing: 'East',
    isCornerPlot: false,
    roadWidthFt: '40',
    roadAccess: 'Internal Road',
    availabilityStatus: 'Available',

    country: 'India',
    state: 'Rajasthan',
    city: matchedProject?.city ?? 'Jaipur',
    locality: matchedProject?.locality ?? 'Jagatpura',
    projectColonyName: matchedProject?.name ?? '',
    fullAddress: matchedProject
      ? `${matchedProject.name}, ${matchedProject.locality}, Jaipur`
      : '',
    pincode: '302017',
    nearbyLandmark: '',
    coordinates: { lat: 26.8295, lng: 75.8621 },
    locationConfirmed: false,

    totalPriceInr: '',
    negotiable: true,
    bookingAmountInr: '',
    additionalChargesInr: '',
    stampDutyInfo: 'Standard Rajasthan stamp duty & registration applicable as per DLC.',
    maintenanceCharges: '',

    reraApplicable: matchedProject?.legal.reraApplicable ? 'Yes' : 'Not Sure',
    reraNumber: matchedProject?.legal.reraNumber ?? '',
    reraProjectStatus:
      matchedProject?.legal.reraStatus === 'RERA Registered'
        ? 'Registered'
        : 'Not Verified',
    reraVerificationState: 'Not Verified',
    approvingAuthority:
      matchedProject?.legal.approvingAuthority ?? 'Jaipur Development Authority (JDA)',
    legalDocuments: [],

    plotFeatures: matchedProject ? ['Gated Community', 'Internal Blacktop / Concrete Road', 'Water Supply', 'Electricity Connection'] : ['Water Supply'],
    nearbyFacilities: ['School', 'Hospital', 'Market / Mall'],
    customAmenities: [],

    mediaImages: [],
    mediaVideos: [],

    seoTitle: '',
    metaDescription: '',
    slug: '',
    focusKeywords: [],
    nearbyLocationKeywords: [],
    highlights: [],
    sellingPoints: ['Clear Title'],
    marketingDescription: '',
  };
}

export function listingToWizardValues(listing: PropertyListing): PropertyListingFormValues {
  const unit: WizardAreaUnit =
    listing.wizardAreaUnit ??
    (listing.areaUnit === 'sq_ft'
      ? 'Sq. Ft.'
      : listing.areaUnit === 'acres'
        ? 'Acre'
        : listing.areaUnit === 'hectares'
          ? 'Sq. Meter'
          : 'Sq. Yd.');

  const plotFeatures: string[] = listing.plotFeaturesList ? [...listing.plotFeaturesList] : [];
  if (plotFeatures.length === 0) {
    if (listing.amenities.gatedCommunity) plotFeatures.push('Gated Community');
    if (listing.amenities.security) plotFeatures.push('24x7 Security');
    if (listing.boundaryWall) plotFeatures.push('Boundary Wall');
    if (listing.amenities.internalRoads) plotFeatures.push('Internal Blacktop / Concrete Road');
    if (listing.amenities.streetLights) plotFeatures.push('Street Lights');
    if (listing.amenities.drainage) plotFeatures.push('Drainage System');
    if (listing.amenities.waterSupply) plotFeatures.push('Water Supply');
    if (listing.amenities.electricity) plotFeatures.push('Electricity Connection');
    if (listing.amenities.park) plotFeatures.push('Park / Green Area');
    if (listing.isCornerPlot) plotFeatures.push('Corner Plot Advantage');
  }

  const nearbyFacilities: string[] = listing.nearbyFacilitiesList
    ? [...listing.nearbyFacilitiesList]
    : ['School', 'Hospital', 'Market / Mall'];

  const mediaImages: MediaImageItem[] =
    listing.mediaImages && listing.mediaImages.length > 0
      ? listing.mediaImages
      : (listing.images.length > 0 ? listing.images : [listing.imageUrl])
          .filter(Boolean)
          .map((url, idx) => ({
            id: `img-${listing.id}-${idx}`,
            url,
            name: `Plot Image ${idx + 1}.jpg`,
            isCover: idx === 0,
            progress: 100,
          }));

  const mediaVideos =
    listing.mediaVideos && listing.mediaVideos.length > 0
      ? listing.mediaVideos
      : listing.videoUrl
        ? [
            {
              id: `vid-${listing.id}-1`,
              source: parseVideoUrl(listing.videoUrl).source ?? ('upload' as const),
              url: listing.videoUrl,
              title: `${listing.title} Walkthrough`,
              embedUrl: parseVideoUrl(listing.videoUrl).embedUrl,
              progress: 100,
            },
          ]
        : [];

  const reraApplicable =
    listing.reraDetails?.applicable ?? (listing.legal.reraApplicable ? 'Yes' : 'No');
  const reraNumber = listing.reraDetails?.registrationNumber ?? listing.legal.reraNumber ?? '';
  const reraProjectStatus =
    listing.reraDetails?.projectRegistrationStatus ??
    (listing.legal.reraStatus === 'RERA Registered'
      ? 'Registered'
      : listing.legal.reraStatus === 'Registration Under Review'
        ? 'Application Submitted'
        : listing.legal.reraStatus === 'RERA Not Applicable'
          ? 'Not Applicable'
          : listing.legal.reraStatus === 'RERA Not Registered'
            ? 'Not Registered'
            : 'Not Verified');

  const reraVerificationState =
    listing.reraDetails?.verificationState ??
    (listing.legal.reraStatus === 'RERA Registered' && listing.legal.reraNumber
      ? 'Verified'
      : listing.legal.reraStatus === 'Registration Under Review'
        ? 'Pending Verification'
        : 'Not Verified');

  const legalDocuments = listing.reraDetails?.documents ?? [];

  const signature = getLegalSignature({
    reraApplicable,
    reraNumber,
    reraProjectStatus,
    approvingAuthority: listing.legal.approvingAuthority,
    legalDocuments,
  });

  const roadAccessNormalized =
    listing.roadAccess.toLowerCase().includes('main')
      ? 'Main Road'
      : listing.roadAccess.toLowerCase().includes('internal')
        ? 'Internal Road'
        : 'Other';

  const ownershipNormalized =
    listing.ownershipType === 'Freehold' || listing.ownershipType === 'Leasehold'
      ? listing.ownershipType
      : 'Other';

  return {
    id: listing.id,
    referenceNumber: listing.referenceNumber,
    createdAt: listing.createdAt,
    existingModerationStatus: listing.moderationStatus ?? 'Active',
    existingViewsCount: listing.viewsCount ?? 0,
    existingEnquiriesCount: listing.enquiriesCount ?? 0,
    latchAllowed: listing.latchAllowed ?? true,
    projectId: listing.projectId ?? listing.project?.slug,
    originalLegalSignature: signature,
    originalVerificationState: reraVerificationState,

    title: listing.title,
    listingType: listing.listingType === 'Resale' ? 'Resale Plot' : 'New Plot',
    plotCategory: listing.plotCategory,
    ownershipType: ownershipNormalized,
    description: listing.fullDescription || listing.shortDescription,
    plotArea: String(listing.plotArea || listing.areaSqYd),
    areaUnit: unit,
    frontageFt: String(listing.frontageFt || 30),
    depthFt: String(listing.depthFt || 60),
    facing: listing.facing,
    isCornerPlot: listing.isCornerPlot,
    roadWidthFt: String(listing.roadWidthFt || 40),
    roadAccess: roadAccessNormalized,
    availabilityStatus: listing.availabilityStatus,

    country: listing.country ?? 'India',
    state: listing.state || 'Rajasthan',
    city: listing.city || 'Jaipur',
    locality: listing.locality,
    projectColonyName: listing.projectColonyName ?? listing.project?.name ?? '',
    fullAddress: listing.fullAddress || listing.location,
    pincode: listing.pincode ?? '302017',
    nearbyLandmark: listing.nearbyLandmark,
    coordinates: listing.coordinates ?? { lat: 26.8295, lng: 75.8621 },
    locationConfirmed: Boolean(listing.locationConfirmed ?? listing.coordinates),

    totalPriceInr: String(listing.priceInr || ''),
    negotiable: listing.negotiable,
    bookingAmountInr: listing.bookingAmountInr ? String(listing.bookingAmountInr) : '',
    additionalChargesInr: listing.additionalChargesInr ? String(listing.additionalChargesInr) : '',
    stampDutyInfo: listing.stampDutyInfo ?? '',
    maintenanceCharges: listing.maintenanceCharges ?? '',

    reraApplicable,
    reraNumber,
    reraProjectStatus,
    reraVerificationState,
    approvingAuthority: listing.legal.approvingAuthority,
    legalDocuments,

    plotFeatures,
    nearbyFacilities,
    customAmenities: listing.customAmenities ?? [],

    mediaImages,
    mediaVideos,

    seoTitle: listing.seo?.seoTitle ?? `${listing.title} | ${listing.locality}, ${listing.city}`,
    metaDescription: listing.seo?.metaDescription ?? listing.shortDescription,
    slug: listing.seo?.slug ?? listing.slug,
    focusKeywords: listing.seo?.focusKeywords ?? [
      `${listing.plotCategory.toLowerCase()} plot in ${listing.locality.toLowerCase()}`,
    ],
    nearbyLocationKeywords: listing.seo?.nearbyLocationKeywords ?? [listing.locality, listing.city],
    highlights: listing.seo?.highlights ?? [],
    sellingPoints: listing.seo?.sellingPoints ?? [],
    marketingDescription: listing.seo?.marketingDescription ?? listing.shortDescription,
  };
}

export function wizardValuesToListing(
  values: PropertyListingFormValues,
  seller: WizardSellerContext,
  targetStatus: ListingModerationStatus,
): PropertyListing {
  const nowIso = new Date().toISOString().slice(0, 10);
  const id = values.id ?? `pm-lst-${Date.now()}`;
  const referenceNumber =
    values.referenceNumber ?? `PM-${String(Date.now()).slice(-6)}`;

  const areaNum = Math.max(1, Number(values.plotArea) || 100);
  const areaSqYd = Math.max(1, toSqYd(areaNum, values.areaUnit));
  const totalPrice = Math.max(0, Number(values.totalPriceInr) || 0);
  const pricePerSqYd = Math.round(totalPrice / areaSqYd);

  const matchedProject = values.projectId
    ? DEMO_PROJECTS.find((p) => p.slug === values.projectId)
    : undefined;

  // Determine honest verification status: NEVER auto-verify seller entries!
  const currentSignature = getLegalSignature(values);
  const legalFieldsModifiedOnVerified =
    Boolean(values.id) &&
    values.originalVerificationState === 'Verified' &&
    Boolean(values.originalLegalSignature) &&
    currentSignature !== values.originalLegalSignature;

  let nextVerificationState = values.reraVerificationState;
  if (legalFieldsModifiedOnVerified) {
    nextVerificationState = 'Pending Reverification';
  } else if (!values.id) {
    nextVerificationState =
      values.reraNumber.trim() || values.legalDocuments.length > 0
        ? 'Pending Verification'
        : 'Not Verified';
  }

  let mappedReraStatus: ReraStatus = 'RERA Information Not Available';
  if (values.reraApplicable === 'No' || values.reraProjectStatus === 'Not Applicable') {
    mappedReraStatus = 'RERA Not Applicable';
  } else if (nextVerificationState === 'Verified' && values.reraProjectStatus === 'Registered') {
    mappedReraStatus = 'RERA Registered';
  } else if (
    values.reraProjectStatus === 'Registered' ||
    values.reraProjectStatus === 'Application Submitted' ||
    values.reraNumber.trim().length > 0
  ) {
    mappedReraStatus = 'Registration Under Review';
  } else if (values.reraProjectStatus === 'Not Registered') {
    mappedReraStatus = 'RERA Not Registered';
  }

  const verifiedFlag =
    nextVerificationState === 'Verified' && targetStatus === 'Active';

  const legalBlock: PlotLegalDetails = {
    reraApplicable: values.reraApplicable === 'Yes',
    reraStatus: mappedReraStatus,
    reraNumber: values.reraNumber.trim() || null,
    approvingAuthority: values.approvingAuthority.trim() || 'Seller Provided / Local Authority',
    layoutApprovalStatus: verifiedFlag
      ? 'Verified'
      : legalFieldsModifiedOnVerified
        ? 'Pending Reverification'
        : values.legalDocuments.some((d) => d.docType === 'Approved Layout Plan')
          ? 'Pending'
          : 'Not Verified',
    conversionStatus: verifiedFlag ? 'Verified' : 'Pending',
    landUseApproval: `${values.plotCategory} Land Use (${values.ownershipType})`,
    pattaRegistryInfo: values.legalDocuments.some(
      (d) => d.docType === 'Ownership Document' || d.docType === 'Registry / Sale Deed',
    )
      ? 'Documents uploaded — awaiting platform verification'
      : 'Seller provided summary — documents pending verification',
    ownershipDocsStatus: verifiedFlag
      ? 'Verified'
      : legalFieldsModifiedOnVerified
        ? 'Pending Reverification'
        : values.legalDocuments.some((d) => d.docType === 'Ownership Document')
          ? 'Pending'
          : 'Not Verified',
    titleVerificationStatus: verifiedFlag
      ? 'Verified'
      : legalFieldsModifiedOnVerified
        ? 'Pending Reverification'
        : 'Not Verified',
    encumbranceInfo:
      'Seller declared details. Independent title & legal document verification applies before verified badges appear.',
    legalVerificationDate: nowIso,
  };

  const orderedImages = [...values.mediaImages].sort(
    (a, b) => Number(b.isCover) - Number(a.isCover),
  );
  const fallbackImgs = getFallbackCategoryGallery(values.plotCategory);
  const imageUrls =
    orderedImages.length > 0 ? orderedImages.map((m) => m.url) : [fallbackImgs[0]];

  const primaryVideo = values.mediaVideos[0];
  const computedSlug =
    slugifyText(values.slug || values.title) || `plot-${id}`;

  const bookingAmtNum = values.bookingAmountInr.trim()
    ? Number(values.bookingAmountInr)
    : undefined;
  const additionalChargesNum = values.additionalChargesInr.trim()
    ? Number(values.additionalChargesInr)
    : undefined;

  return {
    id,
    slug: computedSlug,
    referenceNumber,
    title: values.title.trim(),
    shortDescription:
      values.marketingDescription.trim() || values.description.trim().slice(0, 180),
    fullDescription: values.description.trim(),
    listingType: values.listingType === 'Resale Plot' ? 'Resale' : 'New Plot',
    listingKind: matchedProject || seller.sellerRole === 'Builder' ? 'township' : 'individual',
    createdAt: values.createdAt ?? nowIso,
    updatedAt: nowIso,
    postedAt: (values.createdAt ?? nowIso).slice(0, 10),

    country: values.country.trim() || 'India',
    state: values.state.trim() || 'Rajasthan',
    city: values.city.trim() || 'Jaipur',
    locality: values.locality.trim(),
    projectColonyName: values.projectColonyName.trim() || undefined,
    pincode: values.pincode.trim(),
    nearbyLandmark: values.nearbyLandmark.trim() || values.locality.trim(),
    fullAddress: values.fullAddress.trim(),
    location: `${values.locality.trim()}, ${values.city.trim()}`,
    coordinates: values.coordinates,
    mapAvailable: values.locationConfirmed,
    locationConfirmed: values.locationConfirmed,

    plotCategory: values.plotCategory,
    plotArea: areaNum,
    areaSqYd,
    areaUnit: mapWizardUnitToCoreUnit(values.areaUnit),
    wizardAreaUnit: values.areaUnit,
    areaDisplay: `${areaNum} ${values.areaUnit}`,
    dimensions: `${values.frontageFt} × ${values.depthFt} ft`,
    frontageFt: Number(values.frontageFt) || 30,
    depthFt: Number(values.depthFt) || 60,
    facing: values.facing,
    isCornerPlot: values.isCornerPlot,
    roadWidthFt: Number(values.roadWidthFt) || 40,
    roadAccess: `${values.roadWidthFt || 40} ft ${values.roadAccess}`,
    boundaryWall: values.plotFeatures.includes('Boundary Wall'),
    landUse: `${values.plotCategory} Land Use`,
    ownershipType:
      values.ownershipType === 'Freehold' || listingOwnershipCheck(values.ownershipType)
        ? (values.ownershipType as PropertyListing['ownershipType'])
        : 'Cooperative',
    availabilityStatus: values.availabilityStatus,

    priceInr: totalPrice,
    priceDisplay: formatShortIndianPrice(totalPrice),
    pricePerSqYd,
    pricePerSqYdDisplay: `${formatIndianCurrency(pricePerSqYd)} / sq. yd.`,
    negotiable: values.negotiable,
    bookingAmountDisplay: bookingAmtNum
      ? formatShortIndianPrice(bookingAmtNum)
      : '10% Token Amount',
    bookingAmountInr: bookingAmtNum,
    additionalChargesInr: additionalChargesNum,
    stampDutyInfo: values.stampDutyInfo.trim() || undefined,
    maintenanceCharges: values.maintenanceCharges.trim() || undefined,
    additionalChargesNote: values.additionalChargesInr.trim()
      ? `Approx. ${formatShortIndianPrice(Number(values.additionalChargesInr))} additional charges. ${values.stampDutyInfo}`
      : values.stampDutyInfo || 'Stamp duty & registration charges extra as applicable.',

    legal: legalBlock,
    reraDetails: {
      applicable: values.reraApplicable,
      registrationNumber: values.reraNumber.trim(),
      projectRegistrationStatus: values.reraProjectStatus,
      verificationState: nextVerificationState,
      lastVerifiedLegalSignature:
        nextVerificationState === 'Verified' ? currentSignature : undefined,
      documents: values.legalDocuments,
    },

    seller: {
      name: seller.sellerName,
      type: seller.sellerRole,
      companyName: seller.companyName,
      verificationStatus: verifiedFlag ? 'Verified' : 'Pending',
      experienceYears: seller.sellerRole === 'Owner' ? 0 : 8,
      contactAvailable: true,
    },
    sellerType: seller.sellerRole,
    ownerId: seller.userId,
    projectId: matchedProject?.slug ?? values.projectId,

    amenities: {
      internalRoads: values.plotFeatures.includes('Internal Blacktop / Concrete Road'),
      streetLights: values.plotFeatures.includes('Street Lights'),
      waterSupply: values.plotFeatures.includes('Water Supply'),
      electricity: values.plotFeatures.includes('Electricity Connection'),
      drainage: values.plotFeatures.includes('Drainage System'),
      park: values.plotFeatures.includes('Park / Green Area'),
      gatedCommunity: values.plotFeatures.includes('Gated Community'),
      security: values.plotFeatures.includes('24x7 Security'),
      nearbySchools: values.nearbyFacilities.includes('School') ? 'Within 2 km' : 'Available nearby',
      nearbyHospitals: values.nearbyFacilities.includes('Hospital')
        ? 'Within 3 km'
        : 'Available nearby',
      nearbyMarkets: values.nearbyFacilities.includes('Market / Mall')
        ? 'Within 1.5 km'
        : 'Available nearby',
      publicTransport:
        values.nearbyFacilities.includes('Metro Station') ||
        values.nearbyFacilities.includes('Bus Stand')
          ? 'Within 1 km'
          : 'Main road connectivity',
    },
    plotFeaturesList: values.plotFeatures,
    nearbyFacilitiesList: values.nearbyFacilities,
    customAmenities: values.customAmenities,

    imageUrl: imageUrls[0],
    images: imageUrls,
    mediaImages: orderedImages,
    mediaVideos: values.mediaVideos,
    hasVideo: values.mediaVideos.length > 0,
    videoUrl: primaryVideo?.url,

    isVerified: verifiedFlag,
    isFeatured: targetStatus === 'Active' && values.highlights.length > 0,
    moderationStatus: targetStatus,
    viewsCount: values.existingViewsCount ?? 0,
    enquiriesCount: values.existingEnquiriesCount ?? 0,
    latchAllowed: values.latchAllowed,

    project: matchedProject
      ? {
          slug: matchedProject.slug,
          name: matchedProject.name,
          developerName: matchedProject.developerName,
          totalPlots: matchedProject.totalPlots,
          availablePlots: matchedProject.availablePlots,
          soldPlots: matchedProject.soldPlots,
          description: matchedProject.description,
          amenities: matchedProject.amenities,
          approvalInfo: `${matchedProject.legal.approvingAuthority} · ${matchedProject.legal.reraStatus}`,
        }
      : values.projectColonyName.trim() && seller.sellerRole === 'Builder'
        ? {
            slug: slugifyText(values.projectColonyName),
            name: values.projectColonyName.trim(),
            developerName: seller.companyName ?? seller.sellerName,
            totalPlots: 60,
            availablePlots: 24,
            soldPlots: 36,
            description: values.description.trim().slice(0, 180),
            amenities: values.plotFeatures.slice(0, 6),
            approvalInfo: `${values.approvingAuthority} · ${mappedReraStatus}`,
          }
        : undefined,

    seo: {
      seoTitle: values.seoTitle.trim() || values.title.trim(),
      metaDescription:
        values.metaDescription.trim() || values.description.trim().slice(0, 155),
      slug: computedSlug,
      focusKeywords: values.focusKeywords,
      nearbyLocationKeywords: values.nearbyLocationKeywords,
      highlights: values.highlights,
      sellingPoints: values.sellingPoints,
      marketingDescription:
        values.marketingDescription.trim() || values.description.trim().slice(0, 220),
    },
  };
}

function listingOwnershipCheck(val: string): boolean {
  return val === 'Freehold' || val === 'Leasehold';
}
