import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Compass,
  MapPin,
  Trees,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { PropertyCard } from '@/components/property/PropertyCard';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { DemoDataNotice, LegalStatusBadge } from '@/components/ui/LegalStatusBadge';
import { getProjectBySlug } from '@/services/projectService';
import { getPropertiesByProject } from '@/services/propertyService';
import { useAppStore } from '@/store/useAppStore';
import type { ProjectPlotUnit, ProjectPlotUnitStatus } from '@/types/project';
import { cn } from '@/utils/cn';

const UNIT_STATUS_STYLE: Record<
  ProjectPlotUnitStatus,
  { label: string; dot: string; box: string }
> = {
  available: {
    label: 'Available',
    dot: 'bg-[#16A085]',
    box: 'border-[#16A085]/50 bg-[#EBF5F2] text-[#123C32]',
  },
  reserved: {
    label: 'Reserved',
    dot: 'bg-amber-500',
    box: 'border-amber-300 bg-amber-50 text-amber-900',
  },
  sold: {
    label: 'Sold',
    dot: 'bg-rose-600',
    box: 'border-rose-300 bg-rose-50 text-rose-900',
  },
  blocked: {
    label: 'Blocked',
    dot: 'bg-slate-400',
    box: 'border-slate-300 bg-slate-100 text-slate-600',
  },
};

export function ProjectDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedUnit, setSelectedUnit] = useState<ProjectPlotUnit | null>(null);
  const [visitRequested, setVisitRequested] = useState(false);

  const shortlistedIds = useAppStore((s) => s.shortlistedIds);
  const toggleShortlist = useAppStore((s) => s.toggleShortlist);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['project-detail', slug],
    queryFn: ({ signal }) => getProjectBySlug(slug, signal),
    enabled: Boolean(slug),
    retry: 1,
  });

  const project = data?.item ?? null;
  const projectPlots = project ? getPropertiesByProject(project.slug) : [];
  const activeUnit = selectedUnit ?? project?.units[0] ?? null;

  return (
    <MainLayout>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <Link
          to="/plots/search?tab=projects&listingType=township"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08745B] hover:text-[#123C32]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Plotted Developments</span>
        </Link>

        <div className="mt-4">
          <DemoDataNotice />
        </div>

        {isLoading && (
          <div className="mt-6 rounded-lg border border-[#E5EAE7] bg-white p-8">
            <div className="h-64 animate-pulse rounded bg-[#F5F7F6]" />
          </div>
        )}

        {!isLoading && isError && (
          <div className="mt-6 rounded-lg border border-rose-200 bg-white p-8 text-center">
            <h1 className="text-lg font-bold text-[#18231F]">Unable to load project details</h1>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 cursor-pointer rounded-md bg-[#08745B] px-4 py-2 text-sm font-semibold text-white"
            >
              Retry
            </button>
          </div>
        )}

        {!isLoading && !isError && !project && (
          <div className="mt-6 rounded-lg border border-[#E5EAE7] bg-white px-6 py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#E5EAE7] bg-[#F5F7F6] text-[#08745B]">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-xl font-bold text-[#18231F]">Township project not available</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#6B7771]">
              No synthetic township project matched &quot;{slug}&quot;.
            </p>
            <Link
              to="/plots/search"
              className="mt-6 inline-flex rounded-md bg-[#08745B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123C32]"
            >
              Browse Plot Search
            </Link>
          </div>
        )}

        {!isLoading && !isError && project && (
          <div className="mt-6 space-y-8">
            {/* Project Hero & Gallery */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="overflow-hidden rounded-lg border border-[#E5EAE7] bg-white lg:col-span-8">
                <div className="aspect-[16/9] w-full bg-[#F5F7F6]">
                  <ImageWithFallback
                    src={project.gallery[selectedImageIdx] ?? project.imageUrl}
                    alt={project.name}
                    loading="eager"
                  />
                </div>
                <div className="flex gap-2 border-t border-[#E5EAE7] p-3">
                  {project.gallery.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      className={cn(
                        'h-14 w-24 shrink-0 cursor-pointer overflow-hidden rounded border-2',
                        selectedImageIdx === idx
                          ? 'border-[#08745B]'
                          : 'border-transparent opacity-70 hover:opacity-100',
                      )}
                    >
                      <ImageWithFallback src={img} alt={`${project.name} view ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              </div>

              <aside className="rounded-lg border border-[#E5EAE7] bg-white p-5 lg:col-span-4">
                <span className="rounded bg-[#EBF5F2] px-2.5 py-1 text-xs font-semibold text-[#08745B]">
                  {project.status}
                </span>
                <h1 className="mt-3 text-xl font-bold text-[#18231F]">{project.name}</h1>
                <p className="mt-1 text-xs font-medium text-[#6B7771]">
                  By {project.developerName} · {project.developerExperience}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#6B7771]">
                  <MapPin className="h-4 w-4 text-[#08745B]" aria-hidden="true" />
                  <span>{project.location}</span>
                </p>

                <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-[#E5EAE7] py-4 text-xs">
                  <div>
                    <dt className="text-[#6B7771]">Price Range (Demo)</dt>
                    <dd className="mt-0.5 font-bold text-[#18231F]">{project.priceRangeDisplay}</dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7771]">Plot Sizes</dt>
                    <dd className="mt-0.5 font-bold text-[#18231F]">{project.plotSizesDisplay}</dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7771]">Total Plots</dt>
                    <dd className="mt-0.5 font-semibold text-[#18231F]">{project.totalPlots}</dd>
                  </div>
                  <div>
                    <dt className="text-[#6B7771]">Available / Sold</dt>
                    <dd className="mt-0.5 font-semibold text-[#08745B]">
                      {project.availablePlots} Avail · {project.soldPlots} Sold
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  <LegalStatusBadge status={project.legal.reraStatus} />
                  <LegalStatusBadge prefix="Layout" status={project.legal.layoutApprovalStatus} />
                </div>

                {visitRequested ? (
                  <div className="mt-5 rounded-md border border-emerald-200 bg-[#EBF5F2] p-3 text-xs text-[#123C32]">
                    <div className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="h-4 w-4 text-[#08745B]" />
                      <span>Demo Site Visit Requested</span>
                    </div>
                    <p className="mt-1 text-[#6B7771]">
                      Developer coordinator scheduling flow simulated for client presentation.
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setVisitRequested(true)}
                    className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#08745B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123C32]"
                  >
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    <span>Request Township Site Visit</span>
                  </button>
                )}
              </aside>
            </div>

            {/* Overview & Legal */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-lg border border-[#E5EAE7] bg-white p-6 lg:col-span-7">
                <h2 className="text-base font-bold text-[#18231F]">Project Overview &amp; Amenities</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#6B7771]">
                  {project.description}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {project.amenities.map((amenity) => (
                    <div
                      key={amenity}
                      className="flex items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 py-2 text-xs font-medium text-[#18231F]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#08745B]" />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-lg border border-[#E5EAE7] bg-white p-6 lg:col-span-5">
                <h2 className="text-base font-bold text-[#18231F]">
                  Legal &amp; RERA Details (Illustrative Demo)
                </h2>
                <dl className="mt-3 divide-y divide-[#E5EAE7] text-xs">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[#6B7771]">RERA Status</dt>
                    <dd>
                      <LegalStatusBadge status={project.legal.reraStatus} />
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[#6B7771]">Demo RERA ID</dt>
                    <dd className="font-semibold text-[#18231F]">
                      {project.legal.reraNumber ?? 'Not Applicable'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[#6B7771]">Authority</dt>
                    <dd className="font-semibold text-[#18231F]">
                      {project.legal.approvingAuthority}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[#6B7771]">Patta / Title</dt>
                    <dd className="font-semibold text-[#18231F]">
                      {project.legal.pattaRegistryInfo}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Interactive Township Plot Layout Preview */}
            <section className="rounded-lg border border-[#E5EAE7] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#18231F]">
                    Interactive Township Layout Preview (Illustrative Inventory)
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B7771]">
                    Click any numbered plot below to inspect its sample dimensions, orientation,
                    and illustrative availability status.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {(['available', 'reserved', 'sold', 'blocked'] as const).map((status) => (
                    <span key={status} className="inline-flex items-center gap-1.5 font-medium">
                      <span className={cn('h-2.5 w-2.5 rounded-xs', UNIT_STATUS_STYLE[status].dot)} />
                      <span>{UNIT_STATUS_STYLE[status].label}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4 lg:col-span-8">
                  <div className="mb-3 flex items-center justify-between text-[11px] font-semibold text-[#6B7771] uppercase">
                    <span>Sector Grid Layout</span>
                    <span className="inline-flex items-center gap-1">
                      <Compass className="h-3.5 w-3.5 text-[#08745B]" /> North &uarr;
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
                    {project.units.map((unit) => {
                      const active = activeUnit?.plotNumber === unit.plotNumber;
                      return (
                        <button
                          key={unit.plotNumber}
                          type="button"
                          onClick={() => setSelectedUnit(unit)}
                          className={cn(
                            'flex h-16 cursor-pointer flex-col items-center justify-center rounded border text-xs transition-all',
                            UNIT_STATUS_STYLE[unit.status].box,
                            active && 'ring-2 ring-[#08745B] ring-offset-1',
                          )}
                        >
                          <span className="font-bold">{unit.plotNumber}</span>
                          <span className="text-[10px] opacity-80">{unit.areaSqYd} sq.yd</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex items-center justify-between rounded border border-[#E5EAE7] bg-white px-3 py-2 text-xs text-[#6B7771]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#123C32]">
                      <Trees className="h-4 w-4 text-[#08745B]" />
                      Central Park &amp; 40 Ft. Main Approach Spine
                    </span>
                    <span>Main Entry Gate</span>
                  </div>
                </div>

                {activeUnit && (
                  <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4 lg:col-span-4">
                    <p className="text-xs font-semibold tracking-wider text-[#08745B] uppercase">
                      Selected Unit Inspector
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <h3 className="text-lg font-bold text-[#18231F]">
                        Plot {activeUnit.plotNumber}
                      </h3>
                      <span
                        className={cn(
                          'rounded border px-2 py-0.5 text-[11px] font-semibold',
                          UNIT_STATUS_STYLE[activeUnit.status].box,
                        )}
                      >
                        {UNIT_STATUS_STYLE[activeUnit.status].label}
                      </span>
                    </div>

                    <dl className="mt-4 space-y-2 border-t border-[#E5EAE7] pt-3 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-[#6B7771]">Sector / Block</dt>
                        <dd className="font-semibold text-[#18231F]">{activeUnit.block}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#6B7771]">Area</dt>
                        <dd className="font-semibold text-[#18231F]">
                          {activeUnit.areaSqYd} sq. yd.
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#6B7771]">Dimensions</dt>
                        <dd className="font-semibold text-[#18231F]">{activeUnit.dimensions}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#6B7771]">Facing</dt>
                        <dd className="font-semibold text-[#18231F]">{activeUnit.facing}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-[#6B7771]">Corner</dt>
                        <dd className="font-semibold text-[#18231F]">
                          {activeUnit.isCorner ? 'Yes' : 'Standard'}
                        </dd>
                      </div>
                      <div className="flex justify-between border-t border-[#E5EAE7] pt-2">
                        <dt className="text-[#6B7771]">Illustrative Price</dt>
                        <dd className="font-bold text-[#08745B]">{activeUnit.priceDisplay}</dd>
                      </div>
                    </dl>
                  </div>
                )}
              </div>
            </section>

            {/* Linked Project Inventory Listings */}
            {projectPlots.length > 0 && (
              <section>
                <h2 className="text-lg font-bold text-[#18231F]">
                  Listed Plots in {project.name} ({projectPlots.length})
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {projectPlots.map((plot) => (
                    <PropertyCard
                      key={plot.id}
                      listing={plot}
                      isFavourite={shortlistedIds.includes(plot.id)}
                      onToggleFavourite={toggleShortlist}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
