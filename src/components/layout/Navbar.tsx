import { useState } from 'react';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { ROLE_DASHBOARD_PATH, ROLE_DISPLAY_LABEL } from '@/types/user';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { label: 'Buy Plots', to: '/plots/search' },
  { label: 'New Projects', to: '/plots/search?tab=projects&listingType=township' },
  { label: 'Explore Locations', to: '/#explore-locations' },
  { label: 'Interactive Layouts', to: '/#interactive-layout' },
] as const;

export function BrandMark({ dark = false }: { dark?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 focus:outline-none">
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="6" fill="#08745B" />
        <path
          d="M7 10.5H15V17.5H7V10.5Z"
          stroke="white"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M17 8.5H25V15.5H17V8.5Z"
          stroke="#A7F3D0"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M7 19.5H25V23.5H7V19.5Z"
          stroke="white"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={cn(
          'text-[17px] font-bold tracking-tight',
          dark ? 'text-white' : 'text-[#18231F]',
        )}
      >
        Plot Marketplace
      </span>
    </Link>
  );
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const dashboardPath = user ? ROLE_DASHBOARD_PATH[user.role] : '/login';
  const postPropertyTarget =
    user && (user.role === 'OWNER' || user.role === 'DEALER' || user.role === 'BUILDER')
      ? dashboardPath
      : '/login';

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5EAE7] bg-white">
      <div className="mx-auto flex h-15 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandMark />

        <nav aria-label="Primary navigation" className="hidden items-center gap-4 lg:flex xl:gap-7">
          {NAV_ITEMS.map((item) => {
            const isSearchRoute =
              item.to === '/plots/search' && location.pathname === '/plots/search';

            return item.to.startsWith('/#') ? (
              <a
                key={item.label}
                href={item.to}
                className="text-sm font-medium whitespace-nowrap text-[#18231F] transition-colors hover:text-[#08745B]"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.label}
                to={item.to}
                className={cn(
                  'text-sm font-medium whitespace-nowrap transition-colors hover:text-[#08745B]',
                  isSearchRoute ? 'font-semibold text-[#08745B]' : 'text-[#18231F]',
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex xl:gap-3">
          {isAuthenticated && user ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#08745B] bg-[#EBF5F2] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#08745B] hover:bg-[#08745B] hover:text-white"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{ROLE_DISPLAY_LABEL[user.role]} Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  void logout().then(() => navigate('/login'));
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[#E5EAE7] px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-[#18231F] hover:border-rose-300 hover:text-rose-700"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-2 py-1.5 text-sm font-medium whitespace-nowrap text-[#18231F] transition-colors hover:text-[#08745B]"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md border border-[#E5EAE7] bg-white px-3 py-1.5 text-sm font-medium whitespace-nowrap text-[#18231F] transition-colors hover:border-[#08745B] hover:text-[#08745B]"
              >
                Register
              </Link>
              <Link
                to={postPropertyTarget}
                className="inline-flex items-center gap-2 rounded-md bg-[#08745B] px-3.5 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#123C32] xl:px-4"
              >
                <span>Post Property</span>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E5EAE7] text-[#18231F] hover:bg-[#F5F7F6] lg:hidden"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#E5EAE7] bg-white px-4 pt-3 pb-5 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#E5EAE7]">
            {NAV_ITEMS.map((item) =>
              item.to.startsWith('/#') ? (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-sm font-medium text-[#18231F] hover:text-[#08745B]"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-sm font-medium text-[#18231F] hover:text-[#08745B]"
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {isAuthenticated && user ? (
              <>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="col-span-2 inline-flex items-center justify-center rounded-md bg-[#08745B] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Go to {ROLE_DISPLAY_LABEL[user.role]} Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void logout().then(() => navigate('/login'));
                  }}
                  className="col-span-2 inline-flex cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7] px-3 py-2 text-sm font-semibold text-[#18231F]"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center rounded-md border border-[#E5EAE7] px-3 py-2 text-sm font-medium text-[#18231F]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center justify-center rounded-md border border-[#E5EAE7] px-3 py-2 text-sm font-medium text-[#08745B]"
                >
                  Register
                </Link>
                <Link
                  to={postPropertyTarget}
                  onClick={() => setMobileMenuOpen(false)}
                  className="col-span-2 inline-flex items-center justify-center rounded-md bg-[#08745B] px-4 py-2.5 text-sm font-semibold text-white"
                >
                  Post Property
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
