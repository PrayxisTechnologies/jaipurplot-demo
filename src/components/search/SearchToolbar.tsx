import { ArrowUpDown, LayoutGrid, List, Map } from 'lucide-react';
import { SORT_OPTIONS } from '@/data/searchOptions';
import type { PlotSortOption, SearchViewMode } from '@/types/property';
import { cn } from '@/utils/cn';

interface SearchToolbarProps {
  total: number;
  isLoading: boolean;
  locationLabel: string;
  sort: PlotSortOption;
  view: SearchViewMode;
  onSortChange: (sort: PlotSortOption) => void;
  onViewChange: (view: SearchViewMode) => void;
}

export function SearchToolbar({
  total,
  isLoading,
  locationLabel,
  sort,
  view,
  onSortChange,
  onViewChange,
}: SearchToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5EAE7] bg-white px-4 py-3">
      <div className="text-sm text-[#18231F]">
        <span className="font-bold">{isLoading ? 'Searching...' : `${total} Plots`}</span>
        <span className="text-[#6B7771]"> in {locationLabel || 'All Cities'}</span>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden items-center gap-1.5 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-2.5 py-1.5 sm:flex">
          <ArrowUpDown className="h-3.5 w-3.5 text-[#6B7771]" aria-hidden="true" />
          <label htmlFor="desktop-sort-select" className="sr-only">
            Sort results
          </label>
          <select
            id="desktop-sort-select"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as PlotSortOption)}
            className="cursor-pointer border-0 bg-transparent text-xs font-semibold text-[#18231F] focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div
          role="group"
          aria-label="Results view mode"
          className="inline-flex overflow-hidden rounded-md border border-[#E5EAE7] bg-[#F5F7F6]"
        >
          <button
            type="button"
            onClick={() => onViewChange('list')}
            aria-label="List view"
            aria-pressed={view === 'list'}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors',
              view === 'list' ? 'bg-[#08745B] text-white' : 'text-[#6B7771] hover:text-[#18231F]',
            )}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">List</span>
          </button>
          <button
            type="button"
            onClick={() => onViewChange('grid')}
            aria-label="Grid view"
            aria-pressed={view === 'grid'}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 border-x border-[#E5EAE7] px-2.5 py-1.5 text-xs font-medium transition-colors',
              view === 'grid' ? 'bg-[#08745B] text-white' : 'text-[#6B7771] hover:text-[#18231F]',
            )}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Grid</span>
          </button>
          <button
            type="button"
            onClick={() => onViewChange('map')}
            aria-label="Map view"
            aria-pressed={view === 'map'}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors',
              view === 'map' ? 'bg-[#08745B] text-white' : 'text-[#6B7771] hover:text-[#18231F]',
            )}
          >
            <Map className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Map</span>
          </button>
        </div>
      </div>
    </div>
  );
}
