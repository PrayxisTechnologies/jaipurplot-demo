import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

export function DashboardStatCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = 'default',
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon: LucideIcon;
  tone?: 'default' | 'primary' | 'amber' | 'rose';
}) {
  const iconStyles = {
    default: 'bg-[#F5F7F6] text-[#18231F]',
    primary: 'bg-[#EBF5F2] text-[#08745B]',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
  }[tone];

  return (
    <div className="rounded-lg border border-[#E5EAE7] bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[#6B7771]">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-[#18231F]">{value}</p>
          {subtext && <p className="mt-1 text-[11px] text-[#6B7771]">{subtext}</p>}
        </div>
        <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-md', iconStyles)}>
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

export function DashboardPanel({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-[#E5EAE7] bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAE7] px-5 py-3.5">
        <div>
          <h2 className="text-sm font-bold text-[#18231F]">{title}</h2>
          {description && <p className="mt-0.5 text-xs text-[#6B7771]">{description}</p>}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

const PILL_TONES: Record<string, string> = {
  Active: 'border-emerald-200 bg-emerald-50 text-[#08745B]',
  Approved: 'border-emerald-200 bg-emerald-50 text-[#08745B]',
  Confirmed: 'border-emerald-200 bg-emerald-50 text-[#08745B]',
  Converted: 'border-emerald-200 bg-emerald-50 text-[#08745B]',
  Available: 'border-emerald-200 bg-emerald-50 text-[#08745B]',
  Completed: 'border-emerald-200 bg-emerald-50 text-[#08745B]',
  'Pending Review': 'border-amber-200 bg-amber-50 text-amber-800',
  'Pending Reverification': 'border-amber-200 bg-amber-50 text-amber-900',
  Pending: 'border-amber-200 bg-amber-50 text-amber-800',
  Scheduled: 'border-amber-200 bg-amber-50 text-amber-800',
  Reserved: 'border-amber-200 bg-amber-50 text-amber-800',
  Interested: 'border-amber-200 bg-amber-50 text-amber-800',
  Negotiation: 'border-amber-200 bg-amber-50 text-amber-800',
  'Site Visit': 'border-sky-200 bg-sky-50 text-sky-800',
  Contacted: 'border-sky-200 bg-sky-50 text-sky-800',
  New: 'border-[#08745B]/30 bg-[#EBF5F2] text-[#08745B]',
  Draft: 'border-slate-200 bg-slate-100 text-slate-700',
  Suspended: 'border-rose-200 bg-rose-50 text-rose-700',
  Rejected: 'border-rose-200 bg-rose-50 text-rose-700',
  Lost: 'border-rose-200 bg-rose-50 text-rose-700',
  Sold: 'border-rose-200 bg-rose-50 text-rose-700',
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap',
        PILL_TONES[status] ?? 'border-[#E5EAE7] bg-[#F5F7F6] text-[#6B7771]',
      )}
    >
      {status}
    </span>
  );
}

export function DemoDashboardNotice({ label }: { label?: string }) {
  return (
    <div className="rounded-md border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-medium text-amber-950">
      {label ??
        'DEMO WORKSPACE – Financial figures, lead counts, analytics, and status updates are simulated frontend demonstration data.'}
    </div>
  );
}
