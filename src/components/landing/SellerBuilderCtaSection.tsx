import { Link } from 'react-router-dom';
import { ImageWithFallback } from '@/components/ui/ImageWithFallback';
import { REFERENCE_MEDIA } from '@/data/mediaAssets';

export function SellerBuilderCtaSection() {
  return (
    <section id="seller-cta" className="border-t border-[#E5EAE7] bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center overflow-hidden rounded-lg border border-[#E5EAE7] bg-[#F5F7F6] lg:grid-cols-12">
          <div className="p-6 sm:p-10 lg:col-span-7">
            <p className="text-xs font-semibold tracking-[0.12em] text-[#08745B] uppercase">
              For Owners, Dealers &amp; Builders
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#18231F] sm:text-3xl">
              Have Land or Plots to Sell?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6B7771] sm:text-base">
              List individual plots, showcase entire township projects and manage your property
              inventory through one platform.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-md bg-[#08745B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123C32]"
              >
                Post a Property
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center rounded-md border border-[#08745B] bg-white px-5 py-2.5 text-sm font-semibold text-[#08745B] transition-colors hover:bg-[#EBF5F2]"
              >
                List a Township Project
              </Link>
            </div>
          </div>

          <div className="aspect-[16/10] w-full bg-[#E5EAE7] lg:col-span-5 lg:aspect-auto lg:h-full lg:min-h-[290px]">
            <ImageWithFallback
              src={REFERENCE_MEDIA.plottedDevelopmentThree.url}
              alt={REFERENCE_MEDIA.plottedDevelopmentThree.alt}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
