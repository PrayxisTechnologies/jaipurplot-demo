import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PropertyCard } from '@/components/property/PropertyCard';
import { DemoDataNotice } from '@/components/ui/LegalStatusBadge';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { DEMO_MODE } from '@/config/demoMode';
import { propertyLiveApi } from '@/services/dashboardApiService';
import {
  getFeaturedProperties,
  getRecentlyAddedProperties,
} from '@/services/propertyService';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/utils/cn';
import type { PropertyListing } from '@/types/property';

type ShowcaseTab = 'featured' | 'recent' | 'residential' | 'commercial' | 'agricultural';

const SHOWCASE_TABS: readonly { id: ShowcaseTab; label: string }[] = [
  { id: 'featured', label: 'Featured Plots' },
  { id: 'recent', label: 'Recently Added' },
  { id: 'residential', label: 'Residential' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'agricultural', label: 'Agricultural Land' },
] as const;

export function FeaturedPlotsSection({ listings: propListings }: { listings?: PropertyListing[] }) {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');
  const shortlistedIds = useAppStore((s) => s.shortlistedIds);
  const toggleShortlist = useAppStore((s) => s.toggleShortlist);

  const { data: liveRecent = [] } = useQuery({
    queryKey: ['home-live-plots'],
    queryFn: () => propertyLiveApi.fetchRecent(24),
    enabled: !DEMO_MODE && !propListings,
  });

  const displayedListings = useMemo(() => {
    if (propListings && propListings.length > 0) return propListings;

    if (!DEMO_MODE) {
      if (activeTab === 'featured') {
        const feat = liveRecent.filter((item) => item.isFeatured);
        return (feat.length > 0 ? feat : liveRecent).slice(0, 6);
      }
      if (activeTab === 'recent') return liveRecent.slice(0, 6);
      if (activeTab === 'residential') {
        return liveRecent.filter((item) => item.plotCategory === 'Residential').slice(0, 6);
      }
      if (activeTab === 'commercial') {
        return liveRecent.filter((item) => item.plotCategory === 'Commercial').slice(0, 6);
      }
      return liveRecent.filter((item) => item.plotCategory === 'Agricultural').slice(0, 6);
    }

    switch (activeTab) {
      case 'recent':
        return getRecentlyAddedProperties(6);
      case 'residential':
        return getFeaturedProperties(6)
          .concat(getRecentlyAddedProperties(12))
          .filter((item, index, arr) => {
            const firstIdx = arr.findIndex((x) => x.id === item.id);
            return firstIdx === index && item.plotCategory === 'Residential';
          })
          .slice(0, 6);
      case 'commercial':
        return getRecentlyAddedProperties(40)
          .filter((item) => item.plotCategory === 'Commercial')
          .slice(0, 6);
      case 'agricultural':
        return getRecentlyAddedProperties(54)
          .filter((item) => item.plotCategory === 'Agricultural')
          .slice(0, 6);
      default:
        return getFeaturedProperties(6);
    }
  }, [activeTab, liveRecent, propListings]);

  return (
    <section id="featured-plots" className="border-t border-[#E5EAE7] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Plot Inventory (Demo Showcase)"
          title="Plots Worth Exploring"
          description="Explore residential, commercial, and agricultural plots across Jaipur corridors with transparent RERA and approval status labels."
          action={
            <Link
              to="/plots/search"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#08745B] hover:text-[#123C32]"
            >
              <span>View All {getRecentlyAddedProperties(54).length || ''} Plots</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-5">
          <DemoDataNotice compact />
        </div>

        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          {SHOWCASE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'shrink-0 cursor-pointer rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                activeTab === tab.id
                  ? 'border-[#08745B] bg-[#08745B] text-white'
                  : 'border-[#E5EAE7] bg-[#F5F7F6] text-[#18231F] hover:border-[#08745B]',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {displayedListings.map((listing) => (
            <PropertyCard
              key={listing.id}
              listing={listing}
              isFavourite={shortlistedIds.includes(listing.id)}
              onToggleFavourite={toggleShortlist}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
