import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  LandPlot,
  Map,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import {
  ActiveFilterChips,
  buildActiveFilterChips,
} from '@/components/search/ActiveFilterChips';
import { ComparePlotsModal } from '@/components/search/ComparePlotsModal';
import { ContactProtectedModal } from '@/components/search/ContactProtectedModal';
import { MobileFilterSheet } from '@/components/search/MobileFilterSheet';
import { MobileSortSheet } from '@/components/search/MobileSortSheet';
import { PlotMapView } from '@/components/search/PlotMapView';
import { SearchFiltersSidebar } from '@/components/search/SearchFiltersSidebar';
import { SearchListingCard } from '@/components/search/SearchListingCard';
import { SearchListingSkeleton } from '@/components/search/SearchListingSkeleton';
import { SearchToolbar } from '@/components/search/SearchToolbar';
import { SearchTopBar } from '@/components/search/SearchTopBar';
import { DemoDataNotice } from '@/components/ui/LegalStatusBadge';
import { DEMO_LISTINGS } from '@/data/demoListings';
import { JAIPUR_POPULAR_LOCALITIES } from '@/data/searchOptions';
import {
  buildSearchQueryParams,
  DEFAULT_SEARCH_STATE,
  parseSearchQueryParams,
} from '@/features/search/searchParams';
import { searchProperties } from '@/services/propertyService';
import { useAppStore } from '@/store/useAppStore';
import type { PropertyListing, SearchQueryState } from '@/types/property';
import { cn } from '@/utils/cn';

const QUICK_MOBILE_CHIPS = [
  { id: 'res', label: 'Residential', patch: { category: 'Residential' as const } },
  { id: 'com', label: 'Commercial', patch: { category: 'Commercial' as const } },
  { id: 'agr', label: 'Agricultural', patch: { category: 'Agricultural' as const } },
  { id: 'ind', label: 'Industrial', patch: { category: 'Industrial' as const } },
  { id: 'corner', label: 'Corner Plot', patch: { cornerOnly: true } },
  { id: 'owner', label: 'Owner', patch: { sellerTypes: ['Owner' as const] } },
  { id: 'township', label: 'Township', patch: { listingType: 'township' as const } },
] as const;

export function PlotSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryState = useMemo(() => parseSearchQueryParams(searchParams), [searchParams]);

  const [draftFilters, setDraftFilters] = useState<SearchQueryState>(queryState);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [selectedMapListingId, setSelectedMapListingId] = useState<string | null>(null);
  const [contactListing, setContactListing] = useState<PropertyListing | null>(null);

  const shortlistedIds = useAppStore((s) => s.shortlistedIds);
  const compareIds = useAppStore((s) => s.compareIds);
  const toggleShortlist = useAppStore((s) => s.toggleShortlist);
  const toggleCompare = useAppStore((s) => s.toggleCompare);
  const clearCompare = useAppStore((s) => s.clearCompare);

  useEffect(() => {
    setDraftFilters(queryState);
  }, [queryState]);

  const commitQueryState = useCallback(
    (next: SearchQueryState) => {
      setSearchParams(buildSearchQueryParams(next));
    },
    [setSearchParams],
  );

  const updateQueryPatch = useCallback(
    (patch: Partial<SearchQueryState>) => {
      commitQueryState({ ...queryState, ...patch });
    },
    [commitQueryState, queryState],
  );

  const handleDebouncedCityChange = useCallback(
    (city: string) => {
      commitQueryState({ ...queryState, city, page: 1 });
    },
    [commitQueryState, queryState],
  );

  const handleClearAll = useCallback(() => {
    commitQueryState({
      ...DEFAULT_SEARCH_STATE,
      city: '',
      view: queryState.view,
    });
  }, [commitQueryState, queryState.view]);

  const serializedKey = useMemo(
    () => buildSearchQueryParams(queryState).toString(),
    [queryState],
  );

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['plot-search', serializedKey],
    queryFn: ({ signal }) => searchProperties(queryState, signal),
    retry: 1,
    staleTime: 30_000,
  });

  const activeChips = useMemo(
    () => buildActiveFilterChips(queryState, updateQueryPatch),
    [queryState, updateQueryPatch],
  );

  const locationDisplay = useMemo(() => {
    if (queryState.localities.length > 0 && queryState.city.trim()) {
      return `${queryState.localities.join(', ')}, ${queryState.city.trim()}`;
    }
    if (queryState.localities.length > 0) {
      return queryState.localities.join(', ');
    }
    return queryState.city.trim() || 'All Locations';
  }, [queryState.city, queryState.localities]);

  const dynamicHeading = useMemo(() => {
    const prefix = queryState.category ? `${queryState.category} Plots` : 'Plots';
    return `${prefix} for Sale in ${locationDisplay}`;
  }, [queryState.category, locationDisplay]);

  const listings = data?.items ?? [];
  const totalCount = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;

  const comparedListings = useMemo(
    () => DEMO_LISTINGS.filter((item) => compareIds.includes(item.id)),
    [compareIds],
  );

  return (
    <MainLayout>
      <SearchTopBar
        queryState={queryState}
        onDebouncedCityChange={handleDebouncedCityChange}
        onApplyQuickSearch={updateQueryPatch}
      />

      {/* Mobile / Tablet sticky quick-filter strip */}
      <div className="border-b border-[#E5EAE7] bg-white lg:hidden">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2.5 sm:px-6">
          <button
            type="button"
            onClick={() => setIsMobileFiltersOpen(true)}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#08745B] bg-[#EBF5F2] px-3 py-1.5 text-xs font-semibold text-[#08745B]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters{activeChips.length > 0 ? ` (${activeChips.length})` : ''}</span>
          </button>

          {QUICK_MOBILE_CHIPS.map((chip) => {
            const isCategoryMatch =
              'category' in chip.patch && queryState.category === chip.patch.category;
            const isSellerMatch =
              'sellerTypes' in chip.patch && queryState.sellerTypes.includes('Owner');
            const isTownshipMatch =
              'listingType' in chip.patch && queryState.listingType === 'township';
            const isCornerMatch = 'cornerOnly' in chip.patch && queryState.cornerOnly;
            const active =
              isCategoryMatch || isSellerMatch || isTownshipMatch || isCornerMatch;

            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  if ('category' in chip.patch) {
                    updateQueryPatch({
                      category: isCategoryMatch ? '' : chip.patch.category,
                      page: 1,
                    });
                  } else if ('sellerTypes' in chip.patch) {
                    updateQueryPatch({
                      sellerTypes: isSellerMatch
                        ? queryState.sellerTypes.filter((s) => s !== 'Owner')
                        : [...queryState.sellerTypes, 'Owner'],
                      page: 1,
                    });
                  } else if ('listingType' in chip.patch) {
                    updateQueryPatch({
                      listingType: isTownshipMatch ? '' : 'township',
                      page: 1,
                    });
                  } else if ('cornerOnly' in chip.patch) {
                    updateQueryPatch({
                      cornerOnly: !isCornerMatch,
                      page: 1,
                    });
                  }
                }}
                className={cn(
                  'shrink-0 cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'border-[#08745B] bg-[#08745B] text-white'
                    : 'border-[#E5EAE7] bg-[#F5F7F6] text-[#18231F]',
                )}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:pb-12">
        <div className="mb-4">
          <DemoDataNotice />
        </div>

        {/* Search Heading & Active Chips */}
        <div className="mb-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-xl font-bold tracking-tight text-[#18231F] sm:text-2xl">
              {dynamicHeading}
            </h1>
            {!isLoading && !isError && (
              <p className="text-xs font-medium text-[#6B7771]">
                Showing {listings.length} of {totalCount} {totalCount === 1 ? 'listing' : 'listings'}
                {isFetching ? ' · Updating...' : ''}
              </p>
            )}
          </div>

          <ActiveFilterChips chips={activeChips} onClearAll={handleClearAll} />
        </div>

        {/* Two-column Desktop Layout */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <SearchFiltersSidebar
            draft={draftFilters}
            onChange={setDraftFilters}
            onApply={() => commitQueryState({ ...draftFilters, page: 1 })}
            onClearAll={handleClearAll}
          />

          <div className="min-w-0 flex-1 space-y-4">
            <SearchToolbar
              total={totalCount}
              isLoading={isLoading}
              locationLabel={locationDisplay}
              sort={queryState.sort}
              view={queryState.view}
              onSortChange={(sort) => updateQueryPatch({ sort, page: 1 })}
              onViewChange={(view) => updateQueryPatch({ view })}
            />

            {compareIds.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#08745B]/40 bg-[#EBF5F2] px-4 py-2.5 text-xs">
                <span className="font-semibold text-[#123C32]">
                  {compareIds.length} plot{compareIds.length > 1 ? 's' : ''} selected for
                  comparison (max 3)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCompareOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded bg-[#08745B] px-3 py-1 font-semibold text-white hover:bg-[#123C32]"
                  >
                    <GitCompare className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Compare Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="cursor-pointer font-semibold text-[#08745B] hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="space-y-4" aria-label="Loading plot listings">
                <SearchListingSkeleton />
                <SearchListingSkeleton />
                <SearchListingSkeleton />
              </div>
            )}

            {/* API Error State */}
            {!isLoading && isError && (
              <div className="rounded-lg border border-rose-200 bg-white p-8 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-rose-50 text-rose-600">
                  <AlertCircle className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-base font-bold text-[#18231F]">
                  Unable to reach the plot search API
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-[#6B7771]">
                  Ensure the backend server is running and try again.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#08745B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123C32]"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Retry Search</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="cursor-pointer rounded-md border border-[#E5EAE7] px-4 py-2 text-sm font-semibold text-[#18231F]"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            )}

            {/* Map View */}
            {!isLoading && !isError && queryState.view === 'map' && (
              <PlotMapView
                listings={listings}
                cityLabel={locationDisplay}
                selectedId={selectedMapListingId}
                onSelectListing={setSelectedMapListingId}
                onExitMapMobile={() => updateQueryPatch({ view: 'list' })}
              />
            )}

            {/* Empty State */}
            {!isLoading && !isError && queryState.view !== 'map' && listings.length === 0 && (
              <div className="rounded-lg border border-[#E5EAE7] bg-white px-6 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-[#E5EAE7] bg-[#F5F7F6] text-[#08745B]">
                  <LandPlot className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#18231F]">
                  No plots found matching your search.
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-sm text-[#6B7771]">
                  Try adjusting your location, budget, area, or RERA/approval filters to explore all
                  {` ${DEMO_LISTINGS.length} `}demonstration Jaipur plots.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="cursor-pointer rounded-md bg-[#08745B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123C32]"
                  >
                    Clear filters
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById('topbar-city');
                      input?.focus();
                    }}
                    className="cursor-pointer rounded-md border border-[#E5EAE7] bg-white px-4 py-2 text-sm font-semibold text-[#18231F] hover:border-[#08745B]"
                  >
                    Modify search
                  </button>
                  <Link
                    to="/#explore-locations"
                    className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-4 py-2 text-sm font-semibold text-[#08745B] hover:border-[#08745B]"
                  >
                    Explore other locations
                  </Link>
                </div>

                <div className="mx-auto mt-8 max-w-xl border-t border-[#E5EAE7] pt-6">
                  <p className="text-xs font-semibold tracking-wider text-[#6B7771] uppercase">
                    Explore Popular Jaipur Corridors
                  </p>
                  <div className="mt-3 flex flex-wrap justify-center gap-2">
                    {JAIPUR_POPULAR_LOCALITIES.slice(0, 8).map((loc) => (
                      <button
                        key={loc}
                        type="button"
                        onClick={() =>
                          updateQueryPatch({
                            city: 'Jaipur',
                            localities: [loc],
                            page: 1,
                          })
                        }
                        className="cursor-pointer rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 py-1.5 text-xs font-medium text-[#18231F] hover:border-[#08745B] hover:text-[#08745B]"
                      >
                        {loc}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* List / Grid Results */}
            {!isLoading && !isError && queryState.view !== 'map' && listings.length > 0 && (
              <div
                className={cn(
                  queryState.view === 'grid'
                    ? 'grid grid-cols-1 gap-4 md:grid-cols-2'
                    : 'space-y-4',
                )}
              >
                {listings.map((listing) => (
                  <SearchListingCard
                    key={listing.id}
                    listing={listing}
                    layout={queryState.view === 'grid' ? 'grid' : 'list'}
                    isShortlisted={shortlistedIds.includes(listing.id)}
                    isCompared={compareIds.includes(listing.id)}
                    onToggleShortlist={toggleShortlist}
                    onToggleCompare={toggleCompare}
                    onContactSeller={setContactListing}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {!isLoading && !isError && totalPages > 1 && (
              <nav
                aria-label="Search pagination"
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5EAE7] bg-white px-4 py-3"
              >
                <button
                  type="button"
                  disabled={queryState.page <= 1}
                  onClick={() => updateQueryPatch({ page: Math.max(1, queryState.page - 1) })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#E5EAE7] px-3 py-1.5 text-xs font-semibold text-[#18231F] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => updateQueryPatch({ page: pageNum })}
                      aria-current={queryState.page === pageNum ? 'page' : undefined}
                      className={cn(
                        'h-8 min-w-[32px] cursor-pointer rounded-md px-2 text-xs font-semibold transition-colors',
                        queryState.page === pageNum
                          ? 'bg-[#08745B] text-white'
                          : 'text-[#18231F] hover:bg-[#F5F7F6]',
                      )}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={queryState.page >= totalPages}
                  onClick={() => updateQueryPatch({ page: queryState.page + 1 })}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#E5EAE7] px-3 py-1.5 text-xs font-semibold text-[#18231F] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </nav>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="fixed right-0 bottom-0 left-0 z-30 grid grid-cols-3 divide-x divide-[#E5EAE7] border-t border-[#E5EAE7] bg-white shadow-lg lg:hidden">
        <button
          type="button"
          onClick={() => setIsMobileFiltersOpen(true)}
          className="flex h-12 cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-[#18231F]"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#08745B]" aria-hidden="true" />
          <span>Filters{activeChips.length > 0 ? ` (${activeChips.length})` : ''}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsMobileSortOpen(true)}
          className="flex h-12 cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-[#18231F]"
        >
          <ArrowUpDown className="h-4 w-4 text-[#08745B]" aria-hidden="true" />
          <span>Sort</span>
        </button>

        <button
          type="button"
          onClick={() => updateQueryPatch({ view: queryState.view === 'map' ? 'list' : 'map' })}
          className="flex h-12 cursor-pointer items-center justify-center gap-1.5 text-xs font-semibold text-[#08745B]"
        >
          <Map className="h-4 w-4" aria-hidden="true" />
          <span>{queryState.view === 'map' ? 'List View' : 'Map View'}</span>
        </button>
      </div>

      <MobileFilterSheet
        isOpen={isMobileFiltersOpen}
        draft={draftFilters}
        onChange={setDraftFilters}
        onClose={() => setIsMobileFiltersOpen(false)}
        onApply={() => commitQueryState({ ...draftFilters, page: 1 })}
        onClearAll={handleClearAll}
      />

      <MobileSortSheet
        isOpen={isMobileSortOpen}
        currentSort={queryState.sort}
        onSelectSort={(sort) => updateQueryPatch({ sort, page: 1 })}
        onClose={() => setIsMobileSortOpen(false)}
      />

      <ComparePlotsModal
        listings={comparedListings}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemovePlot={toggleCompare}
      />

      <ContactProtectedModal listing={contactListing} onClose={() => setContactListing(null)} />
    </MainLayout>
  );
}
