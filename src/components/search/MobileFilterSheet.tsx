import { useEffect } from 'react';
import { X } from 'lucide-react';
import { SearchFilterGroups } from '@/components/search/SearchFilterGroups';
import type { SearchQueryState } from '@/types/property';

interface MobileFilterSheetProps {
  isOpen: boolean;
  draft: SearchQueryState;
  onChange: (next: SearchQueryState) => void;
  onClose: () => void;
  onApply: () => void;
  onClearAll: () => void;
}

export function MobileFilterSheet({
  isOpen,
  draft,
  onChange,
  onClose,
  onApply,
  onClearAll,
}: MobileFilterSheetProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Filter plot listings"
      className="fixed inset-0 z-50 flex flex-col bg-white lg:hidden"
    >
      <div className="flex items-center justify-between border-b border-[#E5EAE7] px-4 py-3.5">
        <h2 className="text-base font-bold text-[#18231F]">Filters</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close filters"
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7] text-[#18231F]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4">
        <SearchFilterGroups draft={draft} onChange={onChange} />
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-[#E5EAE7] bg-white p-4">
        <button
          type="button"
          onClick={() => {
            onClearAll();
            onClose();
          }}
          className="h-11 cursor-pointer rounded-md border border-[#E5EAE7] text-sm font-semibold text-[#18231F]"
        >
          Clear All
        </button>
        <button
          type="button"
          onClick={() => {
            onApply();
            onClose();
          }}
          className="h-11 cursor-pointer rounded-md bg-[#08745B] text-sm font-semibold text-white"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
}
