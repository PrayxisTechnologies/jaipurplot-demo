import { ShieldAlert } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { ROLE_DASHBOARD_PATH, ROLE_DISPLAY_LABEL } from '@/types/user';

export function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { attemptedPath?: string } | null;

  const dashboardPath = user ? ROLE_DASHBOARD_PATH[user.role] : '/login';

  return (
    <MainLayout>
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-rose-700">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="mt-4 text-2xl font-bold text-[#18231F]">Access Restricted</h1>
        <p className="mt-2 text-sm text-[#6B7771]">
          {user ? (
            <>
              You are currently signed in as{' '}
              <span className="font-semibold text-[#18231F]">
                {ROLE_DISPLAY_LABEL[user.role]}
              </span>{' '}
              and do not have permission to access{' '}
              <code className="rounded bg-white px-1.5 py-0.5 text-xs">
                {state?.attemptedPath ?? 'this route'}
              </code>
              .
            </>
          ) : (
            'Please sign in with an authorized account to view this dashboard.'
          )}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={dashboardPath}
            className="rounded-md bg-[#08745B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#123C32]"
          >
            {user ? 'Go to My Dashboard' : 'Login'}
          </Link>

          {user && (
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
              className="cursor-pointer rounded-md border border-[#E5EAE7] bg-white px-4 py-2 text-sm font-semibold text-[#18231F]"
            >
              Switch Account
            </button>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
