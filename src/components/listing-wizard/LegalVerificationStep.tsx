import { useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  FileCheck,
  FileText,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { DEMO_MODE } from '@/config/demoMode';
import {
  LEGAL_DOCUMENT_TYPES,
  RERA_APPLICABLE_OPTIONS,
  RERA_PROJECT_STATUS_OPTIONS,
  type PropertyListingFormValues,
} from '@/features/listing-wizard/listingFormTypes';
import { getLegalSignature } from '@/features/listing-wizard/listingValidation';
import {
  extractApiErrorMessage,
  mediaLiveApi,
} from '@/services/dashboardApiService';
import type { LegalDocumentAttachment, LegalDocumentType } from '@/types/property';
import { cn } from '@/utils/cn';

interface LegalVerificationStepProps {
  values: PropertyListingFormValues;
  onChange: <K extends keyof PropertyListingFormValues>(
    field: K,
    value: PropertyListingFormValues[K],
  ) => void;
}

const ACCEPTED_DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
const MAX_DOC_SIZE_BYTES = 10 * 1024 * 1024;

export function LegalVerificationStep({ values, onChange }: LegalVerificationStepProps) {
  const [selectedDocType, setSelectedDocType] =
    useState<LegalDocumentType>('Ownership Document');
  const [replacingDocId, setReplacingDocId] = useState<string | null>(null);
  const [docError, setDocError] = useState<string | null>(null);

  const currentSignature = getLegalSignature(values);
  const willTriggerReverification =
    Boolean(values.id) &&
    values.originalVerificationState === 'Verified' &&
    Boolean(values.originalLegalSignature) &&
    currentSignature !== values.originalLegalSignature;

  const displayedVerificationState = willTriggerReverification
    ? 'Pending Reverification'
    : values.reraVerificationState;

  const handleFileUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    targetDocType: LegalDocumentType,
    replaceId?: string,
  ) => {
    setDocError(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const extOk = /\.(pdf|jpe?g|png|webp)$/i.test(file.name);
    if (!ACCEPTED_DOC_TYPES.includes(file.type) && !extOk) {
      setDocError('Upload PDF, JPG, PNG, or WEBP legal documents only.');
      return;
    }
    if (file.size > MAX_DOC_SIZE_BYTES) {
      setDocError('Each legal document must be 10 MB or smaller.');
      return;
    }

    let uploadedId: string | undefined;
    if (!DEMO_MODE) {
      try {
        const asset = await mediaLiveApi.uploadFile(file, 'legal_doc', 'rera-docs');
        uploadedId = asset._id ?? asset.id;
      } catch (err) {
        setDocError(extractApiErrorMessage(err, 'Unable to upload private legal document.'));
        return;
      }
    }

    const buildRecord = (previewUrl?: string): LegalDocumentAttachment => ({
      id: uploadedId ?? replaceId ?? `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      docType: targetDocType,
      fileName: file.name,
      fileSizeBytes: file.size,
      fileType: file.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString().slice(0, 10),
      previewUrl,
      status: 'Uploaded (Pending Verification)',
    });

    const saveRecord = (record: LegalDocumentAttachment) => {
      if (replaceId) {
        onChange(
          'legalDocuments',
          values.legalDocuments.map((d) => (d.id === replaceId ? record : d)),
        );
      } else {
        onChange('legalDocuments', [...values.legalDocuments, record]);
      }
      setReplacingDocId(null);
    };

    if (DEMO_MODE && file.type.startsWith('image/') && file.size <= 180_000) {
      const reader = new FileReader();
      reader.onload = () => {
        saveRecord(
          buildRecord(typeof reader.result === 'string' ? reader.result : undefined),
        );
      };
      reader.readAsDataURL(file);
    } else {
      saveRecord(buildRecord());
    }
  };

  return (
    <div className="space-y-6">
      {/* Important Transparency Notice */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950"
      >
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold">RERA &amp; Legal Transparency Policy</p>
          <p className="leading-relaxed">
            Entering a RERA number is optional and never blocks listing submission. Seller-entered
            numbers and documents remain marked{' '}
            <strong>&quot;Seller Provided — Not Verified&quot;</strong> until platform reviewers
            approve them. Public badges (RERA Verified, Documents Verified, Ownership Verified,
            Layout Approved) appear only after verification.
          </p>
        </div>
      </div>

      {willTriggerReverification && (
        <div className="flex items-start gap-2.5 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            <strong>Pending Reverification:</strong> You modified RERA or legal document fields on
            a previously verified listing. Submitting these changes will reset verification status to{' '}
            <strong>Pending Reverification</strong> until admin review.
          </p>
        </div>
      )}

      {/* RERA Fields */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-[#18231F]">
            RERA Applicable
          </span>
          <div className="grid grid-cols-3 gap-2">
            {RERA_APPLICABLE_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange('reraApplicable', opt);
                  if (opt === 'No') {
                    onChange('reraProjectStatus', 'Not Applicable');
                  }
                }}
                className={cn(
                  'cursor-pointer rounded-md border px-3 py-2 text-xs font-semibold transition-colors',
                  values.reraApplicable === opt
                    ? 'border-[#08745B] bg-[#EBF5F2] text-[#08745B]'
                    : 'border-[#E5EAE7] bg-white text-[#18231F]',
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label
            htmlFor="wizard-rera-number"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            RERA Registration Number (Optional)
          </label>
          <input
            id="wizard-rera-number"
            type="text"
            value={values.reraNumber}
            onChange={(e) => onChange('reraNumber', e.target.value)}
            placeholder="e.g., RAJ/P/2026/DEMO-104 (optional)"
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          />
          {values.reraNumber.trim() && displayedVerificationState !== 'Verified' && (
            <p className="mt-1 text-[11px] font-semibold text-amber-800">
              Public label: Seller Provided — Not Verified
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="wizard-rera-status"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            RERA Project Registration Status
          </label>
          <select
            id="wizard-rera-status"
            value={values.reraProjectStatus}
            onChange={(e) =>
              onChange(
                'reraProjectStatus',
                e.target.value as PropertyListingFormValues['reraProjectStatus'],
              )
            }
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          >
            {RERA_PROJECT_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="wizard-approving-authority"
            className="mb-1.5 block text-xs font-semibold text-[#18231F]"
          >
            Local Approving Authority
          </label>
          <input
            id="wizard-approving-authority"
            type="text"
            value={values.approvingAuthority}
            onChange={(e) => onChange('approvingAuthority', e.target.value)}
            placeholder="e.g., Jaipur Development Authority (JDA)"
            className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-sm text-[#18231F] outline-none focus:border-[#08745B]"
          />
        </div>

        <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3.5 py-2.5">
          <p className="text-[11px] font-semibold text-[#6B7771]">
            RERA Verification Status (Platform Controlled)
          </p>
          <p
            className={cn(
              'mt-1 text-xs font-bold',
              displayedVerificationState === 'Verified'
                ? 'text-[#08745B]'
                : displayedVerificationState === 'Not Verified'
                  ? 'text-slate-700'
                  : 'text-amber-800',
            )}
          >
            {displayedVerificationState}
          </p>
        </div>
      </div>

      {/* Legal Document Uploads */}
      <div className="rounded-lg border border-[#E5EAE7] bg-white p-4">
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-[#18231F]">
          <FileCheck className="h-4 w-4 text-[#08745B]" aria-hidden="true" />
          <span>Legal &amp; Ownership Verification Documents (Optional)</span>
        </h3>
        <p className="mt-1 text-xs text-[#6B7771]">
          Upload PDF, JPG, PNG, or WEBP files (max 10 MB each) to speed up verification review.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-6">
            <label
              htmlFor="wizard-doc-type"
              className="mb-1 block text-xs font-semibold text-[#18231F]"
            >
              Document Category
            </label>
            <select
              id="wizard-doc-type"
              value={selectedDocType}
              onChange={(e) => setSelectedDocType(e.target.value as LegalDocumentType)}
              className="w-full rounded-md border border-[#E5EAE7] bg-white px-3 py-2 text-xs text-[#18231F] outline-none focus:border-[#08745B] sm:text-sm"
            >
              {LEGAL_DOCUMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-6">
            <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-[#08745B] bg-[#EBF5F2] px-4 py-2 text-xs font-semibold text-[#08745B] hover:bg-[#dfeee9] sm:text-sm">
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Upload Document File</span>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp"
                onChange={(e) => handleFileUpload(e, selectedDocType)}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        {docError && <p className="mt-2 text-xs font-medium text-rose-600">{docError}</p>}

        {values.legalDocuments.length > 0 ? (
          <div className="mt-4 space-y-2.5">
            {values.legalDocuments.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3.5 py-2.5 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="h-4 w-4 shrink-0 text-[#08745B]" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#18231F]">
                      {doc.docType} — <span className="font-normal">{doc.fileName}</span>
                    </p>
                    <p className="text-[11px] text-[#6B7771]">
                      {(doc.fileSizeBytes / 1024).toFixed(1)} KB · {doc.status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E5EAE7] bg-white px-2.5 py-1 font-semibold text-[#18231F] hover:border-[#08745B]">
                    <RefreshCw className="h-3 w-3" aria-hidden="true" />
                    <span>{replacingDocId === doc.id ? 'Select...' : 'Replace'}</span>
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                      onClick={() => setReplacingDocId(doc.id)}
                      onChange={(e) => handleFileUpload(e, doc.docType, doc.id)}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChange(
                        'legalDocuments',
                        values.legalDocuments.filter((d) => d.id !== doc.id),
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-rose-200 bg-white px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#6B7771]">
            No legal documents attached yet. You can still submit the listing — it will display
            &quot;Seller Provided — Not Verified&quot; until verification documents are reviewed.
          </p>
        )}
      </div>
    </div>
  );
}
