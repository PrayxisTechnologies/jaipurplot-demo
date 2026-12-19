import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { DEMO_MODE } from '@/config/demoMode';
import { propertyLiveApi } from '@/services/dashboardApiService';
import { getLocations } from '@/services/propertyService';

export function PopularLocationsSection() {
  const { data: liveLocations } = useQuery({
    queryKey: ['home-live-locations'],
    queryFn: () => propertyLiveApi.fetchLocations(),
    enabled: !DEMO_MODE,
  });

  const locations = !DEMO_MODE && liveLocations && liveLocations.length > 0
    ? liveLocations
    : getLocations();

  return (
    <section id="explore-locations" className="bg-[#F5F7F6] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Location Discovery"
          title="Explore Plots Across Jaipur"
          description="Select a key Jaipur corridor to explore synthetic demo listings. Thumbnails depict representative plotted-land layouts."
        />

        <div className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:grid-cols-3">
          {locations.map((location) => (
            <article
              key={location.id}
              className="group flex w-72 shrink-0 snap-start overflow-hidden rounded-lg border border-[#E5EAE7] bg-white transition-colors hover:border-[#08745B]/50 md:w-auto"
            >
              <div className="w-28 shrink-0 bg-[#F5F7F6] sm:w-32">
                <ImageWithFallback
                  src={location.imageUrl}
                  alt={location.imageAlt}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[#18231F]">{location.name}</h3>
                    {typeof location.listingCount === 'number' && (
                      <span className="rounded bg-[#EBF5F2] px-1.5 py-0.5 text-[10px] font-semibold text-[#08745B]">
                        {location.listingCount} demo
                      </span>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6B7771]">
                    {location.corridorNote}
                  </p>
                </div>

                <Link
                  to={`/plots/search?city=Jaipur&locality=${encodeURIComponent(location.name)}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#08745B] transition-colors group-hover:text-[#123C32]"
                >
                  <span>Explore plots</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
