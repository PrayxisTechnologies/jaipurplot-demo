import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  AMENITY_FILTER_OPTIONS,
  APPROVAL_STATUS_FILTER_OPTIONS,
  AREA_UNIT_OPTIONS,
  BUDGET_PRESET_RANGES,
  JAIPUR_POPULAR_LOCALITIES,
  LISTING_TYPE_OPTIONS,
  PLOT_CATEGORY_OPTIONS,
  PLOT_FACING_OPTIONS,
  RERA_STATUS_FILTER_OPTIONS,
  SELLER_TYPE_OPTIONS,
} from '@/data/searchOptions';
import type {
  AreaUnit,
  ListingKind,
  PlotCategory,
  PlotFacing,
  ReraStatus,
  SearchQueryState,
  SellerRoleLabel,
  VerificationStatus,
} from '@/types/property';
import { cn } from '@/utils/cn';

interface FilterSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

function FilterSection({ title, defaultOpen = true, children }: FilterSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#E5EAE7] py-3.5 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-2 text-left"
      >
        <span className="text-xs font-semibold tracking-wider text-[#18231F] uppercase">
          {title}
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[#6B7771]" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#6B7771]" aria-hidden="true" />
        )}
      </button>

      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

interface SearchFilterGroupsProps {
  draft: SearchQueryState;
  onChange: (next: SearchQueryState) => void;
}

export function SearchFilterGroups({ draft, onChange }: SearchFilterGroupsProps) {
  const [customLocality, setCustomLocality] = useState('');

  const toggleItem = <T extends string>(list: T[], item: T): T[] =>
    list.includes(item) ? list.filter((i) => i !== item) : [...list, item];

  const addCustomLocality = () => {
    const trimmed = customLocality.trim();
    if (!trimmed) return;
    if (!draft.localities.includes(trimmed)) {
      onChange({ ...draft, localities: [...draft.localities, trimmed], page: 1 });
    }
    setCustomLocality('');
  };

  const maxSliderValue = Number(draft.maxPrice || 20000000);

  return (
    <div className="divide-y divide-[#E5EAE7]">
      <FilterSection title="Location" defaultOpen>
        <div className="space-y-2.5">
          <div>
            <label htmlFor="filter-city" className="mb-1 block text-xs text-[#6B7771]">
              City
            </label>
            <input
              id="filter-city"
              type="text"
              value={draft.city}
              onChange={(e) => onChange({ ...draft, city: e.target.value, page: 1 })}
              placeholder="e.g., Jaipur"
              className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-sm text-[#18231F] focus:border-[#08745B] focus:outline-none"
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs text-[#6B7771]">Jaipur Localities (Multi-select)</p>
            <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
              {JAIPUR_POPULAR_LOCALITIES.map((locality) => (
                <label
                  key={locality}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#18231F]"
                >
                  <input
                    type="checkbox"
                    checked={draft.localities.includes(locality)}
                    onChange={() =>
                      onChange({
                        ...draft,
                        localities: toggleItem(draft.localities, locality),
                        page: 1,
                      })
                    }
                    className="h-3.5 w-3.5 rounded accent-[#08745B]"
                  />
                  <span>{locality}</span>
                </label>
              ))}
            </div>

            <div className="mt-2 flex gap-1.5">
              <input
                type="text"
                value={customLocality}
                onChange={(e) => setCustomLocality(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomLocality();
                  }
                }}
                placeholder="Add locality..."
                aria-label="Add custom locality"
                className="h-8 flex-1 rounded-md border border-[#E5EAE7] px-2 text-xs text-[#18231F] focus:border-[#08745B] focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomLocality}
                className="cursor-pointer rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-2.5 text-xs font-medium text-[#18231F] hover:border-[#08745B]"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      </FilterSection>

      <FilterSection title="Plot Category" defaultOpen>
        <div className="grid grid-cols-2 gap-1.5">
          {PLOT_CATEGORY_OPTIONS.map((option) => {
            const active = draft.category === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  onChange({
                    ...draft,
                    category: active ? '' : (option.value as PlotCategory),
                    page: 1,
                  })
                }
                className={cn(
                  'cursor-pointer rounded-md border px-2.5 py-2 text-xs font-medium transition-colors',
                  active
                    ? 'border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F] hover:border-[#08745B]/50',
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Budget (₹)" defaultOpen>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="filter-min-price" className="mb-1 block text-[11px] text-[#6B7771]">
                Min Price
              </label>
              <input
                id="filter-min-price"
                type="number"
                min={0}
                step={100000}
                value={draft.minPrice}
                onChange={(e) => onChange({ ...draft, minPrice: e.target.value, page: 1 })}
                placeholder="Min ₹"
                className="h-8 w-full rounded-md border border-[#E5EAE7] px-2 text-xs text-[#18231F] focus:border-[#08745B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="filter-max-price" className="mb-1 block text-[11px] text-[#6B7771]">
                Max Price
              </label>
              <input
                id="filter-max-price"
                type="number"
                min={0}
                step={100000}
                value={draft.maxPrice}
                onChange={(e) => onChange({ ...draft, maxPrice: e.target.value, page: 1 })}
                placeholder="Max ₹"
                className="h-8 w-full rounded-md border border-[#E5EAE7] px-2 text-xs text-[#18231F] focus:border-[#08745B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] text-[#6B7771]">
              <span>Max Budget Slider</span>
              <span className="font-medium text-[#18231F]">
                {draft.maxPrice
                  ? `₹${(Number(draft.maxPrice) / 100000).toFixed(0)} Lakh`
                  : 'Any'}
              </span>
            </div>
            <input
              type="range"
              min={500000}
              max={20000000}
              step={500000}
              value={Math.min(20000000, Math.max(500000, maxSliderValue))}
              onChange={(e) => onChange({ ...draft, maxPrice: e.target.value, page: 1 })}
              aria-label="Maximum budget slider"
              className="w-full cursor-pointer accent-[#08745B]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {BUDGET_PRESET_RANGES.map((preset) => {
              const active =
                draft.minPrice === preset.minPrice && draft.maxPrice === preset.maxPrice;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...draft,
                      minPrice: active ? '' : preset.minPrice,
                      maxPrice: active ? '' : preset.maxPrice,
                      page: 1,
                    })
                  }
                  className={cn(
                    'cursor-pointer rounded border px-2 py-1 text-[11px] font-medium transition-colors',
                    active
                      ? 'border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                      : 'border-[#E5EAE7] bg-[#F5F7F6] text-[#18231F] hover:border-[#08745B]/50',
                  )}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      </FilterSection>

      <FilterSection title="Plot Area" defaultOpen>
        <div className="space-y-2.5">
          <div>
            <label htmlFor="filter-area-unit" className="mb-1 block text-[11px] text-[#6B7771]">
              Measurement Unit
            </label>
            <select
              id="filter-area-unit"
              value={draft.areaUnit}
              onChange={(e) =>
                onChange({ ...draft, areaUnit: e.target.value as AreaUnit, page: 1 })
              }
              className="h-8 w-full rounded-md border border-[#E5EAE7] bg-white px-2 text-xs font-medium text-[#18231F] focus:border-[#08745B] focus:outline-none"
            >
              {AREA_UNIT_OPTIONS.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="filter-min-area" className="mb-1 block text-[11px] text-[#6B7771]">
                Min Area
              </label>
              <input
                id="filter-min-area"
                type="number"
                min={0}
                value={draft.minArea}
                onChange={(e) => onChange({ ...draft, minArea: e.target.value, page: 1 })}
                placeholder="Min"
                className="h-8 w-full rounded-md border border-[#E5EAE7] px-2 text-xs text-[#18231F] focus:border-[#08745B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="filter-max-area" className="mb-1 block text-[11px] text-[#6B7771]">
                Max Area
              </label>
              <input
                id="filter-max-area"
                type="number"
                min={0}
                value={draft.maxArea}
                onChange={(e) => onChange({ ...draft, maxArea: e.target.value, page: 1 })}
                placeholder="Max"
                className="h-8 w-full rounded-md border border-[#E5EAE7] px-2 text-xs text-[#18231F] focus:border-[#08745B] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </FilterSection>

      <FilterSection title="Seller Type" defaultOpen>
        <div className="space-y-1.5">
          {SELLER_TYPE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2 text-xs text-[#18231F]"
            >
              <input
                type="checkbox"
                checked={draft.sellerTypes.includes(option.value)}
                onChange={() =>
                  onChange({
                    ...draft,
                    sellerTypes: toggleItem<SellerRoleLabel>(draft.sellerTypes, option.value),
                    page: 1,
                  })
                }
                className="h-3.5 w-3.5 rounded accent-[#08745B]"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="Facing" defaultOpen={false}>
        <div className="grid grid-cols-2 gap-1.5">
          {PLOT_FACING_OPTIONS.map((face) => {
            const active = draft.facing.includes(face);
            return (
              <button
                key={face}
                type="button"
                onClick={() =>
                  onChange({
                    ...draft,
                    facing: toggleItem<PlotFacing>(draft.facing, face),
                    page: 1,
                  })
                }
                className={cn(
                  'cursor-pointer rounded border px-2 py-1.5 text-[11px] font-medium transition-colors',
                  active
                    ? 'border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F] hover:border-[#08745B]/50',
                )}
              >
                {face}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="Road Width & Corner" defaultOpen={false}>
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="filter-min-road" className="mb-1 block text-[11px] text-[#6B7771]">
                Min Road (ft)
              </label>
              <input
                id="filter-min-road"
                type="number"
                min={0}
                value={draft.roadWidthMin}
                onChange={(e) => onChange({ ...draft, roadWidthMin: e.target.value, page: 1 })}
                placeholder="e.g. 30"
                className="h-8 w-full rounded-md border border-[#E5EAE7] px-2 text-xs text-[#18231F] focus:border-[#08745B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="filter-max-road" className="mb-1 block text-[11px] text-[#6B7771]">
                Max Road (ft)
              </label>
              <input
                id="filter-max-road"
                type="number"
                min={0}
                value={draft.roadWidthMax}
                onChange={(e) => onChange({ ...draft, roadWidthMax: e.target.value, page: 1 })}
                placeholder="e.g. 100"
                className="h-8 w-full rounded-md border border-[#E5EAE7] px-2 text-xs text-[#18231F] focus:border-[#08745B] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#18231F]">
            <input
              type="checkbox"
              checked={draft.cornerOnly}
              onChange={(e) => onChange({ ...draft, cornerOnly: e.target.checked, page: 1 })}
              className="h-3.5 w-3.5 rounded accent-[#08745B]"
            />
            <span>Corner plots only</span>
          </label>
        </div>
      </FilterSection>

      <FilterSection title="Listing Type" defaultOpen={false}>
        <div className="space-y-1.5">
          {LISTING_TYPE_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2 text-xs text-[#18231F]"
            >
              <input
                type="radio"
                name="listingTypeFilter"
                checked={draft.listingType === option.value}
                onChange={() =>
                  onChange({
                    ...draft,
                    listingType:
                      draft.listingType === option.value ? '' : (option.value as ListingKind),
                    page: 1,
                  })
                }
                className="h-3.5 w-3.5 accent-[#08745B]"
              />
              <span>{option.label}</span>
            </label>
          ))}
          {draft.listingType && (
            <button
              type="button"
              onClick={() => onChange({ ...draft, listingType: '', page: 1 })}
              className="mt-1 cursor-pointer text-[11px] font-medium text-[#08745B] hover:underline"
            >
              Reset listing type
            </button>
          )}
        </div>
      </FilterSection>

      <FilterSection title="Amenities" defaultOpen={false}>
        <div className="space-y-1.5">
          {AMENITY_FILTER_OPTIONS.map((amenity) => (
            <label
              key={amenity.id}
              className="flex cursor-pointer items-center gap-2 text-xs text-[#18231F]"
            >
              <input
                type="checkbox"
                checked={draft.amenities.includes(amenity.id)}
                onChange={() =>
                  onChange({
                    ...draft,
                    amenities: toggleItem(draft.amenities, amenity.id),
                    page: 1,
                  })
                }
                className="h-3.5 w-3.5 rounded accent-[#08745B]"
              />
              <span>{amenity.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="RERA & Approval (Demo)" defaultOpen={false}>
        <div className="space-y-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#18231F]">
            <input
              type="checkbox"
              checked={draft.verifiedOnly}
              onChange={(e) => onChange({ ...draft, verifiedOnly: e.target.checked, page: 1 })}
              className="h-3.5 w-3.5 rounded accent-[#08745B]"
            />
            <span>Demo Verified Records Only</span>
          </label>

          <div>
            <p className="mb-1.5 text-[11px] font-medium text-[#6B7771]">RERA Status</p>
            <div className="space-y-1.5">
              {RERA_STATUS_FILTER_OPTIONS.map((status) => (
                <label
                  key={status}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#18231F]"
                >
                  <input
                    type="checkbox"
                    checked={draft.reraStatuses.includes(status)}
                    onChange={() =>
                      onChange({
                        ...draft,
                        reraStatuses: toggleItem<ReraStatus>(draft.reraStatuses, status),
                        page: 1,
                      })
                    }
                    className="h-3.5 w-3.5 rounded accent-[#08745B]"
                  />
                  <span>{status}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-medium text-[#6B7771]">Layout Approval</p>
            <div className="space-y-1.5">
              {APPROVAL_STATUS_FILTER_OPTIONS.map((status) => (
                <label
                  key={status}
                  className="flex cursor-pointer items-center gap-2 text-xs text-[#18231F]"
                >
                  <input
                    type="checkbox"
                    checked={draft.approvalStatuses.includes(status)}
                    onChange={() =>
                      onChange({
                        ...draft,
                        approvalStatuses: toggleItem<VerificationStatus>(
                          draft.approvalStatuses,
                          status,
                        ),
                        page: 1,
                      })
                    }
                    className="h-3.5 w-3.5 rounded accent-[#08745B]"
                  />
                  <span>{status}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </FilterSection>
    </div>
  );
}
