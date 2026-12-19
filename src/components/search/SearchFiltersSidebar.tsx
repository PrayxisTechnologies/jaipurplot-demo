import { SlidersHorizontal } from 'lucide-react';
import { SearchFilterGroups } from '@/components/search/SearchFilterGroups';
import type { SearchQueryState } from '@/types/property';

interface SearchFiltersSidebarProps {
  draft: SearchQueryState;
  onChange: (next: SearchQueryState) => void;
  onApply: () => void;
  onClearAll: () => void;
}

export function SearchFiltersSidebar({
  draft,
  onChange,
  onApply,
  onClearAll,
}: SearchFiltersSidebarProps) {
  return (
    <aside
      aria-label="Refine search filters"
      className="hidden lg:block lg:w-[285px] lg:shrink-0"
    >
      <div className="sticky top-[72px] flex max-h-[calc(100vh-88px)] flex-col overflow-hidden rounded-lg border border-[#E5EAE7] bg-white">
        <div className="flex items-center justify-between border-b border-[#E5EAE7] px-4 py-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#08745B]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#18231F]">Refine Search</h2>
          </div>
          <button
            type="button"
            onClick={onClearAll}
            className="cursor-pointer text-xs font-semibold text-[#08745B] hover:underline"
          >
            Clear All
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4">
          <SearchFilterGroups draft={draft} onChange={onChange} />
        </div>

        <div className="flex items-center gap-2 border-t border-[#E5EAE7] bg-[#F5F7F6] p-3">
          <button
            type="button"
            onClick={onClearAll}
            className="flex-1 cursor-pointer rounded-md border border-[#E5EAE7] bg-white py-2 text-xs font-semibold text-[#18231F] hover:border-[#08745B]"
          >
            Clear All
          </button>
          <button
            type="button"
            onClick={onApply}
            className="flex-1 cursor-pointer rounded-md bg-[#08745B] py-2 text-xs font-semibold text-white transition-colors hover:bg-[#123C32]"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </aside>
  );
}
