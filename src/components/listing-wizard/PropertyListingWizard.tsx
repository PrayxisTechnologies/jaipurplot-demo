import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusPill } from '@/components/dashboard/DashboardWidgets';
import { DEMO_MODE } from '@/config/demoMode';
import {
  LISTING_WIZARD_STEPS,
  type PropertyListingFormValues,
  type WizardSellerContext,
} from '@/features/listing-wizard/listingFormTypes';
import {
  createDefaultWizardValues,
  listingToWizardValues,
  slugifyText,
  validateRequiredForSubmission,
  validateWizardStep,
  wizardValuesToListing,
} from '@/features/listing-wizard/listingValidation';
import {
  extractApiErrorMessage,
  propertyLiveApi,
} from '@/services/dashboardApiService';
import { upsertDemoProperty } from '@/store/demoPropertyStore';
import type { PropertyListing } from '@/types/property';
import { cn } from '@/utils/cn';
import { AmenitiesStep } from './AmenitiesStep';
import { BasicPropertyStep } from './BasicPropertyStep';
import { LegalVerificationStep } from './LegalVerificationStep';
import { ListingFormActions } from './ListingFormActions';
import { PropertyLocationStep } from './PropertyLocationStep';
import { PropertyMediaUploader } from './PropertyMediaUploader';
import { PropertyPreview } from './PropertyPreview';
import { PropertyPricingStep } from './PropertyPricingStep';
import { PropertySEOFields } from './PropertySEOFields';

interface PropertyListingWizardProps {
  sellerContext: WizardSellerContext;
  editingListing?: PropertyListing | null;
  defaultProjectSlug?: string;
  onCancel: () => void;
  onSaved: (
    listing: PropertyListing,
    outcome: 'draft' | 'submitted' | 'updated',
  ) => void;
}

export function PropertyListingWizard({
  sellerContext,
  editingListing,
  defaultProjectSlug,
  onCancel,
  onSaved,
}: PropertyListingWizardProps) {
  const isEditing = Boolean(editingListing);

  const [values, setValues] = useState<PropertyListingFormValues>(() =>
    editingListing
      ? listingToWizardValues(editingListing)
      : createDefaultWizardValues({
          ...sellerContext,
          projectSlug: defaultProjectSlug ?? sellerContext.projectSlug,
        }),
  );

  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedReceipt, setSavedReceipt] = useState<{
    listing: PropertyListing;
    outcome: 'draft' | 'submitted' | 'updated';
  } | null>(null);

  useEffect(() => {
    if (editingListing) {
      setValues(listingToWizardValues(editingListing));
    } else {
      setValues(
        createDefaultWizardValues({
          ...sellerContext,
          projectSlug: defaultProjectSlug ?? sellerContext.projectSlug,
        }),
      );
    }
    setCurrentStep(1);
    setErrors({});
    setIsDirty(false);
    setSavedReceipt(null);
    // Sync only when switching between create or a different edited listing ID / project
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingListing?.id, defaultProjectSlug]);

  useEffect(() => {
    if (!isDirty || savedReceipt) return;
    const handleBeforeUnload = (evt: BeforeUnloadEvent) => {
      evt.preventDefault();
      evt.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty, savedReceipt]);

  const handleFieldChange = <K extends keyof PropertyListingFormValues>(
    field: K,
    value: PropertyListingFormValues[K],
  ) => {
    setIsDirty(true);
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
  };

  const handleBack = () => {
    setErrors({});
    setCurrentStep((s) => Math.max(1, s - 1));
  };

  const handleNext = () => {
    const stepErrors = validateWizardStep(currentStep, values);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    // Auto-populate helpful SEO defaults when entering Step 7 if empty
    if (currentStep === 6 && !values.slug.trim()) {
      const autoSlug = slugifyText(`${values.title}-${values.locality}-${values.city}`);
      setValues((prev) => ({
        ...prev,
        slug: prev.slug || autoSlug,
        seoTitle:
          prev.seoTitle || `${prev.title} | ${prev.locality}, ${prev.city}`.slice(0, 68),
      }));
    }

    setErrors({});
    setCurrentStep((s) => Math.min(LISTING_WIZARD_STEPS.length, s + 1));
  };

  const handleSaveDraft = async () => {
    setSubmitError(null);
    if (!values.title.trim()) {
      setCurrentStep(1);
      setErrors({ title: 'Enter a property title before saving your draft.' });
      return;
    }
    setIsSubmitting(true);

    if (!DEMO_MODE) {
      try {
        const saved = isEditing && editingListing?.id
          ? await propertyLiveApi.updateProperty(editingListing.id, values, true)
          : await propertyLiveApi.createProperty(values, true);
        setValues(listingToWizardValues(saved));
        setIsDirty(false);
        setSavedReceipt({ listing: saved, outcome: 'draft' });
        onSaved(saved, 'draft');
      } catch (err) {
        setSubmitError(extractApiErrorMessage(err, 'Unable to save draft listing.'));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const record = wizardValuesToListing(values, sellerContext, 'Draft');
    const saved = upsertDemoProperty(record);
    setValues(listingToWizardValues(saved));
    setIsDirty(false);
    setIsSubmitting(false);
    setSavedReceipt({ listing: saved, outcome: 'draft' });
    onSaved(saved, 'draft');
  };

  const handleSubmitFinal = async () => {
    setSubmitError(null);
    const { firstInvalidStep, errors: allErrors } =
      validateRequiredForSubmission(values);
    if (firstInvalidStep !== null) {
      setCurrentStep(firstInvalidStep);
      setErrors(allErrors);
      return;
    }

    setIsSubmitting(true);

    if (!DEMO_MODE) {
      try {
        const saved = isEditing && editingListing?.id
          ? await propertyLiveApi.updateProperty(editingListing.id, values, false)
          : await propertyLiveApi.createProperty(values, false);
        const outcome =
          isEditing && values.existingModerationStatus !== 'Draft' ? 'updated' : 'submitted';
        setValues(listingToWizardValues(saved));
        setIsDirty(false);
        setSavedReceipt({ listing: saved, outcome });
        onSaved(saved, outcome);
      } catch (err) {
        setSubmitError(extractApiErrorMessage(err, 'Unable to submit listing.'));
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Editing an already Active listing preserves Active unless RERA/Legal changed (which sets Pending Reverification -> Pending Review)
    const legalNeedsReverification =
      isEditing &&
      values.originalVerificationState === 'Verified' &&
      wizardValuesToListing(values, sellerContext, 'Active').reraDetails
        ?.verificationState === 'Pending Reverification';

    const targetStatus =
      isEditing && values.existingModerationStatus === 'Active' && !legalNeedsReverification
        ? 'Active'
        : 'Pending Review';

    const record = wizardValuesToListing(values, sellerContext, targetStatus);
    const saved = upsertDemoProperty(record);
    const outcome =
      isEditing && values.existingModerationStatus !== 'Draft' ? 'updated' : 'submitted';

    setValues(listingToWizardValues(saved));
    setIsDirty(false);
    setIsSubmitting(false);
    setSavedReceipt({ listing: saved, outcome });
    onSaved(saved, outcome);
  };

  const handleSafeCancel = () => {
    if (isDirty && !savedReceipt) {
      const proceed = window.confirm(
        'You have unsaved listing changes. Discard changes and return to your dashboard?',
      );
      if (!proceed) return;
    }
    onCancel();
  };

  if (savedReceipt) {
    const { listing, outcome } = savedReceipt;
    return (
      <div className="rounded-lg border border-[#E5EAE7] bg-white p-6 text-center sm:p-10">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF5F2] text-[#08745B]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[#18231F]">
          {outcome === 'draft'
            ? 'Property Saved as Draft'
            : outcome === 'updated'
              ? 'Existing Property Listing Updated'
              : 'Listing Submitted for Review'}
        </h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-[#6B7771]">
          <strong>{listing.title}</strong> ({listing.location}) has been persisted cleanly without
          duplicates.
        </p>

        <div className="mx-auto mt-5 flex max-w-md flex-wrap items-center justify-center gap-3 rounded-lg border border-[#E5EAE7] bg-[#F5F7F6] px-4 py-3 text-xs">
          <span>
            Reference ID: <strong className="text-[#18231F]">{listing.referenceNumber}</strong>
          </span>
          <span>·</span>
          <StatusPill status={listing.moderationStatus ?? 'Pending Review'} />
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-md bg-[#08745B] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#123C32] sm:text-sm"
          >
            Back to My Listings
          </button>
          <button
            type="button"
            onClick={() => setSavedReceipt(null)}
            className="cursor-pointer rounded-md border border-[#E5EAE7] bg-white px-4 py-2.5 text-xs font-semibold text-[#18231F] hover:border-[#08745B] sm:text-sm"
          >
            Continue Editing Form
          </button>
          <Link
            to={`/plots/${listing.slug}`}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#08745B]/40 bg-[#EBF5F2] px-4 py-2.5 text-xs font-semibold text-[#08745B] hover:border-[#08745B] sm:text-sm"
          >
            <span>Open Listing Detail Page</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const activeStepDef = LISTING_WIZARD_STEPS[currentStep - 1];

  return (
    <div className="space-y-5">
      {/* Top Wizard Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5EAE7] bg-white px-5 py-4">
        <div>
          <button
            type="button"
            onClick={handleSafeCancel}
            className="mb-1.5 inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#08745B] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Listings</span>
          </button>
          <h2 className="text-lg font-bold text-[#18231F]">
            {isEditing ? `Edit Plot Listing` : 'Post New Plot / Land Property'}
          </h2>
          <p className="text-xs text-[#6B7771]">
            Unified 8-step marketplace form for {sellerContext.sellerRole} ({sellerContext.sellerName})
            {isEditing && values.referenceNumber ? ` · Ref: ${values.referenceNumber}` : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {isEditing && values.existingModerationStatus && (
            <StatusPill status={values.existingModerationStatus} />
          )}
          <span className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 py-1.5 font-semibold text-[#18231F]">
            Step {currentStep} of {LISTING_WIZARD_STEPS.length}
          </span>
        </div>
      </div>

      {/* Stepper Progress Bar (Mobile / Tablet compact strip) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
        {LISTING_WIZARD_STEPS.map((item) => {
          const isActive = item.step === currentStep;
          const isCompleted = item.step < currentStep;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => {
                setErrors({});
                setCurrentStep(item.step);
              }}
              className={cn(
                'flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold',
                isActive
                  ? 'border-[#08745B] bg-[#08745B] text-white'
                  : isCompleted
                    ? 'border-[#08745B]/40 bg-[#EBF5F2] text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#6B7771]',
              )}
            >
              <span>{item.step}.</span>
              <span>{item.shortTitle}</span>
            </button>
          );
        })}
      </div>

      {/* Desktop Split: Vertical Step Rail + Active Step Panel */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <nav
            aria-label="Property Listing Steps"
            className="sticky top-20 space-y-1.5 rounded-lg border border-[#E5EAE7] bg-white p-3"
          >
            {LISTING_WIZARD_STEPS.map((item) => {
              const isActive = item.step === currentStep;
              const isCompleted = item.step < currentStep;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => {
                    setErrors({});
                    setCurrentStep(item.step);
                  }}
                  className={cn(
                    'flex w-full cursor-pointer items-start gap-2.5 rounded-md px-3 py-2.5 text-left transition-colors',
                    isActive
                      ? 'bg-[#EBF5F2] text-[#08745B]'
                      : 'text-[#18231F] hover:bg-[#F5F7F6]',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold',
                      isActive
                        ? 'bg-[#08745B] text-white'
                        : isCompleted
                          ? 'bg-[#08745B]/15 text-[#08745B]'
                          : 'bg-[#F5F7F6] text-[#6B7771]',
                    )}
                  >
                    {item.step}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-bold">{item.shortTitle}</span>
                    <span className="block truncate text-[11px] text-[#6B7771]">
                      {item.title}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>

        <div className="lg:col-span-9">
          <div className="rounded-lg border border-[#E5EAE7] bg-white p-5 sm:p-6">
            <div className="mb-5 border-b border-[#E5EAE7] pb-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#08745B]">
                Step {activeStepDef.step} of {LISTING_WIZARD_STEPS.length}
              </p>
              <h3 className="mt-0.5 text-base font-bold text-[#18231F] sm:text-lg">
                {activeStepDef.title}
              </h3>
              <p className="text-xs text-[#6B7771]">{activeStepDef.description}</p>
            </div>

            {currentStep === 1 && (
              <BasicPropertyStep
                values={values}
                errors={errors}
                sellerRole={sellerContext.sellerRole}
                onChange={handleFieldChange}
              />
            )}

            {currentStep === 2 && (
              <PropertyLocationStep
                values={values}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}

            {currentStep === 3 && (
              <PropertyPricingStep
                values={values}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}

            {currentStep === 4 && (
              <LegalVerificationStep
                values={values}
                onChange={handleFieldChange}
              />
            )}

            {currentStep === 5 && (
              <AmenitiesStep values={values} onChange={handleFieldChange} />
            )}

            {currentStep === 6 && (
              <PropertyMediaUploader
                values={values}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}

            {currentStep === 7 && (
              <PropertySEOFields
                values={values}
                errors={errors}
                onChange={handleFieldChange}
              />
            )}

            {currentStep === 8 && (
              <PropertyPreview
                values={values}
                sellerContext={sellerContext}
                onJumpToStep={(target) => {
                  setErrors({});
                  setCurrentStep(target);
                }}
              />
            )}

            {Object.keys(errors).length > 0 && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                Please complete all highlighted fields in Step {currentStep} before continuing.
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {submitError}
              </div>
            )}

            <ListingFormActions
              currentStep={currentStep}
              totalSteps={LISTING_WIZARD_STEPS.length}
              isEditing={isEditing}
              isDraftEditing={values.existingModerationStatus === 'Draft'}
              isSubmitting={isSubmitting}
              onBack={handleBack}
              onNext={handleNext}
              onSaveDraft={() => void handleSaveDraft()}
              onSubmitFinal={() => void handleSubmitFinal()}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
