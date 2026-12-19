import { IndianRupee } from 'lucide-react';
import type { PropertyListingFormValues } from '@/features/listing-wizard/listingFormTypes';
import {
  calculatePricePerUnit,
  formatIndianCurrency,
  formatShortIndianPrice,
} from '@/features/listing-wizard/listingValidation';
import { cn } from '@/utils/cn';

interface PropertyPricingStepProps {
  values: PropertyListingFormValues;
  errors: Record<string, string>;
  onChange: <K extends keyof PropertyListingFormValues>(
    field: K,
    value: PropertyListingFormValues[K],
  ) => void;
}

export function PropertyPricingStep({
  values,
  errors,
  onChange,
}: PropertyPricingStepProps) {
  const totalPrice = Number(values.totalPriceInr);
  const areaNum = Number(values.plotArea);
  const pricePerUnit = calculatePricePerUnit(totalPrice, areaNum);
  const bookingAmount = Number(values.bookingAmountInr);
  const additionalCharges = Number(values.additionalChargesInr);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="wizard-total-price"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Total Asking Price (₹ INR) <span className="text-rose-600">*</span>
          </label>
          <div className="relative">
            <IndianRupee
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6B7771]"
              aria-hidden="true"
            />
            <input
              id="wizard-total-price"
              type="number"
              min="1000"
              step="any"
              value={values.totalPriceInr}
              onChange={(e) => onChange('totalPriceInr', e.target.value)}
              placeholder="e.g., 8500000"
              className={cn(
                'w-full rounded-md border py-2.5 pr-3 pl-9 text-sm font-semibold text-[#18231F] outline-none focus:border-[#08745B]',
                errors.totalPriceInr ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
              )}
            />
          </div>
          {totalPrice > 0 && (
            <p className="mt-1.5 text-xs font-semibold text-[#08745B]">
              {formatShortIndianPrice(totalPrice)} ({formatIndianCurrency(totalPrice)})
            </p>
          )}
          {errors.totalPriceInr && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.totalPriceInr}</p>
          )}
        </div>

        {/* Auto-calculated Price per Unit */}
        <div className="rounded-lg border border-[#E5EAE7] bg-[#F5F7F6] p-4">
          <p className="text-xs font-semibold text-[#6B7771]">
            Auto-Calculated Rate per {values.areaUnit}
          </p>
          <p className="mt-1 text-xl font-bold text-[#18231F]">
            {pricePerUnit > 0
              ? `${formatIndianCurrency(pricePerUnit)} / ${values.areaUnit}`
              : 'Enter area & price'}
          </p>
          <p className="mt-1 text-[11px] text-[#6B7771]">
            Calculated dynamically from {values.plotArea || '0'} {values.areaUnit} and total asking
            price.
          </p>
        </div>
      </div>

      {/* Negotiable + Booking Amount + Additional Charges */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-[#18231F]">
            Price Negotiable
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Yes', val: true },
              { label: 'No (Fixed)', val: false },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onChange('negotiable', item.val)}
                className={cn(
                  'cursor-pointer rounded-md border px-3 py-2 text-xs font-semibold',
                  values.negotiable === item.val
                    ? 'border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F]',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="wizard-booking-amount"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Booking / Token Amount (Optional, ₹)
          </label>
          <input
            id="wizard-booking-amount"
            type="number"
            min="0"
            value={values.bookingAmountInr}
            onChange={(e) => onChange('bookingAmountInr', e.target.value)}
            placeholder="e.g., 500000"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.bookingAmountInr ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {bookingAmount > 0 && (
            <p className="mt-1 text-[11px] text-[#08745B]">
              {formatShortIndianPrice(bookingAmount)}
            </p>
          )}
          {errors.bookingAmountInr && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.bookingAmountInr}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-additional-charges"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Additional Charges (PLC / Club / Dev, ₹)
          </label>
          <input
            id="wizard-additional-charges"
            type="number"
            min="0"
            value={values.additionalChargesInr}
            onChange={(e) => onChange('additionalChargesInr', e.target.value)}
            placeholder="e.g., 150000"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.additionalChargesInr ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {additionalCharges > 0 && (
            <p className="mt-1 text-[11px] text-[#08745B]">
              {formatShortIndianPrice(additionalCharges)}
            </p>
          )}
          {errors.additionalChargesInr && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.additionalChargesInr}
            </p>
          )}
        </div>
      </div>

      {/* Stamp Duty & Maintenance Charges */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="wizard-stamp-duty"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Stamp Duty / Registration Info (Optional)
          </label>
          <input
            id="wizard-stamp-duty"
            type="text"
            value={values.stampDutyInfo}
            onChange={(e) => onChange('stampDutyInfo', e.target.value)}
            placeholder="e.g., Extra as per Rajasthan govt. DLC rate"
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>

        <div>
          <label
            htmlFor="wizard-maintenance"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Maintenance Charges (Optional)
          </label>
          <input
            id="wizard-maintenance"
            type="text"
            value={values.maintenanceCharges}
            onChange={(e) => onChange('maintenanceCharges', e.target.value)}
            placeholder="e.g., ₹2,500/year colony upkeep or None"
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>
      </div>
    </div>
  );
}
