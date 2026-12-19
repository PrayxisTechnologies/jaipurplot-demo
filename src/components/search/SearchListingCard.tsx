import { useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  Heart,
  MapPin,
  Phone,
  Video,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { LegalStatusBadge } from '@/components/ui/LegalStatusBadge';
import type { PropertyListing } from '@/types/property';
import { cn } from '@/utils/cn';

interface SearchListingCardProps {
  listing: PropertyListing;
  layout?: 'list' | 'grid';
  isShortlisted?: boolean;
  isCompared?: boolean;
  isHighlighted?: boolean;
  onToggleShortlist?: (id: string) => void;
  onToggleCompare?: (id: string) => void;
  onContactSeller?: (listing: PropertyListing) => void;
  onSelectCard?: (listing: PropertyListing) => void;
}

export function SearchListingCard({
  listing,
  layout = 'list',
  isShortlisted = false,
  isCompared = false,
  isHighlighted = false,
  onToggleShortlist,
  onToggleCompare,
  onContactSeller,
  onSelectCard,
}: SearchListingCardProps) {
  const gallery =
    listing.images && listing.images.length > 0
      ? listing.images
      : listing.imageUrl
        ? [listing.imageUrl]
        : [];
  const [imageIndex, setImageIndex] = useState(0);

  const currentImage = gallery[imageIndex];
  const detailPath = `/plots/${listing.slug ?? listing.id}`;
  const isHorizontal = layout === 'list';

  return (
    <article
      onClick={() => onSelectCard?.(listing)}
      className={cn(
        'overflow-hidden rounded-lg border bg-white transition-colors',
        isHighlighted
          ? 'border-[#08745B] ring-1 ring-[#08745B]'
          : 'border-[#E5EAE7] hover:border-[#08745B]/50',
        isHorizontal ? 'flex flex-col md:flex-row' : 'flex flex-col',
      )}
    >
      {/* Left Image Gallery */}
      <div
        className={cn(
          'relative shrink-0 overflow-hidden bg-[#F5F7F6]',
          isHorizontal
            ? 'aspect-[16/10] w-full md:aspect-auto md:w-72 lg:w-80'
            : 'aspect-[16/10] w-full',
        )}
      >
        <Link to={detailPath} className="block h-full w-full">
          <ImageWithFallback src={currentImage} alt={listing.title} />
        </Link>

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <span className="rounded bg-[#18231F]/85 px-2 py-0.5 text-[11px] font-semibold text-white">
            {listing.plotCategory}
          </span>
          {listing.isCornerPlot && (
            <span className="rounded bg-[#08745B] px-2 py-0.5 text-[11px] font-semibold text-white">
              Corner Plot
            </span>
          )}
        </div>

        <div className="pointer-events-none absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between">
          {gallery.length > 0 ? (
            <span className="inline-flex items-center gap-1 rounded bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white">
              <Camera className="h-3 w-3" aria-hidden="true" />
              <span>
                {imageIndex + 1}/{gallery.length}
              </span>
            </span>
          ) : (
            <span />
          )}

          {listing.hasVideo && (
            <span className="inline-flex items-center gap-1 rounded bg-black/65 px-2 py-0.5 text-[11px] font-medium text-white">
              <Video className="h-3 w-3" aria-hidden="true" />
              <span>Video</span>
            </span>
          )}
        </div>

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setImageIndex((prev) => (prev === 0 ? gallery.length - 1 : prev - 1));
              }}
              aria-label="Previous image"
              className="absolute top-1/2 left-2 -translate-y-1/2 cursor-pointer rounded-full bg-white/90 p-1 text-[#18231F] shadow-xs hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setImageIndex((prev) => (prev === gallery.length - 1 ? 0 : prev + 1));
              }}
              aria-label="Next image"
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-full bg-white/90 p-1 text-[#18231F] shadow-xs hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Right Content & Specs */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <Link
                to={detailPath}
                className="line-clamp-1 text-base font-semibold text-[#18231F] hover:text-[#08745B]"
              >
                {listing.title}
              </Link>
              <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#6B7771]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#08745B]" aria-hidden="true" />
                <span className="line-clamp-1">
                  {listing.location} · {listing.nearbyLandmark}
                </span>
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-lg font-bold text-[#18231F]">{listing.priceDisplay}</p>
              <p className="text-[11px] font-medium text-[#6B7771]">
                {listing.pricePerSqYdDisplay}
              </p>
            </div>
          </div>

          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-y border-[#E5EAE7] py-2.5 text-xs sm:grid-cols-4">
            <div>
              <dt className="text-[#6B7771]">Plot Area</dt>
              <dd className="mt-0.5 font-semibold text-[#18231F]">{listing.areaDisplay}</dd>
            </div>
            <div>
              <dt className="text-[#6B7771]">Dimensions</dt>
              <dd className="mt-0.5 font-semibold text-[#18231F]">{listing.dimensions}</dd>
            </div>
            <div>
              <dt className="text-[#6B7771]">Facing</dt>
              <dd className="mt-0.5 font-semibold text-[#18231F]">{listing.facing}</dd>
            </div>
            <div>
              <dt className="text-[#6B7771]">Road Width</dt>
              <dd className="mt-0.5 font-semibold text-[#18231F]">{listing.roadWidthFt} ft.</dd>
            </div>
          </dl>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <LegalStatusBadge status={listing.legal.reraStatus} />
            <LegalStatusBadge prefix="Layout" status={listing.legal.layoutApprovalStatus} />
            <span className="rounded bg-[#F5F7F6] px-2 py-0.5 text-[11px] font-medium text-[#6B7771]">
              {listing.listingType}
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#6B7771]">
            <span className="rounded bg-[#F5F7F6] px-2 py-0.5 font-semibold text-[#18231F]">
              {listing.sellerType}
            </span>
            <span>Posted {listing.postedAt}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare?.(listing.id);
              }}
              aria-pressed={isCompared}
              className={cn(
                'inline-flex h-9 cursor-pointer items-center gap-1 rounded-md border px-2.5 text-xs font-medium transition-colors',
                isCompared
                  ? 'border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                  : 'border-[#E5EAE7] text-[#6B7771] hover:border-[#08745B] hover:text-[#18231F]',
              )}
            >
              <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Compare</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleShortlist?.(listing.id);
              }}
              aria-label={isShortlisted ? 'Remove from shortlist' : 'Shortlist plot'}
              aria-pressed={isShortlisted}
              className={cn(
                'inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border transition-colors',
                isShortlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-[#E5EAE7] text-[#6B7771] hover:border-[#08745B] hover:text-[#18231F]',
              )}
            >
              <Heart className={cn('h-4 w-4', isShortlisted && 'fill-rose-500')} />
            </button>

            <Link
              to={detailPath}
              className="inline-flex h-9 items-center rounded-md border border-[#E5EAE7] px-3 text-xs font-semibold text-[#18231F] hover:border-[#08745B] hover:text-[#08745B]"
            >
              View Details
            </Link>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onContactSeller?.(listing);
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#123C32]"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Contact Seller</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
