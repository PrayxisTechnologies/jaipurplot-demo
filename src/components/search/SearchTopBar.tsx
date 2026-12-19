import { useEffect, useState, type FormEvent } from 'react';
import { IndianRupee, Layers, MapPin, Maximize2, Search } from 'lucide-react';
import {
  AREA_OPTIONS,
  BUDGET_OPTIONS,
  PLOT_CATEGORIES,
} from '@/data/landingContent';
import {
  areaPresetToRange,
  budgetPresetToRange,
  rangeToAreaPreset,
  rangeToBudgetPreset,
} from '@/features/search/searchParams';
import type { PlotCategory, SearchQueryState } from '@/types/property';

interface SearchTopBarProps {
  queryState: SearchQueryState;
  onDebouncedCityChange: (city: string) => void;
  onApplyQuickSearch: (patch: Partial<SearchQueryState>) => void;
}

export function SearchTopBar({
  queryState,
  onDebouncedCityChange,
  onApplyQuickSearch,
}: SearchTopBarProps) {
  const [cityInput, setCityInput] = useState(queryState.city);
  const [categoryInput, setCategoryInput] = useState<PlotCategory | ''>(queryState.category);
  const [budgetPreset, setBudgetPreset] = useState(() =>
    rangeToBudgetPreset(queryState.minPrice, queryState.maxPrice),
  );
  const [areaPreset, setAreaPreset] = useState(() =>
    rangeToAreaPreset(queryState.minArea, queryState.maxArea),
  );

  useEffect(() => {
    setCityInput(queryState.city);
    setCategoryInput(queryState.category);
    setBudgetPreset(rangeToBudgetPreset(queryState.minPrice, queryState.maxPrice));
    setAreaPreset(rangeToAreaPreset(queryState.minArea, queryState.maxArea));
  }, [
    queryState.city,
    queryState.category,
    queryState.minPrice,
    queryState.maxPrice,
    queryState.minArea,
    queryState.maxArea,
  ]);

  useEffect(() => {
    const trimmed = cityInput.trim();
    if (trimmed === queryState.city.trim()) return;

    const timer = window.setTimeout(() => {
      onDebouncedCityChange(trimmed);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [cityInput, queryState.city, onDebouncedCityChange]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const budgetRange = budgetPresetToRange(budgetPreset);
    const areaRange = areaPresetToRange(areaPreset);

    onApplyQuickSearch({
      city: cityInput.trim(),
      category: categoryInput,
      minPrice: budgetRange.minPrice,
      maxPrice: budgetRange.maxPrice,
      minArea: areaRange.minArea,
      maxArea: areaRange.maxArea,
      page: 1,
    });
  };

  return (
    <div className="border-b border-[#E5EAE7] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <form
          onSubmit={handleSubmit}
          aria-label="Modify plot search"
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_0.95fr_0.95fr_auto]"
        >
          <div className="flex h-10 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 focus-within:border-[#08745B] focus-within:bg-white">
            <MapPin className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
            <label htmlFor="topbar-city" className="sr-only">
              City or Locality
            </label>
            <input
              id="topbar-city"
              type="text"
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              placeholder="City (e.g., Jaipur)"
              className="h-full w-full bg-transparent text-sm font-medium text-[#18231F] placeholder:text-[#6B7771] focus:outline-none"
            />
          </div>

          <div className="flex h-10 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 focus-within:border-[#08745B] focus-within:bg-white">
            <Layers className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
            <label htmlFor="topbar-category" className="sr-only">
              Property Category
            </label>
            <select
              id="topbar-category"
              value={categoryInput}
              onChange={(e) => setCategoryInput(e.target.value as PlotCategory | '')}
              className="w-full cursor-pointer border-0 bg-transparent py-1.5 pr-1 text-sm font-medium text-[#18231F] focus:outline-none"
            >
              <option value="">All Categories</option>
              {PLOT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="flex h-10 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 focus-within:border-[#08745B] focus-within:bg-white">
            <IndianRupee className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
            <label htmlFor="topbar-budget" className="sr-only">
              Budget
            </label>
            <select
              id="topbar-budget"
              value={budgetPreset}
              onChange={(e) => setBudgetPreset(e.target.value)}
              className="w-full cursor-pointer border-0 bg-transparent py-1.5 pr-1 text-sm font-medium text-[#18231F] focus:outline-none"
            >
              {BUDGET_OPTIONS.map((opt) => (
                <option key={opt.value || 'any'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex h-10 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 focus-within:border-[#08745B] focus-within:bg-white">
            <Maximize2 className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
            <label htmlFor="topbar-area" className="sr-only">
              Plot Area
            </label>
            <select
              id="topbar-area"
              value={areaPreset}
              onChange={(e) => setAreaPreset(e.target.value)}
              className="w-full cursor-pointer border-0 bg-transparent py-1.5 pr-1 text-sm font-medium text-[#18231F] focus:outline-none"
            >
              {AREA_OPTIONS.map((opt) => (
                <option key={opt.value || 'any'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-md bg-[#08745B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#123C32] sm:col-span-2 lg:col-span-1"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>Search</span>
          </button>
        </form>
      </div>
    </div>
  );
}
