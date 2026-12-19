import { DEMO_PROJECTS } from '@/data/demoProjects';
import {
  WIZARD_AREA_UNIT_OPTIONS,
  WIZARD_AVAILABILITY_OPTIONS,
  WIZARD_CATEGORY_OPTIONS,
  WIZARD_FACING_OPTIONS,
  WIZARD_OWNERSHIP_OPTIONS,
  WIZARD_ROAD_ACCESS_OPTIONS,
  type PropertyListingFormValues,
  type WizardListingType,
} from '@/features/listing-wizard/listingFormTypes';
import { toSqYd } from '@/features/listing-wizard/listingValidation';
import type { SellerRoleLabel } from '@/types/property';
import { cn } from '@/utils/cn';

interface BasicPropertyStepProps {
  values: PropertyListingFormValues;
  errors: Record<string, string>;
  sellerRole: SellerRoleLabel;
  onChange: <K extends keyof PropertyListingFormValues>(
    field: K,
    value: PropertyListingFormValues[K],
  ) => void;
}

const LISTING_TYPES: readonly WizardListingType[] = ['New Plot', 'Resale Plot'];

export function BasicPropertyStep({
  values,
  errors,
  sellerRole,
  onChange,
}: BasicPropertyStepProps) {
  const areaNum = Number(values.plotArea);
  const eqSqYd = Number.isFinite(areaNum) && areaNum > 0 ? toSqYd(areaNum, values.areaUnit) : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-4 py-3 text-xs text-[#6B7771]">
        Plots &amp; land only: list individual plots, commercial parcels, agricultural land, or
        township plot inventory. Flats and apartments are not permitted on Plot Marketplace.
      </div>

      {sellerRole === 'Builder' && (
        <div>
          <label
            htmlFor="wizard-project-link"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Associate with Township Project (Optional)
          </label>
          <select
            id="wizard-project-link"
            value={values.projectId ?? ''}
            onChange={(e) => {
              const slug = e.target.value || undefined;
              onChange('projectId', slug);
              const proj = DEMO_PROJECTS.find((p) => p.slug === slug);
              if (proj) {
                onChange('projectColonyName', proj.name);
                onChange('locality', proj.locality);
                onChange('city', proj.city);
              }
            }}
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          >
            <option value="">Independent / Standalone Builder Plot</option>
            {DEMO_PROJECTS.map((proj) => (
              <option key={proj.slug} value={proj.slug}>
                {proj.name} ({proj.locality}, {proj.city})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Property Title */}
      <div>
        <label
          htmlFor="wizard-title"
          className="mb-1.5 block text-xs font-semibold text-[#18231F]"
        >
          Property Title <span className="text-rose-600">*</span>
        </label>
        <input
          id="wizard-title"
          type="text"
          value={values.title}
          onChange={(e) => onChange('title', e.target.value)}
          placeholder="e.g., East Facing 200 Sq. Yd. Corner Residential Plot in Jagatpura"
          className={cn(
            'w-full rounded-md border px-3 py-2.5 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
            errors.title ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
          )}
        />
        {errors.title && <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>}
      </div>

      {/* Listing Type & Property Category */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-5">
          <span className="mb-1.5 block text-xs font-semibold text-[#18231F]">
            Listing Type <span className="text-rose-600">*</span>
          </span>
          <div className="grid grid-cols-2 gap-2">
            {LISTING_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => onChange('listingType', type)}
                className={cn(
                  'cursor-pointer rounded-md border px-3 py-2 text-xs font-semibold transition-colors',
                  values.listingType === type
                    ? 'border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F] hover:border-[#08745B]/60',
                )}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="xl:col-span-7">
          <span className="mb-1.5 block text-xs font-semibold text-[#18231F]">
            Property Category <span className="text-rose-600">*</span>
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {WIZARD_CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onChange('plotCategory', cat)}
                className={cn(
                  'cursor-pointer rounded-md border px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors',
                  values.plotCategory === cat
                    ? 'border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F] hover:border-[#08745B]/60',
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Ownership Type & Availability Status */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="wizard-ownership"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Ownership Type <span className="text-rose-600">*</span>
          </label>
          <select
            id="wizard-ownership"
            value={values.ownershipType}
            onChange={(e) =>
              onChange(
                'ownershipType',
                e.target.value as PropertyListingFormValues['ownershipType'],
              )
            }
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          >
            {WIZARD_OWNERSHIP_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="wizard-availability"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Availability Status <span className="text-rose-600">*</span>
          </label>
          <select
            id="wizard-availability"
            value={values.availabilityStatus}
            onChange={(e) =>
              onChange(
                'availabilityStatus',
                e.target.value as PropertyListingFormValues['availabilityStatus'],
              )
            }
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          >
            {WIZARD_AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Area + Unit + Frontage + Depth */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="wizard-area"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Plot Area <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-area"
            type="number"
            min="1"
            step="any"
            value={values.plotArea}
            onChange={(e) => onChange('plotArea', e.target.value)}
            placeholder="e.g., 200"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.plotArea ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.plotArea && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.plotArea}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-area-unit"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Area Unit <span className="text-rose-600">*</span>
          </label>
          <select
            id="wizard-area-unit"
            value={values.areaUnit}
            onChange={(e) =>
              onChange(
                'areaUnit',
                e.target.value as PropertyListingFormValues['areaUnit'],
              )
            }
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          >
            {WIZARD_AREA_UNIT_OPTIONS.map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
          {eqSqYd > 0 && values.areaUnit !== 'Sq. Yd.' && (
            <p className="mt-1 text-[11px] text-[#08745B]">
              Approx. {eqSqYd.toLocaleString('en-IN')} Sq. Yd.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-frontage"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Frontage / Width (ft) <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-frontage"
            type="number"
            min="1"
            step="any"
            value={values.frontageFt}
            onChange={(e) => onChange('frontageFt', e.target.value)}
            placeholder="e.g., 30"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.frontageFt ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.frontageFt && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.frontageFt}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-depth"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Length / Depth (ft) <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-depth"
            type="number"
            min="1"
            step="any"
            value={values.depthFt}
            onChange={(e) => onChange('depthFt', e.target.value)}
            placeholder="e.g., 60"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.depthFt ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.depthFt && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.depthFt}</p>
          )}
        </div>
      </div>

      {/* Facing, Corner Plot, Road Width, Road Access */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="wizard-facing"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Facing Direction <span className="text-rose-600">*</span>
          </label>
          <select
            id="wizard-facing"
            value={values.facing}
            onChange={(e) =>
              onChange('facing', e.target.value as PropertyListingFormValues['facing'])
            }
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          >
            {WIZARD_FACING_OPTIONS.map((dir) => (
              <option key={dir} value={dir}>
                {dir}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-semibold text-[#18231F]">
            Corner Plot
          </span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { label: 'Yes', val: true },
              { label: 'No', val: false },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onChange('isCornerPlot', item.val)}
                className={cn(
                  'cursor-pointer rounded-md border px-3 py-2 text-xs font-semibold',
                  values.isCornerPlot === item.val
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
            htmlFor="wizard-road-width"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Road Width (ft) <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-road-width"
            type="number"
            min="6"
            step="any"
            value={values.roadWidthFt}
            onChange={(e) => onChange('roadWidthFt', e.target.value)}
            placeholder="e.g., 40"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.roadWidthFt ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.roadWidthFt && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.roadWidthFt}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-road-access"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Road Access Type <span className="text-rose-600">*</span>
          </label>
          <select
            id="wizard-road-access"
            value={values.roadAccess}
            onChange={(e) =>
              onChange(
                'roadAccess',
                e.target.value as PropertyListingFormValues['roadAccess'],
              )
            }
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          >
            {WIZARD_ROAD_ACCESS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Property Description */}
      <div>
        <label
          htmlFor="wizard-description"
          className="mb-1.5 block text-xs font-semibold text-[#18231F]"
        >
          Property Description <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="wizard-description"
          rows={4}
          value={values.description}
          onChange={(e) => onChange('description', e.target.value)}
          placeholder="Describe plot demarcation, surroundings, road connectivity, soil/level condition, and key buyer highlights..."
          className={cn(
            'w-full rounded-md border px-3 py-2.5 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
            errors.description ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
          )}
        />
        {errors.description && (
          <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
        )}
      </div>
    </div>
  );
}
