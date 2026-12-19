import {
  CheckCircle2,
  Compass,
  FileText,
  IndianRupee,
  LandPlot,
  MapPin,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import type { PropertyListingFormValues, WizardSellerContext } from '@/features/listing-wizard/listingFormTypes';
import {
  calculatePricePerUnit,
  formatIndianCurrency,
  formatShortIndianPrice,
} from '@/features/listing-wizard/listingValidation';

interface PropertyPreviewProps {
  values: PropertyListingFormValues;
  sellerContext: WizardSellerContext;
  onJumpToStep: (step: number) => void;
}

export function PropertyPreview({
  values,
  sellerContext,
  onJumpToStep,
}: PropertyPreviewProps) {
  const totalPrice = Number(values.totalPriceInr) || 0;
  const areaNum = Number(values.plotArea) || 0;
  const rate = calculatePricePerUnit(totalPrice, areaNum);
  const coverImage =
    values.mediaImages.find((m) => m.isCover)?.url ?? values.mediaImages[0]?.url;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#08745B]/25 bg-[#EBF5F2] px-4 py-3 text-xs text-[#123C32]">
        <p className="font-semibold">
          Public Marketplace Preview — verify every detail before saving as Draft or submitting for
          verification review.
        </p>
        <span className="rounded bg-white px-2.5 py-1 font-bold text-[#08745B]">
          Seller Role: {sellerContext.sellerRole}
        </span>
      </div>

      {/* Main Card Preview */}
      <div className="overflow-hidden rounded-lg border border-[#E5EAE7] bg-white">
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="relative aspect-[16/10] bg-[#F5F7F6] md:col-span-5 md:aspect-auto">
            {coverImage ? (
              <ImageWithFallback src={coverImage} alt={values.title || 'Plot Cover'} />
            ) : (
              <div className="flex h-full min-h-48 items-center justify-center text-xs text-[#6B7771]">
                No photos added yet
              </div>
            )}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <span className="rounded bg-[#18231F]/85 px-2 py-0.5 text-[11px] font-semibold text-white">
                {values.plotCategory}
              </span>
              <span className="rounded bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#18231F]">
                {values.listingType}
              </span>
              {values.isCornerPlot && (
                <span className="rounded bg-[#08745B] px-2 py-0.5 text-[11px] font-semibold text-white">
                  Corner Plot
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4 p-5 md:col-span-7">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-[#18231F]">
                  {values.title || 'Untitled Plot Listing'}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs text-[#6B7771]">
                  <MapPin className="h-3.5 w-3.5 text-[#08745B]" aria-hidden="true" />
                  <span>
                    {[values.projectColonyName, values.locality, values.city, values.state]
                      .filter(Boolean)
                      .join(', ')}{' '}
                    {values.pincode && `- ${values.pincode}`}
                  </span>
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xl font-extrabold text-[#123C32]">
                  {totalPrice > 0 ? formatShortIndianPrice(totalPrice) : 'Price Not Set'}
                </p>
                <p className="text-xs text-[#6B7771]">
                  {rate > 0
                    ? `${formatIndianCurrency(rate)} / ${values.areaUnit}`
                    : 'Rate auto-calculates'}{' '}
                  · {values.negotiable ? 'Negotiable' : 'Fixed Price'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-3 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[#6B7771]">Plot Area</p>
                <p className="mt-0.5 font-bold text-[#18231F]">
                  {values.plotArea || '-'} {values.areaUnit}
                </p>
              </div>
              <div>
                <p className="text-[#6B7771]">Dimensions</p>
                <p className="mt-0.5 font-bold text-[#18231F]">
                  {values.frontageFt || '-'} × {values.depthFt || '-'} ft
                </p>
              </div>
              <div>
                <p className="text-[#6B7771]">Facing</p>
                <p className="mt-0.5 flex items-center gap-1 font-bold text-[#18231F]">
                  <Compass className="h-3.5 w-3.5 text-[#08745B]" />
                  {values.facing}
                </p>
              </div>
              <div>
                <p className="text-[#6B7771]">Road &amp; Ownership</p>
                <p className="mt-0.5 font-bold text-[#18231F]">
                  {values.roadWidthFt || '-'} ft · {values.ownershipType}
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[#6B7771]">
              {values.description || 'No description entered yet.'}
            </p>
          </div>
        </div>
      </div>

      {/* Section Summary Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-[#E5EAE7] bg-white p-4 text-xs">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 font-bold text-[#18231F]">
              <IndianRupee className="h-4 w-4 text-[#08745B]" />
              Pricing &amp; Financial Terms
            </h4>
            <button
              type="button"
              onClick={() => onJumpToStep(3)}
              className="cursor-pointer font-semibold text-[#08745B] hover:underline"
            >
              Edit Step 3
            </button>
          </div>
          <ul className="space-y-1 text-[#6B7771]">
            <li>
              Booking Amount:{' '}
              <strong className="text-[#18231F]">
                {values.bookingAmountInr
                  ? formatShortIndianPrice(Number(values.bookingAmountInr))
                  : 'Standard / Not specified'}
              </strong>
            </li>
            <li>
              Additional Charges:{' '}
              <strong className="text-[#18231F]">
                {values.additionalChargesInr
                  ? formatShortIndianPrice(Number(values.additionalChargesInr))
                  : 'None declared'}
              </strong>
            </li>
            <li>Stamp Duty Info: {values.stampDutyInfo || 'As per government norms'}</li>
          </ul>
        </div>

        <div className="rounded-lg border border-[#E5EAE7] bg-white p-4 text-xs">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 font-bold text-[#18231F]">
              <ShieldAlert className="h-4 w-4 text-amber-700" />
              RERA &amp; Legal Disclosure
            </h4>
            <button
              type="button"
              onClick={() => onJumpToStep(4)}
              className="cursor-pointer font-semibold text-[#08745B] hover:underline"
            >
              Edit Step 4
            </button>
          </div>
          <ul className="space-y-1 text-[#6B7771]">
            <li>
              RERA Applicable: <strong className="text-[#18231F]">{values.reraApplicable}</strong>
            </li>
            <li>
              RERA Number:{' '}
              <strong className="text-[#18231F]">
                {values.reraNumber.trim()
                  ? `${values.reraNumber.trim()} (${
                      values.reraVerificationState === 'Verified'
                        ? 'Verified'
                        : 'Seller Provided — Not Verified'
                    })`
                  : 'Not Provided'}
              </strong>
            </li>
            <li>
              Uploaded Legal Docs:{' '}
              <strong className="text-[#18231F]">{values.legalDocuments.length}</strong>
            </li>
          </ul>
        </div>

        <div className="rounded-lg border border-[#E5EAE7] bg-white p-4 text-xs">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 font-bold text-[#18231F]">
              <LandPlot className="h-4 w-4 text-[#08745B]" />
              Location Coordinates &amp; Amenities
            </h4>
            <button
              type="button"
              onClick={() => onJumpToStep(2)}
              className="cursor-pointer font-semibold text-[#08745B] hover:underline"
            >
              Edit Map / Step 2
            </button>
          </div>
          <p className="text-[#6B7771]">
            Pin: {values.coordinates.lat.toFixed(5)}, {values.coordinates.lng.toFixed(5)} ·{' '}
            {values.locationConfirmed ? (
              <span className="font-semibold text-[#08745B]">Confirmed ✓</span>
            ) : (
              <span className="font-semibold text-amber-700">Needs Map Confirmation</span>
            )}
          </p>
          <p className="mt-1.5 text-[#6B7771]">
            {values.plotFeatures.length} features · {values.nearbyFacilities.length} nearby
            facilities · {values.customAmenities.length} custom tags
          </p>
        </div>

        <div className="rounded-lg border border-[#E5EAE7] bg-white p-4 text-xs">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 font-bold text-[#18231F]">
              <Sparkles className="h-4 w-4 text-[#08745B]" />
              Media &amp; SEO Summary
            </h4>
            <button
              type="button"
              onClick={() => onJumpToStep(7)}
              className="cursor-pointer font-semibold text-[#08745B] hover:underline"
            >
              Edit SEO / Step 7
            </button>
          </div>
          <p className="text-[#6B7771]">
            Photos: <strong className="text-[#18231F]">{values.mediaImages.length}</strong> ·
            Videos / Reels: <strong className="text-[#18231F]">{values.mediaVideos.length}</strong>
          </p>
          <p className="mt-1 truncate text-[#08745B]">
            <FileText className="mr-1 inline h-3.5 w-3.5" />
            /plots/{values.slug || 'auto-generated-slug'}
          </p>
          {values.sellingPoints.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {values.sellingPoints.slice(0, 4).map((sp) => (
                <span
                  key={sp}
                  className="inline-flex items-center gap-1 rounded bg-[#EBF5F2] px-2 py-0.5 text-[10px] font-semibold text-[#08745B]"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {sp}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
