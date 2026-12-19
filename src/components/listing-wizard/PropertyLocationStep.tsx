import { useMemo, useState } from 'react';
import { MapPin } from 'lucide-react';
import {
  LOCATION_AUTOCOMPLETE_SUGGESTIONS,
  type PropertyListingFormValues,
} from '@/features/listing-wizard/listingFormTypes';
import { cn } from '@/utils/cn';
import { PropertyMapPicker } from './PropertyMapPicker';

interface PropertyLocationStepProps {
  values: PropertyListingFormValues;
  errors: Record<string, string>;
  onChange: <K extends keyof PropertyListingFormValues>(
    field: K,
    value: PropertyListingFormValues[K],
  ) => void;
}

export function PropertyLocationStep({
  values,
  errors,
  onChange,
}: PropertyLocationStepProps) {
  const [showSuggestions, setShowSuggestions] = useState(false);

  const matchingSuggestions = useMemo(() => {
    const q = values.locality.trim().toLowerCase();
    if (!q) return LOCATION_AUTOCOMPLETE_SUGGESTIONS.slice(0, 8);
    return LOCATION_AUTOCOMPLETE_SUGGESTIONS.filter((item) =>
      item.label.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [values.locality]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label
            htmlFor="wizard-country"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Country
          </label>
          <input
            id="wizard-country"
            type="text"
            value={values.country}
            onChange={(e) => onChange('country', e.target.value)}
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>

        <div>
          <label
            htmlFor="wizard-state"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            State <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-state"
            type="text"
            value={values.state}
            onChange={(e) => onChange('state', e.target.value)}
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.state ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.state && <p className="mt-1 text-xs font-medium text-rose-600">{errors.state}</p>}
        </div>

        <div>
          <label
            htmlFor="wizard-city"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            City <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-city"
            type="text"
            value={values.city}
            onChange={(e) => onChange('city', e.target.value)}
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.city ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.city && <p className="mt-1 text-xs font-medium text-rose-600">{errors.city}</p>}
        </div>
      </div>

      {/* Locality with Autocomplete + Colony/Project Name */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="relative">
          <label
            htmlFor="wizard-locality"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Locality / Area <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-locality"
            type="text"
            value={values.locality}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => window.setTimeout(() => setShowSuggestions(false), 160)}
            onChange={(e) => {
              onChange('locality', e.target.value);
              onChange('locationConfirmed', false);
            }}
            placeholder="Search or type locality (e.g., Jagatpura, Vaishali Nagar)"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.locality ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />

          {showSuggestions && matchingSuggestions.length > 0 && (
            <div className="absolute z-20 mt-1 max-h-48 w-full overflow-y-auto rounded-md border border-[#E5EAE7] bg-white shadow-lg">
              {matchingSuggestions.map((sug) => (
                <button
                  key={sug.label}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    onChange('locality', sug.locality);
                    onChange('city', sug.city);
                    onChange('state', sug.state);
                    onChange('pincode', sug.pincode);
                    onChange('coordinates', { lat: sug.lat, lng: sug.lng });
                    onChange('locationConfirmed', false);
                    setShowSuggestions(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-left text-xs text-[#18231F] hover:bg-[#EBF5F2]"
                >
                  <span className="flex items-center gap-1.5 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-[#08745B]" aria-hidden="true" />
                    {sug.label}
                  </span>
                  <span className="text-[11px] text-[#6B7771]">{sug.pincode}</span>
                </button>
              ))}
            </div>
          )}

          {errors.locality && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.locality}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-colony"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Project / Colony Name (Optional)
          </label>
          <input
            id="wizard-colony"
            type="text"
            value={values.projectColonyName}
            onChange={(e) => onChange('projectColonyName', e.target.value)}
            placeholder="e.g., Aravalli Greens Enclave or Sector 7 Colony"
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>
      </div>

      {/* Complete Address, Pincode, Landmark */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="md:col-span-6">
          <label
            htmlFor="wizard-full-address"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Complete Address <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-full-address"
            type="text"
            value={values.fullAddress}
            onChange={(e) => {
              onChange('fullAddress', e.target.value);
              onChange('locationConfirmed', false);
            }}
            placeholder="Plot No., Sector / Block, Road Name, Colony"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.fullAddress ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.fullAddress && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.fullAddress}</p>
          )}
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="wizard-pincode"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Pincode <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-pincode"
            type="text"
            maxLength={6}
            value={values.pincode}
            onChange={(e) => onChange('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="e.g., 302017"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.pincode ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.pincode && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.pincode}</p>
          )}
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="wizard-landmark"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Nearby Landmark
          </label>
          <input
            id="wizard-landmark"
            type="text"
            value={values.nearbyLandmark}
            onChange={(e) => onChange('nearbyLandmark', e.target.value)}
            placeholder="e.g., Near Bombay Hospital"
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>
      </div>

      {/* Interactive Leaflet Map Picker */}
      <PropertyMapPicker
        coordinates={values.coordinates}
        locationConfirmed={values.locationConfirmed}
        searchContextText={[values.locality, values.city, values.state].filter(Boolean).join(', ')}
        error={errors.locationConfirmed}
        onChangeCoordinates={(coords) => {
          onChange('coordinates', coords);
          onChange('locationConfirmed', false);
        }}
        onConfirmLocation={(coords) => {
          onChange('coordinates', coords);
          onChange('locationConfirmed', true);
        }}
      />
    </div>
  );
}
