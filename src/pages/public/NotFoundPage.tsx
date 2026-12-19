import { Link } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';

export function NotFoundPage() {
  return (
    <MainLayout>
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <p className="text-xs font-semibold tracking-[0.14em] text-[#08745B] uppercase">404</p>
        <h1 className="mt-2 text-2xl font-bold text-[#18231F] sm:text-3xl">Page not found</h1>
        <p className="mt-3 text-sm text-[#6B7771]">
          The page you requested is not available yet. Return to browse plots and plotted
          developments.
        </p>
        <Link
          to="/"
          className="mt-6 rounded-md bg-[#08745B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123C32]"
        >
          Back to Plot Marketplace
        </Link>
      </div>
    </MainLayout>
  );
}
