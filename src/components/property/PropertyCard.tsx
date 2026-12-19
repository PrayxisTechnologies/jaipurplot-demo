import { Compass, Heart, MapPin, Maximize2, Ruler } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { LegalStatusBadge } from '@/components/ui/LegalStatusBadge';
import type { PropertyListing } from '@/types/property';
import { cn } from '@/utils/cn';

interface PropertyCardProps {
  listing: PropertyListing;
  isFavourite?: boolean;
  onToggleFavourite?: (id: string) => void;
}

export function PropertyCard({
  listing,
  isFavourite = false,
  onToggleFavourite,
}: PropertyCardProps) {
  const detailPath = `/plots/${listing.slug}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-[#E5EAE7] bg-white transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F7F6]">
        <Link to={detailPath} className="block h-full w-full">
          <ImageWithFallback
            src={listing.imageUrl}
            alt={listing.title}
            className="transition-transform duration-300 group-hover:scale-102"
          />
        </Link>

        <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5">
          <span className="rounded bg-[#18231F]/85 px-2 py-0.5 text-[11px] font-semibold text-white">
            {listing.listingType}
          </span>
          <span className="rounded bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#18231F]">
            {listing.plotCategory}
          </span>
          {listing.isCornerPlot && (
            <span className="rounded bg-[#08745B] px-2 py-0.5 text-[11px] font-semibold text-white">
              Corner Plot
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleFavourite?.(listing.id)}
          aria-label={
            isFavourite ? `Remove ${listing.title} from saved plots` : `Save ${listing.title}`
          }
          aria-pressed={isFavourite}
          className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-white/95 text-[#6B7771] shadow-xs transition-colors hover:text-rose-600"
        >
          <Heart
            className={cn('h-4 w-4', isFavourite && 'fill-rose-500 text-rose-500')}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-lg font-bold text-[#18231F]">{listing.priceDisplay}</p>
          <p className="text-xs font-medium text-[#6B7771]">{listing.pricePerSqYdDisplay}</p>
        </div>

        <Link
          to={detailPath}
          className="mt-1.5 line-clamp-1 text-[15px] font-semibold text-[#18231F] hover:text-[#08745B]"
        >
          {listing.title}
        </Link>

        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#6B7771]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#08745B]" aria-hidden="true" />
          <span className="line-clamp-1">{listing.location}</span>
        </p>

        <dl className="mt-3 grid grid-cols-3 gap-2 border-y border-[#E5EAE7] py-2.5 text-xs">
          <div className="flex items-center gap-1 text-[#18231F]">
            <Maximize2 className="h-3.5 w-3.5 shrink-0 text-[#6B7771]" aria-hidden="true" />
            <dt className="sr-only">Plot Area</dt>
            <dd className="truncate font-medium">{listing.areaSqYd} sq.yd</dd>
          </div>

          <div className="flex items-center gap-1 text-[#18231F]">
            <Ruler className="h-3.5 w-3.5 shrink-0 text-[#6B7771]" aria-hidden="true" />
            <dt className="sr-only">Dimensions</dt>
            <dd className="truncate font-medium">{listing.dimensions}</dd>
          </div>

          <div className="flex items-center gap-1 text-[#18231F]">
            <Compass className="h-3.5 w-3.5 shrink-0 text-[#6B7771]" aria-hidden="true" />
            <dt className="sr-only">Facing</dt>
            <dd className="truncate font-medium">{listing.facing}</dd>
          </div>
        </dl>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <LegalStatusBadge status={listing.legal.reraStatus} />
          <LegalStatusBadge prefix="Layout" status={listing.legal.layoutApprovalStatus} />
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2 pt-0.5">
          <span className="rounded bg-[#F5F7F6] px-2.5 py-1 text-[11px] font-semibold text-[#6B7771]">
            {listing.sellerType} · {listing.postedAt}
          </span>

          <Link
            to={detailPath}
            className="rounded-md border border-[#08745B] px-3.5 py-1.5 text-xs font-semibold text-[#08745B] transition-colors hover:bg-[#08745B] hover:text-white"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
