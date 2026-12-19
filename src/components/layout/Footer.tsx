import { Link } from 'react-router-dom';
import { BrandMark } from '@/components/layout/Navbar';

const FOOTER_COLUMNS = [
  {
    heading: 'Explore',
    links: [
      { label: 'Residential Plots', to: '/plots/search?city=Jaipur&category=residential' },
      { label: 'Commercial Plots', to: '/plots/search?city=Jaipur&category=commercial' },
      { label: 'Agricultural Land', to: '/plots/search?city=Jaipur&category=agricultural' },
      { label: 'New Projects', to: '/plots/search?tab=projects&listingType=township' },
    ],
  },
  {
    heading: 'Popular Locations',
    links: [
      { label: 'Jaipur', to: '/plots/search?city=Jaipur' },
      { label: 'Jagatpura', to: '/plots/search?city=Jaipur&locality=Jagatpura' },
      { label: 'Ajmer Road', to: '/plots/search?city=Jaipur&locality=Ajmer+Road' },
      { label: 'Tonk Road', to: '/plots/search?city=Jaipur&locality=Tonk+Road' },
    ],
  },
  {
    heading: 'For Sellers',
    links: [
      { label: 'Post Property', to: '/#seller-cta' },
      { label: 'Builder Solutions', to: '/#seller-cta' },
      { label: 'Dealer Solutions', to: '/#platform-features' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About Us', to: '/#platform-features' },
      { label: 'Contact', to: '/#seller-cta' },
      { label: 'Terms', to: '/#terms' },
      { label: 'Privacy Policy', to: '/#privacy' },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-[#E5EAE7] bg-[#123C32] text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandMark dark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              India&apos;s plot-only real estate marketplace for residential plots, commercial land,
              agricultural parcels, and plotted township developments.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            {FOOTER_COLUMNS.map((column) => (
              <div key={column.heading}>
                <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                  {column.heading}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.to.startsWith('/#') ? (
                        <a
                          href={link.to}
                          className="text-slate-300 transition-colors hover:text-white"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.to}
                          className="text-slate-300 transition-colors hover:text-white"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-slate-300 sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} Plot Marketplace. All rights reserved.</p>
          <p>Exclusively for plots, land parcels, and plotted developments.</p>
        </div>
      </div>
    </footer>
  );
}
