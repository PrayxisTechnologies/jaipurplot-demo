import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FeaturedPlotsSection } from '@/components/landing/FeaturedPlotsSection';
import { FeaturedProjectsSection } from '@/components/landing/FeaturedProjectsSection';
import { HeroSection } from '@/components/landing/HeroSection';
import { InteractiveLayoutSection } from '@/components/landing/InteractiveLayoutSection';
import { PlatformFeaturesSection } from '@/components/landing/PlatformFeaturesSection';
import { PopularLocationsSection } from '@/components/landing/PopularLocationsSection';
import { SellerBuilderCtaSection } from '@/components/landing/SellerBuilderCtaSection';
import { MainLayout } from '@/components/layout/MainLayout';
import {
  areaPresetToRange,
  budgetPresetToRange,
  buildSearchQueryParams,
  DEFAULT_SEARCH_STATE,
} from '@/features/search/searchParams';
import type { PlotSearchFilters } from '@/types/property';

const INITIAL_FILTERS: PlotSearchFilters = {
  tab: 'buy-plots',
  cityOrLocality: 'Jaipur',
  plotCategory: 'Residential',
  budget: '',
  area: '',
};

export function HomePage() {
  const [filters, setFilters] = useState<PlotSearchFilters>(INITIAL_FILTERS);
  const navigate = useNavigate();

  const handleSearchSubmit = () => {
    const budgetRange = budgetPresetToRange(filters.budget);
    const areaRange = areaPresetToRange(filters.area);

    const params = buildSearchQueryParams({
      ...DEFAULT_SEARCH_STATE,
      tab: filters.tab,
      city: filters.cityOrLocality.trim() || 'Jaipur',
      category: filters.plotCategory,
      minPrice: budgetRange.minPrice,
      maxPrice: budgetRange.maxPrice,
      minArea: areaRange.minArea,
      maxArea: areaRange.maxArea,
      listingType: filters.tab === 'projects' ? 'township' : '',
    });

    navigate(`/plots/search?${params.toString()}`);
  };

  return (
    <MainLayout>
      <HeroSection
        filters={filters}
        onFiltersChange={setFilters}
        onSearchSubmit={handleSearchSubmit}
      />

      <PopularLocationsSection />

      <FeaturedPlotsSection />

      <FeaturedProjectsSection />

      <InteractiveLayoutSection />

      <PlatformFeaturesSection />

      <SellerBuilderCtaSection />
    </MainLayout>
  );
}
