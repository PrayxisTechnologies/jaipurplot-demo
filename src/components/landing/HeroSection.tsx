import type { FormEvent } from 'react';
import { ArrowRight, IndianRupee, Layers, MapPin, Maximize2, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import {
  AREA_OPTIONS,
  BUDGET_OPTIONS,
  PLOT_CATEGORIES,
  SEARCH_TABS,
} from '@/data/landingContent';
import { REFERENCE_MEDIA } from '@/data/mediaAssets';
import type { PlotCategory, PlotSearchFilters, SearchTab } from '@/types/property';
import { cn } from '@/utils/cn';

interface HeroSectionProps {
  filters: PlotSearchFilters;
  onFiltersChange: (next: PlotSearchFilters) => void;
  onSearchSubmit: () => void;
}

export function HeroSection({ filters, onFiltersChange, onSearchSubmit }: HeroSectionProps) {
  const handleTabChange = (tabId: SearchTab) => {
    const tabConfig = SEARCH_TABS.find((t) => t.id === tabId);
    onFiltersChange({
      ...filters,
      tab: tabId,
      plotCategory: tabConfig?.defaultCategory ?? filters.plotCategory,
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearchSubmit();
  };

  return (
    <section aria-label="Plot discovery hero" className="border-b border-[#E5EAE7] bg-white">
      <div className="mx-auto max-w-7xl px-4 pt-8 pb-10 sm:px-6 lg:px-8 lg:pt-12 lg:pb-14">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#08745B] uppercase">
              India&apos;s Plot &amp; Land Discovery Platform
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#18231F] sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
              Find Land That Fits Your Vision.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#6B7771]">
              Discover residential plots, commercial land and plotted developments from owners,
              dealers and trusted developers.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href="/plots/search"
                onClick={(e) => {
                  e.preventDefault();
                  onSearchSubmit();
                }}
                className="inline-flex items-center gap-2 rounded-md bg-[#08745B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123C32]"
              >
                <span>Explore Plots</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-md border border-[#E5EAE7] bg-white px-5 py-2.5 text-sm font-semibold text-[#18231F] transition-colors hover:border-[#08745B] hover:text-[#08745B]"
              >
                Post Your Property
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#E5EAE7] bg-[#F5F7F6]">
                <ImageWithFallback
                  src={REFERENCE_MEDIA.heroAerialPlot.url}
                  alt={REFERENCE_MEDIA.heroAerialPlot.alt}
                  loading="eager"
                  fetchPriority="high"
                />
              </div>

              <div className="mt-3 flex justify-end sm:pointer-events-none sm:absolute sm:right-4 sm:bottom-4 sm:mt-0">
                <span className="rounded border border-[#E5EAE7] bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#18231F] shadow-xs">
                  Plots &amp; Plotted Townships Only
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Search-first horizontal module */}
        <div className="mt-8 rounded-lg border border-[#E5EAE7] bg-white shadow-sm lg:mt-10">
          <div
            role="tablist"
            aria-label="Search category"
            className="grid grid-cols-2 border-b border-[#E5EAE7] sm:flex sm:px-4"
          >
            {SEARCH_TABS.map((tab) => {
              const isSelected = filters.tab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'relative cursor-pointer px-3 py-2.5 text-center text-xs font-semibold whitespace-nowrap transition-colors sm:px-4 sm:py-3 sm:text-sm',
                    isSelected
                      ? 'text-[#08745B] after:absolute after:right-2 after:bottom-0 after:left-2 after:h-0.5 after:bg-[#08745B]'
                      : 'text-[#6B7771] hover:text-[#18231F]',
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} aria-label="Property search form" className="p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_0.95fr_1fr_auto] lg:items-end">
              <div>
                <label
                  htmlFor="search-city-locality"
                  className="mb-1.5 block text-[11px] font-semibold tracking-wider text-[#6B7771] uppercase"
                >
                  City / Locality
                </label>
                <div className="flex h-11 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 transition-colors focus-within:border-[#08745B] focus-within:bg-white">
                  <MapPin className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
                  <input
                    id="search-city-locality"
                    type="text"
                    value={filters.cityOrLocality}
                    onChange={(e) =>
                      onFiltersChange({ ...filters, cityOrLocality: e.target.value })
                    }
                    placeholder="Search city or Jaipur corridor"
                    className="h-full w-full bg-transparent text-sm font-medium text-[#18231F] placeholder:text-[#6B7771] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="search-plot-category"
                  className="mb-1.5 block text-[11px] font-semibold tracking-wider text-[#6B7771] uppercase"
                >
                  Plot Category
                </label>
                <div className="flex h-11 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 transition-colors focus-within:border-[#08745B] focus-within:bg-white">
                  <Layers className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
                  <select
                    id="search-plot-category"
                    value={filters.plotCategory}
                    onChange={(e) =>
                      onFiltersChange({
                        ...filters,
                        plotCategory: e.target.value as PlotCategory | '',
                      })
                    }
                    className="w-full cursor-pointer border-0 bg-transparent py-2 pr-1 text-sm leading-5 font-medium text-[#18231F] focus:outline-none"
                  >
                    <option value="">All Categories</option>
                    {PLOT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="search-budget"
                  className="mb-1.5 block text-[11px] font-semibold tracking-wider text-[#6B7771] uppercase"
                >
                  Budget
                </label>
                <div className="flex h-11 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 transition-colors focus-within:border-[#08745B] focus-within:bg-white">
                  <IndianRupee className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
                  <select
                    id="search-budget"
                    value={filters.budget}
                    onChange={(e) => onFiltersChange({ ...filters, budget: e.target.value })}
                    className="w-full cursor-pointer border-0 bg-transparent py-2 pr-1 text-sm leading-5 font-medium text-[#18231F] focus:outline-none"
                  >
                    {BUDGET_OPTIONS.map((option) => (
                      <option key={option.value || 'any'} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="search-area"
                  className="mb-1.5 block text-[11px] font-semibold tracking-wider text-[#6B7771] uppercase"
                >
                  Area
                </label>
                <div className="flex h-11 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 transition-colors focus-within:border-[#08745B] focus-within:bg-white">
                  <Maximize2 className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
                  <select
                    id="search-area"
                    value={filters.area}
                    onChange={(e) => onFiltersChange({ ...filters, area: e.target.value })}
                    className="w-full cursor-pointer border-0 bg-transparent py-2 pr-1 text-sm leading-5 font-medium text-[#18231F] focus:outline-none"
                  >
                    {AREA_OPTIONS.map((option) => (
                      <option key={option.value || 'any'} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2 lg:col-span-1">
                <button
                  type="submit"
                  className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#08745B] px-6 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#123C32]"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>Search</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
