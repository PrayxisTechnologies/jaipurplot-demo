import { CheckCircle2, Search, UserCheck } from 'lucide-react';

const BUYER_STEPS = [
  {
    step: '01',
    title: 'Search plots',
    description: 'Filter by corridor, plot type, budget range, and preferred plot area.',
  },
  {
    step: '02',
    title: 'Explore property details',
    description: 'Review dimensions, road frontage, township layouts, and parcel specifications.',
  },
  {
    step: '03',
    title: 'Contact seller',
    description: 'Reach out directly to owners, dealers, or developers to arrange a site visit.',
  },
] as const;

const SELLER_STEPS = [
  {
    step: '01',
    title: 'Register',
    description: 'Create your Property Owner, Dealer, or Builder account in minutes.',
  },
  {
    step: '02',
    title: 'List your plots',
    description: 'Publish individual plot details or upload full township inventory.',
  },
  {
    step: '03',
    title: 'Receive buyer enquiries',
    description: 'Manage high-intent buyer leads and showcase availability cleanly.',
  },
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-t border-slate-200/80 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-wider text-[#0B6B53] uppercase">
            Simple Process
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
            How Plot Marketplace Works
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* For Buyers */}
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B6B53] text-white">
                <Search className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-[#172033]">For Buyers</h3>
                <p className="text-xs text-[#64748B]">Three steps to shortlist your ideal plot</p>
              </div>
            </div>

            <ol className="mt-6 space-y-5">
              {BUYER_STEPS.map((item) => (
                <li key={item.step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#0B6B53]/30 bg-white text-xs font-bold text-[#0B6B53]">
                    {item.step}
                  </span>
                  <div>
                    <h4 className="text-sm font-semibold text-[#172033]">{item.title}</h4>
                    <p className="mt-1 text-sm text-[#64748B]">{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* For Sellers */}
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#064E3B] text-white">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-[#172033]">For Sellers</h3>
                <p className="text-xs text-[#64748B]">
                  For property owners, dealers &amp; developers
                </p>
              </div>
            </div>

            <ol className="mt-6 space-y-5">
              {SELLER_STEPS.map((item) => (
                <li key={item.step} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#064E3B]/30 bg-white text-xs font-bold text-[#064E3B]">
                    {item.step}
                  </span>
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-sm font-semibold text-[#172033]">{item.title}</h4>
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" aria-hidden="true" />
                    </div>
                    <p className="mt-1 text-sm text-[#64748B]">{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
