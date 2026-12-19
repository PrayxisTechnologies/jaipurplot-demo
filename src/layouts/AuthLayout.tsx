import type { ReactNode } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/layout/Navbar';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { REFERENCE_MEDIA } from '@/data/mediaAssets';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const VALUE_POINTS = [
  'Dedicated to residential, commercial, agricultural, and industrial plots',
  'Role-specific workspaces for Buyers, Owners, Dealers, and Builders',
  'Interactive township layout previews and structured RERA/approval tracking',
] as const;

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#F5F7F6] lg:grid lg:grid-cols-12">
      {/* Left Brand & Photography Panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#123C32] p-10 text-white lg:col-span-5 lg:flex xl:p-12">
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-4">
            <BrandMark dark />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-100 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Marketplace</span>
            </Link>
          </div>

          <p className="mt-10 text-xs font-semibold tracking-[0.14em] text-emerald-300 uppercase">
            Plot &amp; Land Discovery Ecosystem
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
            Manage Plots, Townships &amp; Buyer Leads in One Place.
          </h1>

          <ul className="mt-6 space-y-3 text-sm text-emerald-50/90">
            {VALUE_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#16A085]"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 mt-8 overflow-hidden rounded-lg border border-white/15 bg-[#08745B]/30">
          <div className="aspect-[16/9] w-full">
            <ImageWithFallback
              src={REFERENCE_MEDIA.heroAerialPlot.url}
              alt={REFERENCE_MEDIA.heroAerialPlot.alt}
              loading="eager"
            />
          </div>
          <div className="border-t border-white/10 bg-[#123C32]/90 px-4 py-2.5 text-xs text-emerald-100">
            Plot Marketplace Prototype · Simulated Authentication &amp; Role Dashboards
          </div>
        </div>
      </aside>

      {/* Right Authentication Form Area */}
      <main className="flex flex-col justify-center px-4 py-8 sm:px-6 lg:col-span-7 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <BrandMark />
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#08745B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
          </div>

          <div className="rounded-lg border border-[#E5EAE7] bg-white p-6 shadow-xs sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-[#18231F]">{title}</h2>
            <p className="mt-1.5 text-sm text-[#6B7771]">{subtitle}</p>
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
