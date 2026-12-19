import { Check, X } from 'lucide-react';
import { SORT_OPTIONS } from '@/data/searchOptions';
import type { PlotSortOption } from '@/types/property';
import { cn } from '@/utils/cn';

interface MobileSortSheetProps {
  isOpen: boolean;
  currentSort: PlotSortOption;
  onSelectSort: (sort: PlotSortOption) => void;
  onClose: () => void;
}

export function MobileSortSheet({
  isOpen,
  currentSort,
  onSelectSort,
  onClose,
}: MobileSortSheetProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sort plot listings"
      className="fixed inset-0 z-50 flex items-end bg-black/40 lg:hidden"
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-xl border-t border-[#E5EAE7] bg-white p-4 pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between border-b border-[#E5EAE7] pb-3">
          <h2 className="text-base font-bold text-[#18231F]">Sort By</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sort options"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7] text-[#18231F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-1">
          {SORT_OPTIONS.map((option) => {
            const active = currentSort === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onSelectSort(option.value);
                  onClose();
                }}
                className={cn(
                  'flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-3 text-sm font-medium',
                  active ? 'bg-[#EBF5F2] text-[#08745B]' : 'text-[#18231F] hover:bg-[#F5F7F6]',
                )}
              >
                <span>{option.label}</span>
                {active && <Check className="h-4 w-4 text-[#08745B]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
