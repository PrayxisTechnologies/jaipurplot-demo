import { useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff, KeyRound, Lock, Phone, ShieldAlert } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { DEMO_MODE } from '@/config/demoMode';
import { DEMO_USERS, type DemoAccountPreset } from '@/data/demoUsers';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ROLE_DASHBOARD_PATH, ROLE_DISPLAY_LABEL } from '@/types/user';

export function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const performLogin = async (targetMobile: string, targetPassword: string) => {
    setErrorMsg(null);

    const digits = targetMobile.replace(/\D/g, '');
    if (digits.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (!targetPassword) {
      setErrorMsg('Please enter your password.');
      return;
    }

    try {
      const signedInUser = await login({
        mobile: digits,
        password: targetPassword,
        rememberMe,
      });

      const defaultDest = ROLE_DASHBOARD_PATH[signedInUser.role];
      const safeFrom =
        fromPath &&
        !fromPath.startsWith('/login') &&
        !fromPath.startsWith('/register') &&
        fromPath.startsWith(defaultDest)
          ? fromPath
          : defaultDest;

      navigate(safeFrom, { replace: true });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await performLogin(mobile, password);
  };

  const handleDemoLogin = async (preset: DemoAccountPreset) => {
    setMobile(preset.mobile);
    setPassword(preset.passwordHint);
    await performLogin(preset.mobile, preset.passwordHint);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your mobile number and password to access your Plot Marketplace dashboard."
    >
      {errorMsg && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <label htmlFor="login-mobile" className="mb-1.5 block text-xs font-semibold text-[#18231F]">
            Mobile Number
          </label>
          <div className="flex h-11 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 focus-within:border-[#08745B] focus-within:bg-white">
            <Phone className="h-4 w-4 shrink-0 text-[#6B7771]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#6B7771]">+91</span>
            <input
              id="login-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit mobile number"
              className="h-full w-full bg-transparent text-sm font-medium text-[#18231F] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Password
          </label>
          <div className="flex h-11 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 focus-within:border-[#08745B] focus-within:bg-white">
            <Lock className="h-4 w-4 shrink-0 text-[#6B7771]" aria-hidden="true" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="h-full w-full bg-transparent text-sm font-medium text-[#18231F] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="cursor-pointer text-[#6B7771] hover:text-[#18231F]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-[#18231F]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-[#08745B]"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={() => setShowForgotInfo((prev) => !prev)}
            className="cursor-pointer font-semibold text-[#08745B] hover:underline"
          >
            Forgot password?
          </button>
        </div>

        {showForgotInfo && (
          <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-3 text-xs text-[#6B7771]">
            Password reset via SMS/Email OTP will connect in the backend authentication phase. For
            now, use any Demo Account button below to test role dashboards.
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="h-11 w-full cursor-pointer rounded-md bg-[#08745B] text-sm font-semibold text-white transition-colors hover:bg-[#123C32] disabled:opacity-60"
        >
          {isLoading ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-[#6B7771]">
        New to Plot Marketplace?{' '}
        <Link to="/register" className="font-semibold text-[#08745B] hover:underline">
          Create an account
        </Link>
      </p>

      {DEMO_MODE && (
        <div className="mt-6 rounded-lg border border-[#E5EAE7] bg-[#F5F7F6] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#18231F] uppercase">
            <KeyRound className="h-3.5 w-3.5 text-[#08745B]" aria-hidden="true" />
            <span>Continue as Demo User</span>
          </div>
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
            Mock Auth Only
          </span>
        </div>

        <p className="mt-1.5 flex items-start gap-1.5 text-[11px] leading-snug text-[#6B7771]">
          <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
          <span>
            Development-only mock credentials for client presentation. Real production RBAC &amp;
            JWT auth must run on the Express backend.
          </span>
        </p>

        <div className="mt-3 space-y-2">
          {DEMO_USERS.map((preset) => (
            <div
              key={preset.role}
              className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5EAE7] bg-white px-3 py-2"
            >
              <div className="text-xs">
                <p className="font-semibold text-[#18231F]">
                  {ROLE_DISPLAY_LABEL[preset.role]}
                </p>
                <p className="text-[11px] text-[#6B7771]">
                  Mobile: <code className="font-semibold">{preset.mobile}</code> · Pass:{' '}
                  <code className="font-semibold">{preset.passwordHint}</code>
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleDemoLogin(preset)}
                className="cursor-pointer rounded-md border border-[#08745B] bg-[#EBF5F2] px-3 py-1.5 text-xs font-semibold text-[#08745B] transition-colors hover:bg-[#08745B] hover:text-white"
              >
                {preset.label}
              </button>
            </div>
          ))}
        </div>
        </div>
      )}
    </AuthLayout>
  );
}
