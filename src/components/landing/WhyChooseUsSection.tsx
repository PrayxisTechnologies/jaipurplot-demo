import { Compass, Layers, MapPinned, Users } from 'lucide-react';

const FEATURES = [
  {
    icon: MapPinned,
    title: 'Plot-Only Marketplace',
    description:
      'Focused exclusively on residential, commercial, agricultural, and industrial plots — never cluttered with apartments.',
  },
  {
    icon: Users,
    title: 'Direct Owner and Builder Contact',
    description:
      'Connect transparently with individual plot owners, authorized dealers, and township developers.',
  },
  {
    icon: Layers,
    title: 'Interactive Township Layouts',
    description:
      'Visualize road widths, parks, plot orientations, and unit availability before scheduling a site visit.',
  },
  {
    icon: Compass,
    title: 'Better Property Discovery',
    description:
      'Search by corridor, plot dimensions, budget, and land category with structured plot-specific filters.',
  },
] as const;

export function WhyChooseUsSection() {
  return (
    <section
      id="why-choose-us"
      className="border-t border-slate-200/80 bg-[#F8FAFC] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-[#0B6B53] uppercase">
            Built for Land Buyers &amp; Sellers
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
            Why Choose Plot Marketplace
          </h2>
          <p className="mt-3 text-sm text-[#64748B]">
            Every workflow is tailored around how plots and townships are actually evaluated,
            compared, and purchased.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0B6B53]/40 hover:shadow-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#0B6B53]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-[#172033]">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
