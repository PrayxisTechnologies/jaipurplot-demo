import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Heart,
  LandPlot,
  MapPin,
  Maximize2,
  Phone,
  Ruler,
  Share2,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PropertyCard } from '@/components/property/PropertyCard';
import { ContactProtectedModal } from '@/components/search/ContactProtectedModal';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { DemoDataNotice, LegalStatusBadge } from '@/components/ui/LegalStatusBadge';
import { getPropertyBySlug, getRelatedProperties } from '@/services/propertyService';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/utils/cn';

export function PlotDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const shortlistedIds = useAppStore((s) => s.shortlistedIds);
  const toggleShortlist = useAppStore((s) => s.toggleShortlist);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['plot-detail', slug],
    queryFn: ({ signal }) => getPropertyBySlug(slug, signal),
    enabled: Boolean(slug),
    retry: 1,
  });

  const item = data?.item ?? null;
  const relatedPlots = item ? getRelatedProperties(item, 3) : [];
  const isShortlisted = item ? shortlistedIds.includes(item.id) : false;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-12">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7771]">
          <Link
            to="/plots/search"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08745B] hover:text-[#123C32]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Plot Search</span>
          </Link>

          {item && (
            <span className="font-medium">
              Ref: {item.referenceNumber} · Updated {item.postedAt}
            </span>
          )}
        </div>

        <div className="mb-5 space-y-2.5">
          <DemoDataNotice />
          {item && item.moderationStatus && item.moderationStatus !== 'Active' && (
            <div
              role="note"
              className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900"
            >
              Listing Status: {item.moderationStatus} — Visible via preview link; public search displays only Active listings after approval.
            </div>
          )}
        </div>

        {isLoading && (
          <div className="rounded-lg border border-[#E5EAE7] bg-white p-8">
            <div className="h-72 animate-pulse rounded bg-[#F5F7F6]" />
            <div className="mt-4 h-6 w-1/2 animate-pulse rounded bg-[#E5EAE7]" />
          </div>
        )}

        {!isLoading && isError && (
          <div className="rounded-lg border border-rose-200 bg-white p-8 text-center">
            <h1 className="text-lg font-bold text-[#18231F]">Unable to load plot details</h1>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 cursor-pointer rounded-md bg-[#08745B] px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && !item && (
          <div className="rounded-lg border border-[#E5EAE7] bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#E5EAE7] bg-[#F5F7F6] text-[#08745B]">
              <LandPlot className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-[#18231F]">Plot listing not available</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#6B7771]">
              No plot record matched &quot;{slug}&quot;. Browse all Jaipur demo listings instead.
            </p>
            <Link
              to="/plots/search"
              className="mt-6 inline-flex rounded-md bg-[#08745B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123C32]"
            >
              Browse Plot Search
            </Link>
          </div>
        )}

        {!isLoading && !isError && item && (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Column: Gallery, Overview, Specs, Amenities, Legal, Map */}
              <div className="space-y-6 lg:col-span-8">
                {/* 1. Image Gallery */}
                <section className="overflow-hidden rounded-lg border border-[#E5EAE7] bg-white">
                  <div className="relative aspect-[16/9] w-full bg-[#F5F7F6]">
                    <ImageWithFallback
                      src={item.images[activeImageIdx] ?? item.imageUrl}
                      alt={`${item.title} — image ${activeImageIdx + 1}`}
                      loading="eager"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="rounded bg-[#18231F]/85 px-2.5 py-1 text-xs font-semibold text-white">
                        {item.plotCategory}
                      </span>
                      <span className="rounded bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#18231F]">
                        {item.listingType}
                      </span>
                      {item.isCornerPlot && (
                        <span className="rounded bg-[#08745B] px-2.5 py-1 text-xs font-semibold text-white">
                          Corner Plot
                        </span>
                      )}
                    </div>

                    {item.images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImageIdx((i) => (i === 0 ? item.images.length - 1 : i - 1))
                          }
                          aria-label="Previous property image"
                          className="absolute top-1/2 left-3 -translate-y-1/2 cursor-pointer rounded-full bg-white/90 p-2 text-[#18231F] shadow-sm hover:bg-white"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveImageIdx((i) => (i === item.images.length - 1 ? 0 : i + 1))
                          }
                          aria-label="Next property image"
                          className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer rounded-full bg-white/90 p-2 text-[#18231F] shadow-sm hover:bg-white"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {item.images.length > 1 && (
                    <div className="flex gap-2.5 overflow-x-auto border-t border-[#E5EAE7] p-3">
                      {item.images.map((imgUrl, idx) => (
                        <button
                          key={`${imgUrl}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIdx(idx)}
                          className={cn(
                            'h-16 w-24 shrink-0 cursor-pointer overflow-hidden rounded border-2 transition-all',
                            activeImageIdx === idx
                              ? 'border-[#08745B]'
                              : 'border-transparent opacity-75 hover:opacity-100',
                          )}
                        >
                          <ImageWithFallback
                            src={imgUrl}
                            alt={`Thumbnail ${idx + 1}`}
                            loading="lazy"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                {/* 2, 3, 4. Title, Price & Key Specifications */}
                <section className="rounded-lg border border-[#E5EAE7] bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h1 className="text-xl font-bold text-[#18231F] sm:text-2xl">
                        {item.title}
                      </h1>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#6B7771]">
                        <MapPin className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
                        <span>{item.fullAddress}</span>
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-2xl font-bold text-[#18231F]">{item.priceDisplay}</p>
                      <p className="text-xs font-medium text-[#6B7771]">
                        {item.pricePerSqYdDisplay}
                        {item.negotiable ? ' · Negotiable' : ''}
                      </p>
                    </div>
                  </div>

                  <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-[#E5EAE7] py-4 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="flex items-center gap-1 text-xs text-[#6B7771]">
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Plot Area</span>
                      </dt>
                      <dd className="mt-1 font-semibold text-[#18231F]">{item.areaDisplay}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 text-xs text-[#6B7771]">
                        <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Dimensions</span>
                      </dt>
                      <dd className="mt-1 font-semibold text-[#18231F]">{item.dimensions}</dd>
                    </div>
                    <div>
                      <dt className="flex items-center gap-1 text-xs text-[#6B7771]">
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Facing</span>
                      </dt>
                      <dd className="mt-1 font-semibold text-[#18231F]">{item.facing}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Road Width</dt>
                      <dd className="mt-1 font-semibold text-[#18231F]">{item.roadWidthFt} ft.</dd>
                    </div>
                  </dl>

                  {/* 5. Full Description */}
                  <div className="mt-5">
                    <h2 className="text-sm font-bold tracking-wider text-[#18231F] uppercase">
                      Property Description
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#6B7771]">
                      {item.fullDescription}
                    </p>
                  </div>
                </section>

                {/* 6. Dimensions, Road & Ownership Details */}
                <section className="rounded-lg border border-[#E5EAE7] bg-white p-5 sm:p-6">
                  <h2 className="text-sm font-bold tracking-wider text-[#18231F] uppercase">
                    Plot Dimensions &amp; Specifications
                  </h2>

                  <dl className="mt-4 grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-[#6B7771]">Frontage</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">{item.frontageFt} ft.</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Depth</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">{item.depthFt} ft.</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Corner Plot</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">
                        {item.isCornerPlot ? 'Yes (2-Side Open)' : 'No'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Road Access</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">{item.roadAccess}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Boundary Wall</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">
                        {item.boundaryWall ? 'Constructed / Demarcated' : 'Boundary Pillars'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Ownership &amp; Land Use</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">
                        {item.ownershipType} · {item.plotCategory}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Booking Amount (Demo)</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">
                        {item.bookingAmountDisplay}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Availability (Demo)</dt>
                      <dd className="mt-0.5 font-semibold text-[#08745B]">
                        {item.availabilityStatus}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#6B7771]">Additional Charges</dt>
                      <dd className="mt-0.5 text-xs text-[#6B7771]">
                        {item.additionalChargesNote}
                      </dd>
                    </div>
                  </dl>
                </section>

                {/* 8. Amenities & Neighbourhood */}
                <section className="rounded-lg border border-[#E5EAE7] bg-white p-5 sm:p-6">
                  <h2 className="text-sm font-bold tracking-wider text-[#18231F] uppercase">
                    Infrastructure &amp; Nearby Connectivity
                  </h2>

                  <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                    {[
                      ['Internal Roads', item.amenities.internalRoads],
                      ['Street Lights', item.amenities.streetLights],
                      ['Water Supply', item.amenities.waterSupply],
                      ['Electricity', item.amenities.electricity],
                      ['Drainage', item.amenities.drainage],
                      ['Park', item.amenities.park],
                      ['Gated Community', item.amenities.gatedCommunity],
                      ['24x7 Security', item.amenities.security],
                    ].map(([label, available]) => (
                      <div
                        key={String(label)}
                        className={cn(
                          'flex items-center gap-2 rounded-md border px-3 py-2 font-medium',
                          available
                            ? 'border-emerald-200 bg-[#EBF5F2] text-[#123C32]'
                            : 'border-[#E5EAE7] bg-[#F5F7F6] text-[#6B7771]',
                        )}
                      >
                        <Check
                          className={cn('h-3.5 w-3.5 shrink-0', !available && 'opacity-30')}
                          aria-hidden="true"
                        />
                        <span>{String(label)}</span>
                      </div>
                    ))}
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[#E5EAE7] pt-4 text-xs sm:grid-cols-4">
                    <div>
                      <dt className="text-[#6B7771]">Schools</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">
                        {item.amenities.nearbySchools}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6B7771]">Hospitals</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">
                        {item.amenities.nearbyHospitals}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6B7771]">Markets</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">
                        {item.amenities.nearbyMarkets}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#6B7771]">Public Transit</dt>
                      <dd className="mt-0.5 font-semibold text-[#18231F]">
                        {item.amenities.publicTransport}
                      </dd>
                    </div>
                  </dl>

                  {((item.customAmenities && item.customAmenities.length > 0) ||
                    (item.seo?.sellingPoints && item.seo.sellingPoints.length > 0)) && (
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#E5EAE7] pt-4">
                      {item.seo?.sellingPoints.map((point) => (
                        <span
                          key={point}
                          className="rounded border border-[#08745B]/30 bg-[#EBF5F2] px-2.5 py-1 text-[11px] font-semibold text-[#08745B]"
                        >
                          {point}
                        </span>
                      ))}
                      {item.customAmenities?.map((custom) => (
                        <span
                          key={custom}
                          className="rounded border border-[#E5EAE7] bg-[#F5F7F6] px-2.5 py-1 text-[11px] font-semibold text-[#18231F]"
                        >
                          {custom}
                        </span>
                      ))}
                    </div>
                  )}
                </section>

                {/* Property Videos / Social Embeds */}
                {item.mediaVideos && item.mediaVideos.length > 0 && (
                  <section className="rounded-lg border border-[#E5EAE7] bg-white p-5 sm:p-6">
                    <h2 className="text-sm font-bold tracking-wider text-[#18231F] uppercase">
                      Property Video Tour
                    </h2>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {item.mediaVideos.map((vid) => (
                        <div
                          key={vid.id}
                          className="overflow-hidden rounded-md border border-[#E5EAE7] bg-black"
                        >
                          <div className="aspect-video w-full">
                            {vid.source === 'upload' ? (
                              <video src={vid.url} controls className="h-full w-full object-contain" />
                            ) : vid.embedUrl ? (
                              <iframe
                                src={vid.embedUrl}
                                title={vid.title}
                                className="h-full w-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            ) : null}
                          </div>
                          <p className="bg-[#F5F7F6] px-3 py-2 text-xs font-semibold text-[#18231F]">
                            {vid.title}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 9 & 10. Legal, Approval & RERA Section */}
                <section className="rounded-lg border border-[#E5EAE7] bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-bold tracking-wider text-[#18231F] uppercase">
                      Legal, Approval &amp; RERA Information (Demo)
                    </h2>
                    <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                      <span>
                        {item.reraDetails?.verificationState === 'Pending Reverification'
                          ? 'Pending Reverification'
                          : item.isVerified
                            ? 'Platform Verified Record'
                            : 'Seller Provided — Not Verified'}
                      </span>
                    </span>
                  </div>

                  <div className="mt-3">
                    <DemoDataNotice compact />
                  </div>

                  <dl className="mt-4 divide-y divide-[#E5EAE7] text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">RERA Status</dt>
                      <dd>
                        <LegalStatusBadge status={item.legal.reraStatus} />
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">
                        RERA Registration Number
                      </dt>
                      <dd className="text-xs font-semibold text-[#18231F]">
                        {item.legal.reraNumber
                          ? item.reraDetails &&
                            item.reraDetails.verificationState !== 'Verified'
                            ? `${item.legal.reraNumber} (Seller Provided — Not Verified)`
                            : item.legal.reraNumber
                          : 'Not Applicable / Not Provided'}
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">Approving Authority</dt>
                      <dd className="text-xs font-semibold text-[#18231F]">
                        {item.legal.approvingAuthority}
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">Layout Approval</dt>
                      <dd>
                        <LegalStatusBadge status={item.legal.layoutApprovalStatus} />
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">Conversion Status</dt>
                      <dd>
                        <LegalStatusBadge status={item.legal.conversionStatus} />
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">Patta / Registry</dt>
                      <dd className="text-xs font-semibold text-[#18231F]">
                        {item.legal.pattaRegistryInfo}
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">Ownership Documents</dt>
                      <dd>
                        <LegalStatusBadge status={item.legal.ownershipDocsStatus} />
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">Title Verification</dt>
                      <dd>
                        <LegalStatusBadge status={item.legal.titleVerificationStatus} />
                      </dd>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <dt className="text-xs font-medium text-[#6B7771]">Encumbrance Note</dt>
                      <dd className="text-xs text-[#6B7771]">{item.legal.encumbranceInfo}</dd>
                    </div>
                  </dl>
                </section>

                {/* 7. Location Map */}
                <section className="rounded-lg border border-[#E5EAE7] bg-white p-5 sm:p-6">
                  <h2 className="text-sm font-bold tracking-wider text-[#18231F] uppercase">
                    Location &amp; Coordinates
                  </h2>
                  <p className="mt-1 text-xs text-[#6B7771]">{item.fullAddress}</p>

                  <div className="relative mt-4 flex h-52 flex-col items-center justify-center overflow-hidden rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4 text-center">
                    <div
                      className="absolute inset-0 opacity-60"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, #E5EAE7 1px, transparent 1px), linear-gradient(to bottom, #E5EAE7 1px, transparent 1px)',
                        backgroundSize: '28px 28px',
                      }}
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex flex-col items-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#08745B] text-white shadow-md">
                        <MapPin className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="mt-2 text-sm font-bold text-[#18231F]">{item.location}</p>
                      {item.coordinates && (
                        <p className="mt-0.5 text-xs font-medium text-[#6B7771]">
                          Coordinates: {item.coordinates.lat.toFixed(4)}° N,{' '}
                          {item.coordinates.lng.toFixed(4)}° E (Illustrative)
                        </p>
                      )}
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column: Contact Seller, Request Visit, Shortlist/Share, Project Link */}
              <aside className="space-y-5 lg:col-span-4">
                <div className="sticky top-[72px] space-y-5">
                  {/* 11, 13, 14, 15. Seller Info & Contact Panel */}
                  <div className="rounded-lg border border-[#E5EAE7] bg-white p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#6B7771] uppercase">
                          Asking Price
                        </p>
                        <p className="mt-0.5 text-2xl font-bold text-[#18231F]">
                          {item.priceDisplay}
                        </p>
                        <p className="text-xs text-[#6B7771]">{item.pricePerSqYdDisplay}</p>
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleShortlist(item.id)}
                          aria-label={isShortlisted ? 'Remove from shortlist' : 'Shortlist plot'}
                          aria-pressed={isShortlisted}
                          className={cn(
                            'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border transition-colors',
                            isShortlisted
                              ? 'border-rose-200 bg-rose-50 text-rose-600'
                              : 'border-[#E5EAE7] text-[#6B7771] hover:border-[#08745B]',
                          )}
                        >
                          <Heart className={cn('h-4 w-4', isShortlisted && 'fill-rose-500')} />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleShare()}
                          aria-label="Share property link"
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7] text-[#6B7771] hover:border-[#08745B]"
                        >
                          {copiedLink ? (
                            <Check className="h-4 w-4 text-[#08745B]" />
                          ) : (
                            <Share2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {copiedLink && (
                      <p className="mt-2 text-xs font-medium text-[#08745B]">
                        Link copied to clipboard.
                      </p>
                    )}

                    <div className="mt-5 border-t border-[#E5EAE7] pt-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EBF5F2] text-[#08745B]">
                          <UserCheck className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-[#18231F]">{item.seller.name}</p>
                          <p className="text-xs text-[#6B7771]">
                            {item.seller.type}
                            {item.seller.companyName ? ` · ${item.seller.companyName}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <LegalStatusBadge
                          prefix="Seller"
                          status={item.seller.verificationStatus}
                        />
                        {item.seller.experienceYears > 0 && (
                          <span className="text-xs text-[#6B7771]">
                            {item.seller.experienceYears} yrs experience
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-5 space-y-2.5">
                      <button
                        type="button"
                        onClick={() => setShowContactModal(true)}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#08745B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123C32]"
                      >
                        <Phone className="h-4 w-4" aria-hidden="true" />
                        <span>Contact Seller (Demo)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowContactModal(true)}
                        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-[#08745B] bg-white px-4 py-2.5 text-sm font-semibold text-[#08745B] transition-colors hover:bg-[#EBF5F2]"
                      >
                        <Calendar className="h-4 w-4" aria-hidden="true" />
                        <span>Request Site Visit</span>
                      </button>
                    </div>
                  </div>

                  {item.project && (
                    <div className="rounded-lg border border-[#E5EAE7] bg-white p-5">
                      <p className="text-xs font-semibold tracking-wider text-[#08745B] uppercase">
                        Part of Plotted Township
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#18231F]">
                        {item.project.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#6B7771]">
                        {item.project.developerName} · {item.project.availablePlots} of{' '}
                        {item.project.totalPlots} demo plots available
                      </p>
                      <Link
                        to={`/projects/${item.project.slug}`}
                        className="mt-4 inline-flex w-full items-center justify-center rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-4 py-2 text-xs font-semibold text-[#18231F] hover:border-[#08745B] hover:text-[#08745B]"
                      >
                        View Township Project &amp; Layout
                      </Link>
                    </div>
                  )}
                </div>
              </aside>
            </div>

            {/* 12. Similar Properties */}
            {relatedPlots.length > 0 && (
              <section className="mt-12 border-t border-[#E5EAE7] pt-10">
                <h2 className="text-xl font-bold text-[#18231F]">Similar Plots Nearby</h2>
                <p className="mt-1 text-sm text-[#6B7771]">
                  Other illustrative plots in {item.locality} or matching {item.plotCategory}{' '}
                  category
                </p>
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {relatedPlots.map((rel) => (
                    <PropertyCard
                      key={rel.id}
                      listing={rel}
                      isFavourite={shortlistedIds.includes(rel.id)}
                      onToggleFavourite={toggleShortlist}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      {/* Mobile bottom contact CTA */}
      {item && (
        <div className="fixed right-0 bottom-0 left-0 z-30 flex items-center justify-between gap-3 border-t border-[#E5EAE7] bg-white px-4 py-2.5 shadow-lg lg:hidden">
          <div>
            <p className="text-base font-bold text-[#18231F]">{item.priceDisplay}</p>
            <p className="text-[11px] text-[#6B7771]">{item.areaDisplay}</p>
          </div>
          <button
            type="button"
            onClick={() => setShowContactModal(true)}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-4 text-xs font-semibold text-white"
          >
            <Phone className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Contact {item.sellerType}</span>
          </button>
        </div>
      )}

      <ContactProtectedModal
        listing={showContactModal ? item : null}
        onClose={() => setShowContactModal(false)}
      />
    </MainLayout>
  );
}
