import { Building2, PlusCircle } from 'lucide-react';

export function BuildersCtaSection() {
  return (
    <section
      id="for-builders"
      className="border-t border-slate-200/80 bg-[#064E3B] py-16 text-white sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-emerald-700/60 bg-[#0B6B53] p-8 shadow-md sm:p-12 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#064E3B]/80 px-3 py-1 text-xs font-semibold text-emerald-200">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              For Owners, Dealers &amp; Builders
            </span>
            <h2 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Have Plots to Sell?
            </h2>
            <p className="mt-3 text-base leading-relaxed text-emerald-50/90">
              Showcase your property inventory, manage your projects and connect with potential
              buyers.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#064E3B] shadow-xs transition-colors hover:bg-emerald-50"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>List Your Property</span>
            </a>
            <a
              href="#interactive-layout"
              className="inline-flex items-center justify-center rounded-lg border border-emerald-300/60 bg-[#064E3B]/40 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#064E3B]"
            >
              Explore Builder Solutions
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
