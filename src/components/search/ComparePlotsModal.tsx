import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DemoDataNotice, LegalStatusBadge } from '@/components/ui/LegalStatusBadge';
import type { PropertyListing } from '@/types/property';

interface ComparePlotsModalProps {
  listings: PropertyListing[];
  isOpen: boolean;
  onClose: () => void;
  onRemovePlot: (id: string) => void;
}

export function ComparePlotsModal({
  listings,
  isOpen,
  onClose,
  onRemovePlot,
}: ComparePlotsModalProps) {
  if (!isOpen || listings.length === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare plots"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-[#E5EAE7] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5EAE7] px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-[#18231F]">
              Compare Selected Plots ({listings.length})
            </h2>
            <p className="text-xs text-[#6B7771]">
              Side-by-side plot dimensions, pricing, and illustrative approval status
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7] text-[#18231F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-auto p-5">
          <DemoDataNotice compact />

          <table className="mt-4 w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5EAE7]">
                <th className="w-36 py-2.5 pr-3 font-semibold text-[#6B7771]">Specification</th>
                {listings.map((plot) => (
                  <th key={plot.id} className="min-w-[180px] py-2.5 px-3 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/plots/${plot.slug}`}
                        onClick={onClose}
                        className="font-semibold text-[#08745B] hover:underline"
                      >
                        {plot.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => onRemovePlot(plot.id)}
                        aria-label={`Remove ${plot.title} from comparison`}
                        className="cursor-pointer text-[#6B7771] hover:text-rose-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5EAE7]">
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Location</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 font-medium text-[#18231F]">
                    {p.location}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Category</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 text-[#18231F]">
                    {p.plotCategory}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Total Price</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 font-bold text-[#18231F]">
                    {p.priceDisplay}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Rate / Sq. Yd.</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 text-[#18231F]">
                    {p.pricePerSqYdDisplay}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Plot Area</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 text-[#18231F]">
                    {p.areaDisplay}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Dimensions</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 text-[#18231F]">
                    {p.dimensions}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Facing / Corner</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 text-[#18231F]">
                    {p.facing} · {p.isCornerPlot ? 'Corner Plot' : 'Standard'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Road Width</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 text-[#18231F]">
                    {p.roadWidthFt} ft.
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">RERA Status</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5">
                    <LegalStatusBadge status={p.legal.reraStatus} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Layout Approval</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5">
                    <LegalStatusBadge status={p.legal.layoutApprovalStatus} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-[#6B7771]">Posted By</td>
                {listings.map((p) => (
                  <td key={p.id} className="px-3 py-2.5 text-[#18231F]">
                    {p.seller.name} ({p.sellerType})
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
