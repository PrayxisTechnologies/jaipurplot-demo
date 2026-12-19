import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import type { DashboardNotificationItem } from '@/layouts/DashboardLayout';
import { DashboardPanel } from '@/components/dashboard/DashboardWidgets';

export function NotificationsTabPanel({
  items,
  onMarkAllRead,
}: {
  items: DashboardNotificationItem[];
  onMarkAllRead: () => void;
}) {
  return (
    <DashboardPanel
      title="Notifications"
      description="Demo activity feed for your workspace"
      action={
        <button
          type="button"
          onClick={onMarkAllRead}
          className="cursor-pointer text-xs font-semibold text-[#08745B] hover:underline"
        >
          Mark all as read
        </button>
      }
    >
      <div className="divide-y divide-[#E5EAE7]">
        {items.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-3 py-3">
            <div>
              <p className="text-xs font-semibold text-[#18231F]">{item.title}</p>
              <p className="mt-0.5 text-[11px] text-[#6B7771]">{item.time}</p>
            </div>
            {item.unread && (
              <span className="rounded bg-[#EBF5F2] px-2 py-0.5 text-[10px] font-semibold text-[#08745B]">
                Unread
              </span>
            )}
          </div>
        ))}
      </div>
    </DashboardPanel>
  );
}

export function SettingsTabPanel({ roleLabel }: { roleLabel: string }) {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [whatsappUpdates, setWhatsappUpdates] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <DashboardPanel
      title={`${roleLabel} Workspace Settings`}
      description="Manage notification preferences and demo session controls"
    >
      <div className="max-w-lg space-y-4">
        <label className="flex cursor-pointer items-center justify-between rounded-md border border-[#E5EAE7] p-3">
          <div>
            <p className="text-xs font-semibold text-[#18231F]">Email Alerts</p>
            <p className="text-[11px] text-[#6B7771]">Receive enquiry and plot updates via email</p>
          </div>
          <input
            type="checkbox"
            checked={emailAlerts}
            onChange={(e) => setEmailAlerts(e.target.checked)}
            className="h-4 w-4 accent-[#08745B]"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-md border border-[#E5EAE7] p-3">
          <div>
            <p className="text-xs font-semibold text-[#18231F]">Site Visit Reminders</p>
            <p className="text-[11px] text-[#6B7771]">24-hour reminder before scheduled visits</p>
          </div>
          <input
            type="checkbox"
            checked={whatsappUpdates}
            onChange={(e) => setWhatsappUpdates(e.target.checked)}
            className="h-4 w-4 accent-[#08745B]"
          />
        </label>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSaved(true);
              window.setTimeout(() => setSaved(false), 2000);
            }}
            className="cursor-pointer rounded-md bg-[#08745B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123C32]"
          >
            Save Preferences
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#08745B]">
              <CheckCircle2 className="h-3.5 w-3.5" /> Preferences updated (Demo)
            </span>
          )}
        </div>
      </div>
    </DashboardPanel>
  );
}
