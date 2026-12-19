import { useState, type FormEvent } from 'react';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { DEMO_MODE } from '@/config/demoMode';
import {
  extractApiErrorMessage,
  leadLiveApi,
} from '@/services/dashboardApiService';
import type { PropertyListing } from '@/types/property';

interface ContactProtectedModalProps {
  listing: PropertyListing | null;
  onClose: () => void;
}

export function ContactProtectedModal({ listing, onClose }: ContactProtectedModalProps) {
  const { user } = useAuth();
  const [buyerName, setBuyerName] = useState(user?.fullName ?? '');
  const [buyerPhone, setBuyerPhone] = useState(user?.mobile ?? '');
  const [buyerEmail, setBuyerEmail] = useState(user?.email ?? '');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!listing) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (DEMO_MODE) {
      setSubmitted(true);
      return;
    }

    const digits = buyerPhone.replace(/\D/g, '');
    if (digits.length !== 10) {
      setErrorMsg('Enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      await leadLiveApi.submitEnquiry({
        propertyId: listing.id,
        buyerName: buyerName.trim(),
        buyerPhone: digits,
        buyerEmail: buyerEmail.trim() || undefined,
        message: preferredDate
          ? `${message.trim() || 'Interested in site visit'} (Preferred visit: ${preferredDate})`
          : message.trim() || `Interested in ${listing.referenceNumber} (${listing.locality})`,
        consentGranted: true,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, 'Unable to send enquiry.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setErrorMsg(null);
    setPreferredDate('');
    setMessage('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contact seller enquiry"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-[#E5EAE7] bg-white p-6 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#EBF5F2] text-[#08745B]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[#18231F]">
                Contact {listing.seller.name} ({listing.sellerType})
              </h2>
              <p className="line-clamp-1 text-xs text-[#6B7771]">{listing.title}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close contact dialog"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7] text-[#6B7771]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="mt-5 rounded-md border border-emerald-200 bg-[#EBF5F2] p-4 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-[#08745B]" aria-hidden="true" />
            <h3 className="mt-2 text-sm font-bold text-[#18231F]">
              {DEMO_MODE ? 'Demo Enquiry Recorded' : 'Enquiry Sent Successfully'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#6B7771]">
              {DEMO_MODE
                ? `In production, this submits a buyer enquiry to ${listing.seller.name} and triggers OTP-verified contact unlock. No real phone numbers or messages are sent in Demo Mode.`
                : `Your enquiry has been shared with ${listing.seller.name}. You can track updates inside your Buyer Dashboard.`}
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-4 cursor-pointer rounded-md bg-[#08745B] px-4 py-2 text-xs font-semibold text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="mt-4 space-y-3">
            <p className="rounded bg-[#F5F7F6] px-3 py-2 text-[11px] text-[#6B7771]">
              Seller phone numbers remain protected. Submit an enquiry or site-visit request below.
            </p>

            {errorMsg && (
              <p className="rounded bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                {errorMsg}
              </p>
            )}

            <div>
              <label htmlFor="demo-buyer-name" className="mb-1 block text-xs font-medium text-[#18231F]">
                Your Name
              </label>
              <input
                id="demo-buyer-name"
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Enter your name"
                className="h-9 w-full rounded-md border border-[#E5EAE7] px-3 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="demo-buyer-phone" className="mb-1 block text-xs font-medium text-[#18231F]">
                Mobile Number
              </label>
              <input
                id="demo-buyer-phone"
                type="tel"
                maxLength={10}
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit mobile number"
                className="h-9 w-full rounded-md border border-[#E5EAE7] px-3 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="demo-buyer-email" className="mb-1 block text-xs font-medium text-[#18231F]">
                Email Address (Optional)
              </label>
              <input
                id="demo-buyer-email"
                type="email"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="name@example.com"
                className="h-9 w-full rounded-md border border-[#E5EAE7] px-3 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="demo-visit-date" className="mb-1 block text-xs font-medium text-[#18231F]">
                Preferred Site Visit Date (Optional)
              </label>
              <input
                id="demo-visit-date"
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="h-9 w-full rounded-md border border-[#E5EAE7] px-3 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="demo-message" className="mb-1 block text-xs font-medium text-[#18231F]">
                Message
              </label>
              <textarea
                id="demo-message"
                rows={2}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={`Interested in ${listing.referenceNumber} (${listing.locality})`}
                className="w-full rounded-md border border-[#E5EAE7] p-2.5 text-sm focus:border-[#08745B] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="cursor-pointer rounded-md border border-[#E5EAE7] px-4 py-2 text-xs font-semibold text-[#18231F]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer rounded-md bg-[#08745B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123C32] disabled:opacity-60"
              >
                {submitting ? 'Sending...' : DEMO_MODE ? 'Send Demo Enquiry' : 'Send Enquiry'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
