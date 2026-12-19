import { useState } from 'react';
import { ArrowRight, Compass, Trees } from 'lucide-react';
import { cn } from '@/utils/cn';

type SitePlanStatus = 'available' | 'reserved' | 'sold' | 'blocked';

interface SitePlanPlot {
  id: string;
  block: string;
  zone: string;
  status: SitePlanStatus;
  dimensions: string;
}

const STATUS_META: Record<
  SitePlanStatus,
  { label: string; dotClass: string; plotClass: string }
> = {
  available: {
    label: 'Available',
    dotClass: 'bg-[#16A085]',
    plotClass: 'border-[#16A085]/50 bg-[#EBF5F2] text-[#123C32] hover:border-[#08745B]',
  },
  reserved: {
    label: 'Reserved',
    dotClass: 'bg-amber-500',
    plotClass: 'border-amber-400/70 bg-amber-50 text-amber-900 hover:border-amber-600',
  },
  sold: {
    label: 'Sold',
    dotClass: 'bg-rose-600',
    plotClass: 'border-rose-300 bg-rose-50 text-rose-900 hover:border-rose-500',
  },
  blocked: {
    label: 'Blocked',
    dotClass: 'bg-slate-400',
    plotClass: 'border-slate-300 bg-slate-100 text-slate-600 hover:border-slate-500',
  },
};

const NORTH_PLOTS: readonly SitePlanPlot[] = [
  { id: 'P-01', block: 'Sector A', zone: 'Corner Residential', status: 'available', dimensions: '35 × 60 ft' },
  { id: 'P-02', block: 'Sector A', zone: 'Residential', status: 'sold', dimensions: '30 × 60 ft' },
  { id: 'P-03', block: 'Sector A', zone: 'Residential', status: 'available', dimensions: '30 × 60 ft' },
  { id: 'P-04', block: 'Sector A', zone: 'Residential', status: 'reserved', dimensions: '30 × 60 ft' },
  { id: 'P-05', block: 'Sector A', zone: 'Residential', status: 'available', dimensions: '30 × 60 ft' },
  { id: 'P-06', block: 'Sector A', zone: 'Residential', status: 'blocked', dimensions: '35 × 60 ft' },
];

const WEST_PLOTS: readonly SitePlanPlot[] = [
  { id: 'P-07', block: 'Sector B', zone: 'Park Facing', status: 'sold', dimensions: '30 × 50 ft' },
  { id: 'P-08', block: 'Sector B', zone: 'Park Facing', status: 'available', dimensions: '30 × 50 ft' },
  { id: 'P-09', block: 'Sector B', zone: 'Residential', status: 'available', dimensions: '30 × 50 ft' },
  { id: 'P-10', block: 'Sector B', zone: 'Residential', status: 'reserved', dimensions: '30 × 50 ft' },
];

const EAST_PLOTS: readonly SitePlanPlot[] = [
  { id: 'P-11', block: 'Sector C', zone: 'Park Facing', status: 'available', dimensions: '30 × 50 ft' },
  { id: 'P-12', block: 'Sector C', zone: 'Park Facing', status: 'sold', dimensions: '30 × 50 ft' },
  { id: 'P-13', block: 'Sector C', zone: 'Residential', status: 'blocked', dimensions: '30 × 50 ft' },
  { id: 'P-14', block: 'Sector C', zone: 'Corner Road', status: 'available', dimensions: '32 × 50 ft' },
];

export function InteractiveLayoutSection() {
  const [activePlot, setActivePlot] = useState<SitePlanPlot>(NORTH_PLOTS[0]);

  return (
    <section
      id="interactive-layout"
      className="border-t border-[#E5EAE7] bg-white py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#08745B] uppercase">
              Interactive Plot Mapping
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#18231F] sm:text-3xl">
              Every Plot. Clearly Mapped.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#6B7771] sm:text-base">
              Explore township layouts, compare individual plots and understand availability before
              planning your site visit.
            </p>

            {/* Status Legend */}
            <div className="mt-6 grid grid-cols-2 gap-3 rounded-lg border border-[#E5EAE7] bg-[#F5F7F6] p-4">
              {(['available', 'reserved', 'sold', 'blocked'] as const).map((statusKey) => (
                <div key={statusKey} className="flex items-center gap-2.5 text-sm">
                  <span
                    className={cn('h-3 w-3 shrink-0 rounded-xs', STATUS_META[statusKey].dotClass)}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[#18231F]">{STATUS_META[statusKey].label}</span>
                </div>
              ))}
            </div>

            <dl className="mt-5 grid grid-cols-3 divide-x divide-[#E5EAE7] rounded-lg border border-[#E5EAE7] bg-white py-3 text-xs">
              <div className="px-3">
                <dt className="text-[#6B7771]">Selected Plot</dt>
                <dd className="mt-0.5 font-semibold text-[#18231F]">{activePlot.id}</dd>
              </div>
              <div className="px-3">
                <dt className="text-[#6B7771]">Status</dt>
                <dd className="mt-0.5 font-semibold text-[#18231F]">
                  {STATUS_META[activePlot.status].label}
                </dd>
              </div>
              <div className="px-3">
                <dt className="text-[#6B7771]">Sample Size</dt>
                <dd className="mt-0.5 font-semibold text-[#18231F]">{activePlot.dimensions}</dd>
              </div>
            </dl>

            <div className="mt-7">
              <a
                href="#featured-projects"
                className="inline-flex items-center gap-2 rounded-md bg-[#08745B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123C32]"
              >
                <span>Explore Interactive Layouts</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Site Plan Blueprint Interface */}
          <div className="lg:col-span-7">
            <div className="rounded-lg border border-[#E5EAE7] bg-[#F5F7F6] p-3.5 sm:p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold tracking-wider text-[#6B7771] uppercase">
                  Site Plan Preview (Illustrative Layout)
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#18231F]">
                  <Compass className="h-3.5 w-3.5 text-[#08745B]" aria-hidden="true" />
                  <span>N &uarr; · {activePlot.block} · {activePlot.zone}</span>
                </span>
              </div>

              <div className="rounded-md border border-[#E5EAE7] bg-white p-3 sm:p-4">
                {/* Sector A Row */}
                <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                  {NORTH_PLOTS.map((plot) => (
                    <button
                      key={plot.id}
                      type="button"
                      onMouseEnter={() => setActivePlot(plot)}
                      onClick={() => setActivePlot(plot)}
                      className={cn(
                        'flex h-14 cursor-pointer flex-col items-center justify-center rounded-sm border text-xs transition-colors',
                        STATUS_META[plot.status].plotClass,
                        activePlot.id === plot.id && 'ring-2 ring-[#08745B] ring-offset-1',
                      )}
                    >
                      <span className="font-bold">{plot.id}</span>
                      <span className="text-[10px] opacity-80">{plot.dimensions}</span>
                    </button>
                  ))}
                </div>

                {/* Internal 40 ft Main Spine Road */}
                <div className="my-2.5 flex items-center justify-between border-y border-slate-300 bg-slate-100 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
                  <span>40 Ft. Main Spine Road</span>
                  <span className="hidden sm:inline">2-Way Bitumen Avenue</span>
                </div>

                {/* Middle Grid: Sector B + Park/Common Area + Sector C */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="grid grid-cols-2 gap-1.5 sm:col-span-4">
                    {WEST_PLOTS.map((plot) => (
                      <button
                        key={plot.id}
                        type="button"
                        onMouseEnter={() => setActivePlot(plot)}
                        onClick={() => setActivePlot(plot)}
                        className={cn(
                          'flex h-14 cursor-pointer flex-col items-center justify-center rounded-sm border text-xs transition-colors',
                          STATUS_META[plot.status].plotClass,
                          activePlot.id === plot.id && 'ring-2 ring-[#08745B] ring-offset-1',
                        )}
                      >
                        <span className="font-bold">{plot.id}</span>
                        <span className="text-[10px] opacity-80">{plot.dimensions}</span>
                      </button>
                    ))}
                  </div>

                  {/* Park & Common Area */}
                  <div className="grid grid-rows-2 gap-1.5 sm:col-span-4">
                    <div className="flex items-center justify-center gap-2 rounded-sm border border-[#16A085]/40 bg-[#EBF5F2] px-2 py-2 text-center">
                      <Trees className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
                      <div className="text-left">
                        <p className="text-xs font-semibold text-[#123C32]">Park</p>
                        <p className="text-[10px] text-[#6B7771]">Landscaped Green</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-center rounded-sm border border-[#E5EAE7] bg-[#F5F7F6] px-2 py-2 text-center">
                      <div>
                        <p className="text-xs font-semibold text-[#18231F]">Common Area</p>
                        <p className="text-[10px] text-[#6B7771]">Community Facility &amp; Utility</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 sm:col-span-4">
                    {EAST_PLOTS.map((plot) => (
                      <button
                        key={plot.id}
                        type="button"
                        onMouseEnter={() => setActivePlot(plot)}
                        onClick={() => setActivePlot(plot)}
                        className={cn(
                          'flex h-14 cursor-pointer flex-col items-center justify-center rounded-sm border text-xs transition-colors',
                          STATUS_META[plot.status].plotClass,
                          activePlot.id === plot.id && 'ring-2 ring-[#08745B] ring-offset-1',
                        )}
                      >
                        <span className="font-bold">{plot.id}</span>
                        <span className="text-[10px] opacity-80">{plot.dimensions}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 30 ft Road */}
                <div className="my-2.5 flex items-center justify-between border-y border-slate-300 bg-slate-100 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-600 uppercase">
                  <span>30 Ft. Approach Road</span>
                  <span>Entry Plaza</span>
                </div>

                {/* Commercial Zone + Entry Gate */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <div className="flex items-center justify-between rounded-sm border border-[#E5EAE7] bg-slate-50 px-3 py-2 text-xs sm:col-span-7">
                    <span className="font-semibold text-[#18231F]">Commercial Zone</span>
                    <span className="text-[11px] text-[#6B7771]">Retail / Convenient Plots</span>
                  </div>
                  <div className="flex items-center justify-center rounded-sm border border-[#123C32] bg-[#123C32] px-3 py-2 text-xs font-semibold tracking-wide text-white uppercase sm:col-span-5">
                    Main Entry Gate
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
