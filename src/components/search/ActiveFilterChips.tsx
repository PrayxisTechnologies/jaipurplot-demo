import { X } from 'lucide-react';
import type { SearchQueryState } from '@/types/property';

export interface ActiveFilterChip {
  id: string;
  label: string;
  onRemove: () => void;
}

export function buildActiveFilterChips(
  state: SearchQueryState,
  onUpdate: (patch: Partial<SearchQueryState>) => void,
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (state.city.trim()) {
    chips.push({
      id: `city-${state.city}`,
      label: `City: ${state.city.trim()}`,
      onRemove: () => onUpdate({ city: '', page: 1 }),
    });
  }

  for (const loc of state.localities) {
    chips.push({
      id: `loc-${loc}`,
      label: `Locality: ${loc}`,
      onRemove: () =>
        onUpdate({
          localities: state.localities.filter((item) => item !== loc),
          page: 1,
        }),
    });
  }

  if (state.category) {
    chips.push({
      id: `cat-${state.category}`,
      label: `Category: ${state.category}`,
      onRemove: () => onUpdate({ category: '', page: 1 }),
    });
  }

  if (state.minPrice || state.maxPrice) {
    const minText = state.minPrice ? `₹${(Number(state.minPrice) / 100000).toFixed(0)}L` : '₹0';
    const maxText = state.maxPrice ? `₹${(Number(state.maxPrice) / 100000).toFixed(0)}L` : 'Any';
    chips.push({
      id: 'budget-range',
      label: `Budget: ${minText} – ${maxText}`,
      onRemove: () => onUpdate({ minPrice: '', maxPrice: '', page: 1 }),
    });
  }

  if (state.minArea || state.maxArea) {
    chips.push({
      id: 'area-range',
      label: `Area: ${state.minArea || '0'} – ${state.maxArea || 'Any'} ${state.areaUnit.replace('_', ' ')}`,
      onRemove: () => onUpdate({ minArea: '', maxArea: '', page: 1 }),
    });
  }

  for (const seller of state.sellerTypes) {
    chips.push({
      id: `seller-${seller}`,
      label: `Posted by: ${seller}`,
      onRemove: () =>
        onUpdate({
          sellerTypes: state.sellerTypes.filter((item) => item !== seller),
          page: 1,
        }),
    });
  }

  for (const face of state.facing) {
    chips.push({
      id: `facing-${face}`,
      label: `Facing: ${face}`,
      onRemove: () =>
        onUpdate({
          facing: state.facing.filter((item) => item !== face),
          page: 1,
        }),
    });
  }

  if (state.roadWidthMin || state.roadWidthMax) {
    chips.push({
      id: 'road-width',
      label: `Road: ${state.roadWidthMin || '0'}–${state.roadWidthMax || 'Any'} ft`,
      onRemove: () => onUpdate({ roadWidthMin: '', roadWidthMax: '', page: 1 }),
    });
  }

  if (state.cornerOnly) {
    chips.push({
      id: 'corner-only',
      label: 'Corner Plots Only',
      onRemove: () => onUpdate({ cornerOnly: false, page: 1 }),
    });
  }

  if (state.listingType) {
    chips.push({
      id: `listing-${state.listingType}`,
      label:
        state.listingType === 'township' ? 'Township Project Inventory' : 'Individual Plot',
      onRemove: () => onUpdate({ listingType: '', page: 1 }),
    });
  }

  for (const amenity of state.amenities) {
    chips.push({
      id: `amenity-${amenity}`,
      label: `Amenity: ${amenity}`,
      onRemove: () =>
        onUpdate({
          amenities: state.amenities.filter((a) => a !== amenity),
          page: 1,
        }),
    });
  }

  for (const rera of state.reraStatuses) {
    chips.push({
      id: `rera-${rera}`,
      label: rera,
      onRemove: () =>
        onUpdate({
          reraStatuses: state.reraStatuses.filter((r) => r !== rera),
          page: 1,
        }),
    });
  }

  for (const approval of state.approvalStatuses) {
    chips.push({
      id: `approval-${approval}`,
      label: `Approval: ${approval}`,
      onRemove: () =>
        onUpdate({
          approvalStatuses: state.approvalStatuses.filter((a) => a !== approval),
          page: 1,
        }),
    });
  }

  if (state.verifiedOnly) {
    chips.push({
      id: 'verified-only',
      label: 'Demo Verified Only',
      onRemove: () => onUpdate({ verifiedOnly: false, page: 1 }),
    });
  }

  return chips;
}

interface ActiveFilterChipsProps {
  chips: ActiveFilterChip[];
  onClearAll: () => void;
}

export function ActiveFilterChips({ chips, onClearAll }: ActiveFilterChipsProps) {
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pt-3">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#E5EAE7] bg-white px-2.5 py-1 text-xs font-medium text-[#18231F] transition-colors hover:border-[#08745B]"
        >
          <span>{chip.label}</span>
          <X className="h-3.5 w-3.5 text-[#6B7771]" aria-hidden="true" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="cursor-pointer px-2 py-1 text-xs font-semibold text-[#08745B] hover:underline"
      >
        Clear all filters
      </button>
    </div>
  );
}
