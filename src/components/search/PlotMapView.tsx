import { useMemo, useState } from 'react';
import { List, MapPin, Minus, Plus, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PropertyListing } from '@/types/property';
import { cn } from '@/utils/cn';

interface PlotMapViewProps {
  listings: PropertyListing[];
  cityLabel: string;
  selectedId: string | null;
  onSelectListing: (id: string) => void;
  onExitMapMobile: () => void;
}

export function PlotMapView({
  listings,
  cityLabel,
  selectedId,
  onSelectListing,
  onExitMapMobile,
}: PlotMapViewProps) {
  const [zoom, setZoom] = useState(1);

  const mappableListings = useMemo(
    () =>
      listings.filter(
        (item) =>
          item.coordinates &&
          Number.isFinite(item.coordinates.lat) &&
          Number.isFinite(item.coordinates.lng),
      ),
    [listings],
  );

  const selectedListing =
    mappableListings.find((item) => item.id === selectedId) ?? mappableListings[0] ?? null;

  const bounds = useMemo(() => {
    if (mappableListings.length === 0) return null;
    const lats = mappableListings.map((i) => i.coordinates!.lat);
    const lngs = mappableListings.map((i) => i.coordinates!.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    return {
      minLat,
      maxLat,
      minLng,
      maxLng,
      latSpan: Math.max(maxLat - minLat, 0.01),
      lngSpan: Math.max(maxLng - minLng, 0.01),
    };
  }, [mappableListings]);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white lg:static lg:z-auto lg:h-[620px] lg:flex-row lg:overflow-hidden lg:rounded-lg lg:border lg:border-[#E5EAE7]">
      {/* Mobile full-screen map header */}
      <div className="flex items-center justify-between border-b border-[#E5EAE7] bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={onExitMapMobile}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E5EAE7] px-3 py-1.5 text-xs font-semibold text-[#18231F]"
        >
          <List className="h-4 w-4" aria-hidden="true" />
          <span>Back to List</span>
        </button>
        <span className="text-xs font-semibold text-[#6B7771]">
          {mappableListings.length} mapped plots
        </span>
      </div>

      {/* Desktop side panel */}
      <div className="hidden w-80 shrink-0 flex-col border-r border-[#E5EAE7] bg-white lg:flex">
        <div className="border-b border-[#E5EAE7] px-4 py-3">
          <p className="text-xs font-semibold text-[#18231F]">
            Mapped Plots ({mappableListings.length} of {listings.length})
          </p>
          <p className="mt-0.5 text-[11px] text-[#6B7771]">
            Listings without verified coordinates remain in List/Grid view.
          </p>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          {listings.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#6B7771]">
              No plots loaded for this search.
            </p>
          ) : (
            listings.map((item) => {
              const hasCoords = Boolean(item.coordinates);
              const isSelected = selectedId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item.id)}
                  className={cn(
                    'w-full cursor-pointer rounded-md border p-3 text-left transition-colors',
                    isSelected
                      ? 'border-[#08745B] bg-[#EBF5F2]'
                      : 'border-[#E5EAE7] bg-white hover:border-[#08745B]/50',
                  )}
                >
                  <p className="line-clamp-1 text-xs font-semibold text-[#18231F]">{item.title}</p>
                  <p className="mt-1 text-xs font-bold text-[#08745B]">{item.priceDisplay}</p>
                  <p className="mt-1 text-[11px] text-[#6B7771]">
                    {hasCoords ? item.location : `${item.location} (Coordinates unavailable)`}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Coordinate Viewport */}
      <div className="relative flex-1 overflow-hidden bg-[#F5F7F6]">
        {/* Architectural coordinate grid backdrop */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to right, #E5EAE7 1px, transparent 1px), linear-gradient(to bottom, #E5EAE7 1px, transparent 1px)',
            backgroundSize: `${32 * zoom}px ${32 * zoom}px`,
          }}
          aria-hidden="true"
        />

        {/* Zoom controls */}
        <div className="absolute top-3 right-3 z-10 flex flex-col overflow-hidden rounded-md border border-[#E5EAE7] bg-white shadow-xs">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
            aria-label="Zoom in map"
            className="flex h-8 w-8 cursor-pointer items-center justify-center border-b border-[#E5EAE7] text-[#18231F] hover:bg-[#F5F7F6]"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
            aria-label="Zoom out map"
            className="flex h-8 w-8 cursor-pointer items-center justify-center border-b border-[#E5EAE7] text-[#18231F] hover:bg-[#F5F7F6]"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset map zoom"
            className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#18231F] hover:bg-[#F5F7F6]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        {mappableListings.length > 0 && bounds ? (
          <div className="relative h-full w-full">
            {mappableListings.map((item) => {
              const xPct =
                12 + ((item.coordinates!.lng - bounds.minLng) / bounds.lngSpan) * 76;
              const yPct =
                84 - ((item.coordinates!.lat - bounds.minLat) / bounds.latSpan) * 68;
              const active = selectedListing?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item.id)}
                  style={{ left: `${xPct}%`, top: `${yPct}%` }}
                  className={cn(
                    'absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-md border px-2.5 py-1 text-xs font-bold shadow-sm transition-transform',
                    active
                      ? 'z-20 scale-105 border-[#123C32] bg-[#123C32] text-white'
                      : 'z-10 border-[#08745B] bg-white text-[#08745B] hover:bg-[#EBF5F2]',
                  )}
                >
                  {item.priceDisplay}
                </button>
              );
            })}

            {selectedListing && (
              <div className="absolute right-4 bottom-4 left-4 z-20 mx-auto max-w-md rounded-lg border border-[#E5EAE7] bg-white p-3.5 shadow-md">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#18231F]">{selectedListing.title}</p>
                    <p className="mt-0.5 text-xs text-[#6B7771]">{selectedListing.location}</p>
                    <p className="mt-1.5 text-xs font-bold text-[#08745B]">
                      {selectedListing.priceDisplay} · {selectedListing.areaSqYd} sq. yd.
                    </p>
                  </div>
                  <Link
                    to={`/plots/${selectedListing.slug ?? selectedListing.id}`}
                    className="shrink-0 rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#123C32]"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="relative z-10 flex h-full flex-col items-center justify-center p-6 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-md border border-[#E5EAE7] bg-white text-[#08745B]">
              <MapPin className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-[#18231F]">
              No mappable plot coordinates in {cityLabel || 'this search'} yet
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#6B7771]">
              Markers appear here only when listings return verified latitude and longitude
              coordinates from the API. Unmapped listings remain available in List and Grid views.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
