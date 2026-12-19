import { useState, type FormEvent } from 'react';
import { AlertCircle, Check, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { DEMO_MODE } from '@/config/demoMode';
import { JAIPUR_POPULAR_LOCALITIES } from '@/data/searchOptions';
import { AuthLayout } from '@/layouts/AuthLayout';
import { authLiveApi, extractApiErrorMessage } from '@/services/dashboardApiService';
import type { PublicRegisterRole } from '@/types/auth';
import { ROLE_DASHBOARD_PATH } from '@/types/user';
import { cn } from '@/utils/cn';

const ACCOUNT_TYPE_CARDS: readonly {
  role: PublicRegisterRole;
  title: string;
  desc: string;
}[] = [
  { role: 'BUYER', title: 'Buyer', desc: 'Search & shortlist plots' },
  { role: 'OWNER', title: 'Property Owner', desc: 'List your own land' },
  { role: 'DEALER', title: 'Dealer', desc: 'Manage & latch inventory' },
  { role: 'BUILDER', title: 'Builder / Developer', desc: 'Townships & plot layouts' },
] as const;

export function RegisterPage() {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'form' | 'demo-otp' | 'success'>('form');
  const [accountType, setAccountType] = useState<PublicRegisterRole>('BUYER');

  // Personal info
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Buyer fields
  const [buyerCity, setBuyerCity] = useState('Jaipur');
  const [buyerLocations, setBuyerLocations] = useState<string[]>(['Jagatpura']);
  const [buyerBudget, setBuyerBudget] = useState('₹40 Lakh – ₹90 Lakh');
  const [buyerCategory, setBuyerCategory] = useState('Residential');
  const [buyerArea, setBuyerArea] = useState('150 – 250 Sq. Yd.');
  const [buyerTimeline, setBuyerTimeline] = useState('Within 3 Months');

  // Owner fields
  const [ownershipType, setOwnershipType] = useState('Freehold Individual Owner');
  const [ownerCity, setOwnerCity] = useState('Jaipur');
  const [ownerPlotCount, setOwnerPlotCount] = useState('1');

  // Dealer fields
  const [agencyName, setAgencyName] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [dealerLocations, setDealerLocations] = useState('Jagatpura, Ajmer Road');
  const [dealerExperience, setDealerExperience] = useState('5');
  const [dealerGstin, setDealerGstin] = useState('');

  // Builder fields
  const [companyName, setCompanyName] = useState('');
  const [developerProfile, setDeveloperProfile] = useState('');
  const [registeredOffice, setRegisteredOffice] = useState('');
  const [projectCount, setProjectCount] = useState('2');
  const [reraDetails, setReraDetails] = useState('');

  // Consent & Demo OTP
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [demoOtpInput, setDemoOtpInput] = useState('');
  const [liveOtpHint, setLiveOtpHint] = useState<string | null>(null);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registeredRole, setRegisteredRole] = useState<PublicRegisterRole>('BUYER');

  const passwordChecks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const isPasswordStrong =
    passwordChecks.length &&
    passwordChecks.upper &&
    passwordChecks.number &&
    passwordChecks.special;

  const validateBeforeOtp = (): string | null => {
    if (fullName.trim().length < 2) return 'Please enter your full name.';
    if (mobile.replace(/\D/g, '').length !== 10) {
      return 'Please enter a valid 10-digit mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!isPasswordStrong) {
      return 'Password must be at least 8 characters with uppercase, number, and special character.';
    }
    if (password !== confirmPassword) {
      return 'Password and Confirm password do not match.';
    }
    if (accountType === 'DEALER' && (!agencyName.trim() || !businessAddress.trim())) {
      return 'Please provide your agency name and business address.';
    }
    if (accountType === 'BUILDER' && (!companyName.trim() || !registeredOffice.trim())) {
      return 'Please provide your company name and registered office address.';
    }
    if (!termsAccepted || !privacyAccepted) {
      return 'Please accept the Terms and Conditions and Privacy Policy consent.';
    }
    return null;
  };

  const handleProceedToDemoOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationError = validateBeforeOtp();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }
    setErrorMsg(null);
    if (DEMO_MODE) {
      setDemoOtpInput('123456');
      setStep('demo-otp');
      return;
    }

    setSendingOtp(true);
    try {
      const otpRes = await authLiveApi.sendOtp(mobile.replace(/\D/g, ''), 'register');
      setLiveOtpHint(otpRes.devOtpPreview ?? null);
      setDemoOtpInput(otpRes.devOtpPreview ?? '');
      setStep('demo-otp');
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Unable to send OTP right now.'));
    } finally {
      setSendingOtp(false);
    }
  };

  const handleConfirmDemoOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (DEMO_MODE && demoOtpInput.trim() !== '123456') {
      setErrorMsg('Enter the simulated demo verification code: 123456');
      return;
    }
    if (!DEMO_MODE && demoOtpInput.trim().length !== 6) {
      setErrorMsg('Enter the 6-digit OTP sent to your mobile number.');
      return;
    }

    setErrorMsg(null);
    try {
      let verificationToken: string | undefined;
      if (!DEMO_MODE) {
        const verifyRes = await authLiveApi.verifyOtp(
          mobile.replace(/\D/g, ''),
          'register',
          demoOtpInput.trim(),
        );
        verificationToken = verifyRes.verificationToken;
      }

      const created = await register({
        fullName,
        mobile: mobile.replace(/\D/g, ''),
        email,
        password,
        role: accountType,
        ...(verificationToken ? { verificationToken } : {}),
        buyerDetails:
          accountType === 'BUYER'
            ? {
                preferredCity: buyerCity,
                preferredLocations: buyerLocations,
                budgetRange: buyerBudget,
                preferredPlotCategory: buyerCategory,
                preferredPlotArea: buyerArea,
                buyingTimeline: buyerTimeline,
              }
            : undefined,
        ownerDetails:
          accountType === 'OWNER'
            ? {
                ownershipType,
                city: ownerCity,
                propertiesToListCount: Math.max(1, Number(ownerPlotCount) || 1),
              }
            : undefined,
        dealerDetails:
          accountType === 'DEALER'
            ? {
                agencyName: agencyName.trim(),
                businessAddress: businessAddress.trim(),
                operatingLocations: dealerLocations
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
                experienceYears: Math.max(0, Number(dealerExperience) || 0),
                gstin: dealerGstin.trim() || undefined,
              }
            : undefined,
        builderDetails:
          accountType === 'BUILDER'
            ? {
                companyName: companyName.trim(),
                developerProfile: developerProfile.trim() || 'Plotted Township Developer',
                registeredOffice: registeredOffice.trim(),
                projectCount: Math.max(1, Number(projectCount) || 1),
                reraDetails: reraDetails.trim() || undefined,
              }
            : undefined,
      });

      setRegisteredRole(created.role as PublicRegisterRole);
      setStep('success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Registration failed.');
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Register as a Buyer, Property Owner, Dealer, or Builder / Developer."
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

      {step === 'form' && (
        <form onSubmit={(e) => void handleProceedToDemoOtp(e)} className="space-y-5">
          {/* Account Type Selector (Super Admin excluded) */}
          <div>
            <p className="mb-2 text-xs font-semibold tracking-wider text-[#18231F] uppercase">
              Account Type
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ACCOUNT_TYPE_CARDS.map((card) => {
                const active = accountType === card.role;
                return (
                  <button
                    key={card.role}
                    type="button"
                    onClick={() => setAccountType(card.role)}
                    className={cn(
                      'cursor-pointer rounded-md border p-3 text-left transition-colors',
                      active
                        ? 'border-[#08745B] bg-[#EBF5F2]'
                        : 'border-[#E5EAE7] bg-white hover:border-[#08745B]/50',
                    )}
                  >
                    <p
                      className={cn(
                        'text-xs font-bold',
                        active ? 'text-[#08745B]' : 'text-[#18231F]',
                      )}
                    >
                      {card.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#6B7771]">{card.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal Info */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-[#18231F]">
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g., Rohit Sharma"
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-mobile" className="mb-1 block text-xs font-semibold text-[#18231F]">
                Mobile Number
              </label>
              <input
                id="reg-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile"
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-[#18231F]">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1 block text-xs font-semibold text-[#18231F]"
              >
                Password
              </label>
              <div className="flex h-10 items-center rounded-md border border-[#E5EAE7] px-3 focus-within:border-[#08745B]">
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Strong password"
                  className="h-full w-full bg-transparent text-sm focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                  className="cursor-pointer text-[#6B7771]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-confirm-password"
                className="mb-1 block text-xs font-semibold text-[#18231F]"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>
          </div>

          {/* Password Requirements */}
          <div className="grid grid-cols-2 gap-1.5 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-3 text-[11px]">
            {[
              ['8+ characters', passwordChecks.length],
              ['1 uppercase letter', passwordChecks.upper],
              ['1 number', passwordChecks.number],
              ['1 special character', passwordChecks.special],
            ].map(([label, ok]) => (
              <div
                key={String(label)}
                className={cn(
                  'flex items-center gap-1.5',
                  ok ? 'font-semibold text-[#08745B]' : 'text-[#6B7771]',
                )}
              >
                <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{String(label)}</span>
              </div>
            ))}
          </div>

          {/* Role-Specific Fields */}
          <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4">
            <p className="mb-3 text-xs font-bold tracking-wider text-[#08745B] uppercase">
              {accountType} Details
            </p>

            {accountType === 'BUYER' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Preferred City
                  </label>
                  <input
                    type="text"
                    value={buyerCity}
                    onChange={(e) => setBuyerCity(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Budget Range
                  </label>
                  <select
                    value={buyerBudget}
                    onChange={(e) => setBuyerBudget(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  >
                    <option>Under ₹25 Lakh</option>
                    <option>₹25 Lakh – ₹50 Lakh</option>
                    <option>₹40 Lakh – ₹90 Lakh</option>
                    <option>₹1 Cr &amp; Above</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Preferred Plot Category
                  </label>
                  <select
                    value={buyerCategory}
                    onChange={(e) => setBuyerCategory(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  >
                    <option>Residential</option>
                    <option>Commercial</option>
                    <option>Agricultural</option>
                    <option>Industrial</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Preferred Plot Area
                  </label>
                  <input
                    type="text"
                    value={buyerArea}
                    onChange={(e) => setBuyerArea(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Buying Timeline
                  </label>
                  <select
                    value={buyerTimeline}
                    onChange={(e) => setBuyerTimeline(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  >
                    <option>Immediate (0–1 Month)</option>
                    <option>Within 3 Months</option>
                    <option>3–6 Months</option>
                    <option>Exploring Market</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Preferred Localities
                  </label>
                  <select
                    value={buyerLocations[0] ?? 'Jagatpura'}
                    onChange={(e) => setBuyerLocations([e.target.value])}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  >
                    {JAIPUR_POPULAR_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {accountType === 'OWNER' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Ownership Type
                  </label>
                  <select
                    value={ownershipType}
                    onChange={(e) => setOwnershipType(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  >
                    <option>Freehold Individual Owner</option>
                    <option>Joint Family Owner</option>
                    <option>Power of Attorney</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">City</label>
                  <input
                    type="text"
                    value={ownerCity}
                    onChange={(e) => setOwnerCity(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Properties to List
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={ownerPlotCount}
                    onChange={(e) => setOwnerPlotCount(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
              </div>
            )}

            {accountType === 'DEALER' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Agency / Business Name
                  </label>
                  <input
                    type="text"
                    required
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    placeholder="e.g., Aravalli Estates"
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={dealerExperience}
                    onChange={(e) => setDealerExperience(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Business Address
                  </label>
                  <input
                    type="text"
                    required
                    value={businessAddress}
                    onChange={(e) => setBusinessAddress(e.target.value)}
                    placeholder="Office address in Jaipur"
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Operating Locations
                  </label>
                  <input
                    type="text"
                    value={dealerLocations}
                    onChange={(e) => setDealerLocations(e.target.value)}
                    placeholder="Comma-separated"
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    GSTIN (Optional)
                  </label>
                  <input
                    type="text"
                    value={dealerGstin}
                    onChange={(e) => setDealerGstin(e.target.value)}
                    placeholder="Optional"
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
              </div>
            )}

            {accountType === 'BUILDER' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Company Name
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g., Jaipur Horizon Infra"
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Project Count
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={projectCount}
                    onChange={(e) => setProjectCount(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Registered Office
                  </label>
                  <input
                    type="text"
                    required
                    value={registeredOffice}
                    onChange={(e) => setRegisteredOffice(e.target.value)}
                    placeholder="Corporate office address"
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    Developer Profile
                  </label>
                  <input
                    type="text"
                    value={developerProfile}
                    onChange={(e) => setDeveloperProfile(e.target.value)}
                    placeholder="Residential & commercial townships"
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#18231F]">
                    RERA Details (Where Applicable)
                  </label>
                  <input
                    type="text"
                    value={reraDetails}
                    onChange={(e) => setReraDetails(e.target.value)}
                    placeholder="Optional demo RERA ref"
                    className="h-9 w-full rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 text-xs text-[#18231F]">
            <label className="flex cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(e) => setTermsAccepted(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded accent-[#08745B]"
              />
              <span>I agree to the Plot Marketplace Terms and Conditions.</span>
            </label>
            <label className="flex cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={privacyAccepted}
                onChange={(e) => setPrivacyAccepted(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 rounded accent-[#08745B]"
              />
              <span>I consent to the Privacy Policy for demo session presentation.</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={sendingOtp}
            className="h-11 w-full cursor-pointer rounded-md bg-[#08745B] text-sm font-semibold text-white transition-colors hover:bg-[#123C32] disabled:opacity-60"
          >
            {sendingOtp
              ? 'Sending OTP...'
              : DEMO_MODE
                ? 'Continue to Demo Verification'
                : 'Send Mobile OTP & Verify'}
          </button>

          <p className="text-center text-xs text-[#6B7771]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#08745B] hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      )}

      {step === 'demo-otp' && (
        <form onSubmit={(e) => void handleConfirmDemoOtp(e)} className="space-y-4">
          <div className="rounded-md border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
            <p className="font-bold">
              {DEMO_MODE
                ? 'DEMO VERIFICATION – Simulated OTP Step'
                : 'Mobile OTP Verification'}
            </p>
            <p className="mt-1">
              {DEMO_MODE ? (
                <>
                  No real SMS has been sent. Enter the simulated verification code{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-bold">123456</code> to
                  complete demo registration for +91 {mobile}.
                </>
              ) : (
                <>
                  Enter the 6-digit OTP dispatched to +91 {mobile}.
                  {liveOtpHint && (
                    <>
                      {' '}
                      Dev OTP Preview:{' '}
                      <code className="rounded bg-white px-1.5 py-0.5 font-bold">{liveOtpHint}</code>
                    </>
                  )}
                </>
              )}
            </p>
          </div>

          <div>
            <label htmlFor="demo-otp-input" className="mb-1.5 block text-xs font-semibold text-[#18231F]">
              Simulated Demo OTP Code
            </label>
            <input
              id="demo-otp-input"
              type="text"
              maxLength={6}
              value={demoOtpInput}
              onChange={(e) => setDemoOtpInput(e.target.value)}
              className="h-11 w-full rounded-md border border-[#E5EAE7] px-3 text-center text-lg font-bold tracking-[0.3em] focus:border-[#08745B] focus:outline-none"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep('form')}
              className="h-11 flex-1 cursor-pointer rounded-md border border-[#E5EAE7] text-sm font-semibold text-[#18231F]"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="h-11 flex-1 cursor-pointer rounded-md bg-[#08745B] text-sm font-semibold text-white hover:bg-[#123C32] disabled:opacity-60"
            >
              {isLoading ? 'Verifying...' : 'Verify & Create Account'}
            </button>
          </div>
        </form>
      )}

      {step === 'success' && (
        <div className="py-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EBF5F2] text-[#08745B]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="mt-4 text-lg font-bold text-[#18231F]">
            Demo Registration Complete
          </h3>
          <p className="mt-2 text-sm text-[#6B7771]">
            Welcome, <span className="font-semibold text-[#18231F]">{fullName}</span>! Your
            simulated {registeredRole} account is active.
          </p>
          <div className="mt-3 inline-flex items-center gap-1.5 rounded bg-[#F5F7F6] px-3 py-1 text-xs text-[#6B7771]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#08745B]" aria-hidden="true" />
            <span>Demo Session Active (Frontend Prototype)</span>
          </div>

          <button
            type="button"
            onClick={() => navigate(ROLE_DASHBOARD_PATH[registeredRole], { replace: true })}
            className="mt-6 h-11 w-full cursor-pointer rounded-md bg-[#08745B] text-sm font-semibold text-white hover:bg-[#123C32]"
          >
            Go to {registeredRole} Dashboard
          </button>
        </div>
      )}
    </AuthLayout>
  );
}
