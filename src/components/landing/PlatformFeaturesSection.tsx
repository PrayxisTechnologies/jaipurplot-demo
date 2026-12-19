import {
  ClipboardList,
  Compass,
  FileSpreadsheet,
  LayoutGrid,
  MessageSquare,
  Users,
} from 'lucide-react';
import { SectionHeader } from '@/components/ui/SectionHeader';

const PLATFORM_FEATURES = [
  {
    icon: Compass,
    title: 'Plot-focused property discovery',
    description:
      'Dedicated search filters built specifically around plot dimensions, road width, facing, and land category—without apartments or rentals.',
  },
  {
    icon: Users,
    title: 'Property owner and dealer ecosystem',
    description:
      'Transparently separates individual owners, local real estate dealers, and township developers on every listing.',
  },
  {
    icon: FileSpreadsheet,
    title: 'Township inventory management',
    description:
      'Structured tracking for builders to organize sector-wise plot numbers, areas, and live unit availability.',
  },
  {
    icon: LayoutGrid,
    title: 'Interactive plot layouts',
    description:
      'Visual site plans showing internal roads, parks, commercial zones, and individual parcel positions.',
  },
  {
    icon: ClipboardList,
    title: 'Structured property information',
    description:
      'Consistent specifications for plot area in square yards, dimensions, corner status, and approval details.',
  },
  {
    icon: MessageSquare,
    title: 'Buyer enquiry management',
    description:
      'Organized lead capture and direct enquiry routing so buyers and sellers connect without friction.',
  },
] as const;

export function PlatformFeaturesSection() {
  return (
    <section
      id="platform-features"
      className="border-t border-[#E5EAE7] bg-[#F5F7F6] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Platform Capabilities"
          title="Purpose-Built for Land & Plot Transactions"
          description="Practical tools designed around how residential, commercial, and township plots are evaluated in India."
        />

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PLATFORM_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-lg border border-[#E5EAE7] bg-white p-5 transition-colors hover:border-[#08745B]/50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-[#EBF5F2] text-[#08745B]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-[15px] font-semibold text-[#18231F]">{feature.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6B7771]">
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
