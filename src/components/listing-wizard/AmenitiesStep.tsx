import { useState } from 'react';
import { Check, Plus, Sparkles, X } from 'lucide-react';
import {
  NEARBY_FACILITIES_OPTIONS,
  PLOT_FEATURES_OPTIONS,
  type PropertyListingFormValues,
} from '@/features/listing-wizard/listingFormTypes';
import { cn } from '@/utils/cn';

interface AmenitiesStepProps {
  values: PropertyListingFormValues;
  onChange: <K extends keyof PropertyListingFormValues>(
    field: K,
    value: PropertyListingFormValues[K],
  ) => void;
}

export function AmenitiesStep({ values, onChange }: AmenitiesStepProps) {
  const [customInput, setCustomInput] = useState('');

  const toggleItem = (
    field: 'plotFeatures' | 'nearbyFacilities',
    item: string,
  ) => {
    const current = values[field];
    const next = current.includes(item)
      ? current.filter((x) => x !== item)
      : [...current, item];
    onChange(field, next);
  };

  const handleAddCustom = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    if (!values.customAmenities.includes(trimmed)) {
      onChange('customAmenities', [...values.customAmenities, trimmed]);
    }
    setCustomInput('');
  };

  return (
    <div className="space-y-6">
      {/* Plot Features (20) */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#18231F]">
              Plot &amp; Township Features ({values.plotFeatures.length} selected)
            </h3>
            <p className="text-xs text-[#6B7771]">
              Select infrastructure, utilities, and approvals available on this plot.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange('plotFeatures', [
                'Gated Community',
                '24x7 Security',
                'Boundary Wall',
                'Internal Blacktop / Concrete Road',
                'Street Lights',
                'Drainage System',
                'Water Supply',
                'Electricity Connection',
                'Park / Green Area',
              ])
            }
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#08745B]/40 bg-[#EBF5F2] px-2.5 py-1 text-xs font-semibold text-[#08745B] hover:border-[#08745B]"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Select Township Essentials</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {PLOT_FEATURES_OPTIONS.map((feature) => {
            const active = values.plotFeatures.includes(feature);
            return (
              <button
                key={feature}
                type="button"
                onClick={() => toggleItem('plotFeatures', feature)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors',
                  active
                    ? 'border-[#08745B] bg-[#EBF5F2] font-semibold text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F] hover:border-[#08745B]/50',
                )}
              >
                <span>{feature}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Nearby Facilities (14) */}
      <div>
        <div className="mb-3">
          <h3 className="text-sm font-bold text-[#18231F]">
            Nearby Facilities ({values.nearbyFacilities.length} selected)
          </h3>
          <p className="text-xs text-[#6B7771]">
            Highlight transit hubs, schools, hospitals, and daily conveniences nearby.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {NEARBY_FACILITIES_OPTIONS.map((facility) => {
            const active = values.nearbyFacilities.includes(facility);
            return (
              <button
                key={facility}
                type="button"
                onClick={() => toggleItem('nearbyFacilities', facility)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors',
                  active
                    ? 'border-[#08745B] bg-[#EBF5F2] font-semibold text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F] hover:border-[#08745B]/50',
                )}
              >
                <span>{facility}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Amenities */}
      <div className="rounded-lg border border-[#E5EAE7] bg-[#F5F7F6] p-4">
        <label
          htmlFor="wizard-custom-amenity"
          className="mb-1.5 block text-xs font-bold text-[#18231F]"
        >
          Custom Amenities &amp; Plot Advantages (Optional)
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="wizard-custom-amenity"
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddCustom();
              }
            }}
            placeholder="e.g., Borewell Installed, Corner Tree-lined View, 3-Phase Connection"
            className="flex-1 rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-xs text-[#18231F] outline-none focus:border-[#08745B] sm:text-sm"
          />
          <button
            type="button"
            onClick={handleAddCustom}
            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md bg-[#08745B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123C32]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Amenity</span>
          </button>
        </div>

        {values.customAmenities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {values.customAmenities.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#08745B]/30 bg-white px-3 py-1 text-xs font-semibold text-[#18231F]"
              >
                <span>{item}</span>
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      'customAmenities',
                      values.customAmenities.filter((x) => x !== item),
                    )
                  }
                  aria-label={`Remove ${item}`}
                  className="cursor-pointer text-[#6B7771] hover:text-rose-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
