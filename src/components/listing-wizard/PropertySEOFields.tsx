import { useState } from 'react';
import { Check, Plus, Sparkles, X } from 'lucide-react';
import {
  KEY_SELLING_POINTS_OPTIONS,
  type PropertyListingFormValues,
} from '@/features/listing-wizard/listingFormTypes';
import {
  generateSuggestedSeo,
  slugifyText,
} from '@/features/listing-wizard/listingValidation';
import { cn } from '@/utils/cn';

interface PropertySEOFieldsProps {
  values: PropertyListingFormValues;
  errors: Record<string, string>;
  onChange: <K extends keyof PropertyListingFormValues>(
    field: K,
    value: PropertyListingFormValues[K],
  ) => void;
}

export function PropertySEOFields({
  values,
  errors,
  onChange,
}: PropertySEOFieldsProps) {
  const [focusKwInput, setFocusKwInput] = useState('');
  const [nearbyKwInput, setNearbyKwInput] = useState('');
  const [highlightInput, setHighlightInput] = useState('');

  const handleGenerateSuggested = () => {
    const suggestion = generateSuggestedSeo(values);
    onChange('seoTitle', suggestion.seoTitle);
    onChange('metaDescription', suggestion.metaDescription);
    onChange('slug', suggestion.slug);
    onChange('focusKeywords', suggestion.focusKeywords);
    onChange('nearbyLocationKeywords', suggestion.nearbyLocationKeywords);
  };

  const addTag = (
    field: 'focusKeywords' | 'nearbyLocationKeywords' | 'highlights',
    raw: string,
    clear: () => void,
  ) => {
    const clean = raw.trim();
    if (!clean) return;
    if (!values[field].includes(clean)) {
      onChange(field, [...values[field], clean]);
    }
    clear();
  };

  const toggleSellingPoint = (point: string) => {
    const next = values.sellingPoints.includes(point)
      ? values.sellingPoints.filter((p) => p !== point)
      : [...values.sellingPoints, point];
    onChange('sellingPoints', next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#08745B]/25 bg-[#EBF5F2] p-4">
        <div>
          <p className="text-xs font-bold text-[#123C32] sm:text-sm">
            Search Engine Optimization &amp; Buyer Discovery
          </p>
          <p className="mt-0.5 text-xs text-[#18231F]/80">
            Auto-generate search snippet fields from your plot details and customize freely before
            publishing.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerateSuggested}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#123C32]"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Generate Suggested SEO</span>
        </button>
      </div>

      {/* SEO Title, Slug, Meta Description */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="wizard-seo-title"
              className="text-xs font-semibold text-[#18231F]"
            >
              SEO Title
            </label>
            <span className="text-[11px] text-[#6B7771]">
              {values.seoTitle.length}/75 chars
            </span>
          </div>
          <input
            id="wizard-seo-title"
            type="text"
            value={values.seoTitle}
            onChange={(e) => onChange('seoTitle', e.target.value)}
            placeholder="e.g., East Facing 200 Sq. Yd. Plot in Jagatpura Jaipur"
            className={cn(
              'w-full rounded-md border px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]',
              errors.seoTitle ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.seoTitle && (
            <p className="mt-1 text-xs font-medium text-rose-600">{errors.seoTitle}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-url-slug"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            URL Slug <span className="text-rose-600">*</span>
          </label>
          <input
            id="wizard-url-slug"
            type="text"
            value={values.slug}
            onChange={(e) => onChange('slug', slugifyText(e.target.value))}
            placeholder="e.g., east-facing-200-sq-yd-plot-jagatpura-jaipur"
            className={cn(
              'w-full rounded-md border px-3 py-2 font-mono text-xs text-[#18231F] outline-none focus:border-[#08745B] sm:text-sm',
              errors.slug ? 'border-rose-400 bg-rose-50/40' : 'border-[#E5EAE7]',
            )}
          />
          {errors.slug && <p className="mt-1 text-xs font-medium text-rose-600">{errors.slug}</p>}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="wizard-meta-description"
            className="text-xs font-semibold text-[#18231F]"
          >
            Meta Description
          </label>
          <span className="text-[11px] text-[#6B7771]">
            {values.metaDescription.length}/160 chars
          </span>
        </div>
        <textarea
          id="wizard-meta-description"
          rows={2}
          value={values.metaDescription}
          onChange={(e) => onChange('metaDescription', e.target.value)}
          placeholder="Concise search engine summary highlighting plot size, facing, location and price..."
          className="w-full rounded-md border border-[#E5EAE7] px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
        />
      </div>

      {/* Live Search Result Snippet Preview */}
      <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-3.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7771]">
          Search Engine Preview
        </p>
        <p className="mt-1 truncate text-sm font-bold text-[#1a0dab]">
          {values.seoTitle || values.title || 'Plot Marketplace Property Title'}
        </p>
        <p className="truncate text-xs text-[#08745B]">
          plotmarketplace.in/plots/{values.slug || 'your-plot-slug'}
        </p>
        <p className="mt-1 line-clamp-2 text-xs text-[#6B7771]">
          {values.metaDescription ||
            values.description ||
            'Your property meta description will preview here.'}
        </p>
      </div>

      {/* Focus Keywords + Nearby Location Keywords */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-md border border-[#E5EAE7] p-3.5">
          <label
            htmlFor="wizard-focus-kw"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Focus Keywords
          </label>
          <div className="flex gap-2">
            <input
              id="wizard-focus-kw"
              type="text"
              value={focusKwInput}
              onChange={(e) => setFocusKwInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('focusKeywords', focusKwInput, () => setFocusKwInput(''));
                }
              }}
              placeholder="e.g., jda plot jagatpura"
              className="flex-1 rounded-md border border-[#E5EAE7] px-2.5 py-1.5 text-xs outline-none focus:border-[#08745B]"
            />
            <button
              type="button"
              onClick={() => addTag('focusKeywords', focusKwInput, () => setFocusKwInput(''))}
              className="cursor-pointer rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 py-1.5 text-xs font-semibold hover:border-[#08745B]"
            >
              Add
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {values.focusKeywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1 rounded bg-[#EBF5F2] px-2.5 py-1 text-[11px] font-semibold text-[#08745B]"
              >
                {kw}
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      'focusKeywords',
                      values.focusKeywords.filter((x) => x !== kw),
                    )
                  }
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-md border border-[#E5EAE7] p-3.5">
          <label
            htmlFor="wizard-nearby-kw"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Nearby Location Keywords
          </label>
          <div className="flex gap-2">
            <input
              id="wizard-nearby-kw"
              type="text"
              value={nearbyKwInput}
              onChange={(e) => setNearbyKwInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('nearbyLocationKeywords', nearbyKwInput, () => setNearbyKwInput(''));
                }
              }}
              placeholder="e.g., Mahal Road, Ring Road"
              className="flex-1 rounded-md border border-[#E5EAE7] px-2.5 py-1.5 text-xs outline-none focus:border-[#08745B]"
            />
            <button
              type="button"
              onClick={() =>
                addTag('nearbyLocationKeywords', nearbyKwInput, () => setNearbyKwInput(''))
              }
              className="cursor-pointer rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 py-1.5 text-xs font-semibold hover:border-[#08745B]"
            >
              Add
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {values.nearbyLocationKeywords.map((kw) => (
              <span
                key={kw}
                className="inline-flex items-center gap-1 rounded bg-[#F5F7F6] px-2.5 py-1 text-[11px] font-semibold text-[#18231F]"
              >
                {kw}
                <button
                  type="button"
                  onClick={() =>
                    onChange(
                      'nearbyLocationKeywords',
                      values.nearbyLocationKeywords.filter((x) => x !== kw),
                    )
                  }
                  className="cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Key Selling Points (10) */}
      <div>
        <h3 className="mb-2 text-xs font-semibold text-[#18231F]">
          Key Selling Points ({values.sellingPoints.length} selected)
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {KEY_SELLING_POINTS_OPTIONS.map((point) => {
            const active = values.sellingPoints.includes(point);
            return (
              <button
                key={point}
                type="button"
                onClick={() => toggleSellingPoint(point)}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs font-medium',
                  active
                    ? 'border-[#08745B] bg-[#EBF5F2] font-semibold text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F]',
                )}
              >
                <span>{point}</span>
                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Property Highlights & Marketing Description */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="wizard-highlights-input"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Custom Property Highlights
          </label>
          <div className="flex gap-2">
            <input
              id="wizard-highlights-input"
              type="text"
              value={highlightInput}
              onChange={(e) => setHighlightInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTag('highlights', highlightInput, () => setHighlightInput(''));
                }
              }}
              placeholder="e.g., 5 mins from Jaipur Airport"
              className="flex-1 rounded-md border border-[#E5EAE7] px-3 py-2 text-xs outline-none focus:border-[#08745B]"
            />
            <button
              type="button"
              onClick={() => addTag('highlights', highlightInput, () => setHighlightInput(''))}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-[#08745B] px-3 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
          {values.highlights.length > 0 && (
            <ul className="mt-2.5 space-y-1.5">
              {values.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-center justify-between rounded border border-[#E5EAE7] bg-[#F5F7F6] px-2.5 py-1.5 text-xs"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange(
                        'highlights',
                        values.highlights.filter((h) => h !== item),
                      )
                    }
                    className="cursor-pointer text-[#6B7771] hover:text-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label
            htmlFor="wizard-marketing-desc"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Short Marketing Summary (Card Subtitle)
          </label>
          <textarea
            id="wizard-marketing-desc"
            rows={4}
            value={values.marketingDescription}
            onChange={(e) => onChange('marketingDescription', e.target.value)}
            placeholder="Crisp 1-2 line pitch displayed on search cards and social shares..."
            className="w-full rounded-md border border-[#E5EAE7] px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>
      </div>
    </div>
  );
}
