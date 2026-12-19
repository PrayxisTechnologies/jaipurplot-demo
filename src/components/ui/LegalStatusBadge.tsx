import { AlertTriangle, Info } from 'lucide-react';
import { DEMO_DATA_NOTICE, DEMO_MODE } from '@/config/demoMode';
import type { ReraStatus, VerificationStatus } from '@/types/property';
import { cn } from '@/utils/cn';

const STATUS_STYLE_MAP: Record<string, string> = {
  Verified: 'border-emerald-200 bg-emerald-50 text-[#08745B]',
  'RERA Registered': 'border-emerald-200 bg-emerald-50 text-[#08745B]',
  Pending: 'border-amber-200 bg-amber-50 text-amber-800',
  'Pending Reverification': 'border-amber-200 bg-amber-50 text-amber-900',
  'Registration Under Review': 'border-amber-200 bg-amber-50 text-amber-800',
  'Not Verified': 'border-rose-200 bg-rose-50 text-rose-700',
  'RERA Not Registered': 'border-rose-200 bg-rose-50 text-rose-700',
  'Not Applicable': 'border-slate-200 bg-slate-100 text-slate-600',
  'RERA Not Applicable': 'border-slate-200 bg-slate-100 text-slate-600',
  'Information Not Available': 'border-slate-200 bg-[#F5F7F6] text-[#6B7771]',
  'RERA Information Not Available': 'border-slate-200 bg-[#F5F7F6] text-[#6B7771]',
};

export function LegalStatusBadge({
  status,
  prefix,
  className,
}: {
  status: VerificationStatus | ReraStatus;
  prefix?: string;
  className?: string;
}) {
  const tone =
    STATUS_STYLE_MAP[status] ?? 'border-slate-200 bg-[#F5F7F6] text-[#6B7771]';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold',
        tone,
        className,
      )}
    >
      {prefix && <span className="font-normal opacity-80">{prefix}:</span>}
      <span>{status}</span>
    </span>
  );
}

export function DemoDataNotice({ compact = false }: { compact?: boolean }) {
  if (!DEMO_MODE) return null;

  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-2.5 rounded-md border border-amber-200 bg-amber-50/80 text-amber-950',
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-2.5 text-xs sm:text-sm',
      )}
    >
      {compact ? (
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" aria-hidden="true" />
      ) : (
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
      )}
      <p className="leading-snug font-medium">{DEMO_DATA_NOTICE}</p>
    </div>
  );
}
