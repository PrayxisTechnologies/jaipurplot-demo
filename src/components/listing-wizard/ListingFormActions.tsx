import { ArrowLeft, ArrowRight, CheckCircle2, Save } from 'lucide-react';

interface ListingFormActionsProps {
  currentStep: number;
  totalSteps: number;
  isEditing: boolean;
  isDraftEditing?: boolean;
  isSubmitting: boolean;
  onBack: () => void;
  onNext: () => void;
  onSaveDraft: () => void;
  onSubmitFinal: () => void;
}

export function ListingFormActions({
  currentStep,
  totalSteps,
  isEditing,
  isDraftEditing = false,
  isSubmitting,
  onBack,
  onNext,
  onSaveDraft,
  onSubmitFinal,
}: ListingFormActionsProps) {
  const isFirst = currentStep === 1;
  const isLast = currentStep === totalSteps;

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5EAE7] pt-5">
      <div className="flex items-center gap-2.5">
        {!isFirst && (
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#E5EAE7] bg-white px-4 py-2 text-xs font-semibold text-[#18231F] hover:border-[#08745B] disabled:opacity-50 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back</span>
          </button>
        )}

        <button
          type="button"
          onClick={onSaveDraft}
          disabled={isSubmitting}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#08745B]/40 bg-[#EBF5F2] px-4 py-2 text-xs font-semibold text-[#08745B] hover:border-[#08745B] disabled:opacity-50 sm:text-sm"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>Save Draft</span>
        </button>
      </div>

      <div className="flex items-center gap-2.5">
        {!isLast ? (
          <button
            type="button"
            onClick={onNext}
            disabled={isSubmitting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#123C32] disabled:opacity-50 sm:text-sm"
          >
            <span>Continue</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onSubmitFinal}
            disabled={isSubmitting}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#123C32] disabled:opacity-50 sm:text-sm"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {isEditing && !isDraftEditing
                ? 'Update Existing Listing'
                : 'Submit Listing for Review'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
