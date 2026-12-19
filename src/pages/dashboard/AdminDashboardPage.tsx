import { useMemo, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Building,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Coins,
  CreditCard,
  FileText,
  Grid,
  LayoutDashboard,
  Link2,
  LogOut,
  MapPin,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { DEMO_MODE } from '@/config/demoMode';
import {
  NotificationsTabPanel,
  SettingsTabPanel,
} from '@/components/dashboard/DashboardSharedPanels';
import {
  DashboardPanel,
  DashboardStatCard,
  DemoDashboardNotice,
  StatusPill,
} from '@/components/dashboard/DashboardWidgets';
import { LegalStatusBadge } from '@/components/ui/LegalStatusBadge';
import {
  INITIAL_ADMIN_AUDIT_LOGS,
  INITIAL_LATCH_REQUESTS,
  type OwnerListingStatus,
} from '@/data/dashboardDemoData';
import { DEMO_PROJECTS } from '@/data/demoProjects';
import { DEMO_USERS } from '@/data/demoUsers';
import { JAIPUR_POPULAR_LOCALITIES } from '@/data/searchOptions';
import {
  DashboardLayout,
  type DashboardNavItem,
  type DashboardNotificationItem,
} from '@/layouts/DashboardLayout';
import { adminLiveApi } from '@/services/dashboardApiService';
import {
  updateDemoPropertyStatus,
  useDemoProperties,
} from '@/store/demoPropertyStore';
import type { UserRole } from '@/types/user';

interface ManagedUserRow {
  id: string;
  name: string;
  mobile: string;
  role: UserRole;
  city: string;
  status: 'Active' | 'Suspended';
}

export function AdminDashboardPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const [managedUsers, setManagedUsers] = useState<ManagedUserRow[]>(
    DEMO_USERS.map((u) => ({
      id: u.user.id,
      name: u.user.fullName,
      mobile: u.mobile,
      role: u.role,
      city: u.user.city,
      status: u.user.status,
    })),
  );

  const allProperties = useDemoProperties();
  const { data: liveAdminUsers = [], refetch: refetchAdminUsers } = useQuery({
    queryKey: ['admin-live-users'],
    queryFn: () => adminLiveApi.fetchUsers(),
    enabled: !DEMO_MODE,
  });
  const { data: liveAdminQueue = [], refetch: refetchAdminQueue } = useQuery({
    queryKey: ['admin-live-queue'],
    queryFn: () => adminLiveApi.fetchPropertyQueue(),
    enabled: !DEMO_MODE,
  });

  const effectiveUsers = useMemo<ManagedUserRow[]>(() => {
    if (DEMO_MODE) return managedUsers;
    return liveAdminUsers.map((u) => ({
      id: u.id,
      name: u.fullName,
      mobile: u.mobile,
      role: u.role,
      city: u.city,
      status: u.status,
    }));
  }, [liveAdminUsers, managedUsers]);

  const approvalQueue = useMemo(() => {
    const source = DEMO_MODE ? allProperties : liveAdminQueue;
    const rank = (status: string) => {
      if (status === 'Pending Review') return 0;
      if (status === 'Draft') return 1;
      if (status === 'Rejected') return 2;
      return 3;
    };
    return [...source].sort(
      (a, b) => rank(a.moderationStatus ?? 'Active') - rank(b.moderationStatus ?? 'Active'),
    );
  }, [allProperties, liveAdminQueue]);

  const [subscriptionPlans, setSubscriptionPlans] = useState([
    { id: 'plan-1', name: 'Dealer Starter (Demo)', price: '₹1,499/mo', credits: 15, activeUsers: 18 },
    { id: 'plan-2', name: 'Dealer Pro (Demo)', price: '₹3,499/mo', credits: 45, activeUsers: 11 },
    { id: 'plan-3', name: 'Builder Township (Demo)', price: '₹12,999/mo', credits: 150, activeUsers: 5 },
  ]);
  const [newPlanName, setNewPlanName] = useState('');
  const [newPlanPrice, setNewPlanPrice] = useState('₹4,999/mo');

  const [locations, setLocations] = useState<string[]>([...JAIPUR_POPULAR_LOCALITIES]);
  const [newLocationInput, setNewLocationInput] = useState('');
  const [auditLogs, setAuditLogs] = useState<
    Array<{
      id: string;
      actor: string;
      action: string;
      target: string;
      timestamp: string;
    }>
  >(() => INITIAL_ADMIN_AUDIT_LOGS.map((entry) => ({ ...entry })));
  const [complaints, setComplaints] = useState([
    {
      id: 'cmp-1',
      title: 'Duplicate latched copy dispute on Jagatpura plot (Demo)',
      status: 'Pending',
    },
    {
      id: 'cmp-2',
      title: 'Outdated price reported on Ajmer Road listing (Demo)',
      status: 'Active',
    },
  ]);

  const [notifications, setNotifications] = useState<DashboardNotificationItem[]>([
    { id: 'an-1', title: '1 property listing awaiting approval review (Demo)', time: '30m ago', unread: true },
    { id: 'an-2', title: '1 RERA document verification submitted (Demo)', time: '2h ago', unread: true },
  ]);

  const pendingApprovals = approvalQueue.filter(
    (i) => (i.moderationStatus ?? 'Active') === 'Pending Review',
  ).length;

  const navItems: readonly DashboardNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'User Management', icon: Users, badge: managedUsers.length },
    { id: 'buyers', label: 'Buyers', icon: Users },
    { id: 'owners', label: 'Owners', icon: UserCheck },
    { id: 'dealers', label: 'Dealers', icon: Users },
    { id: 'builders', label: 'Builders', icon: Building2 },
    { id: 'listings', label: 'Property Listings', icon: Building, badge: allProperties.length },
    { id: 'approvals', label: 'Listing Approvals', icon: ClipboardCheck, badge: pendingApprovals },
    { id: 'projects', label: 'Projects', icon: Building2, badge: DEMO_PROJECTS.length },
    { id: 'township-inventory', label: 'Township Inventory', icon: Grid },
    { id: 'latches', label: 'Listing Latches', icon: Link2 },
    { id: 'leads', label: 'Buyer Leads', icon: Users },
    { id: 'lead-distribution', label: 'Lead Distribution', icon: Activity },
    { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'lead-wallet', label: 'Lead Wallet', icon: Coins },
    { id: 'rera-review', label: 'RERA / Legal Review', icon: ShieldCheck },
    { id: 'verifications', label: 'Verification Requests', icon: CheckCircle2 },
    { id: 'complaints', label: 'Complaints', icon: AlertTriangle, badge: complaints.length },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'cms', label: 'CMS Management', icon: FileText },
    { id: 'locations', label: 'Location Management', icon: MapPin, badge: locations.length },
    { id: 'settings', label: 'Platform Settings', icon: Settings },
    { id: 'audit-logs', label: 'Audit Logs', icon: Activity },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const handleSelectTab = (id: string) => {
    if (id === 'logout') {
      void logout().then(() => navigate('/login', { replace: true }));
      return;
    }
    setActiveTab(id);
  };

  const addAudit = (action: string, target: string) => {
    setAuditLogs((prev) => [
      {
        id: `aud-${Date.now()}`,
        actor: 'Platform Operations Admin',
        action,
        target,
        timestamp: 'Just now (Demo)',
      },
      ...prev,
    ]);
  };

  const toggleUserStatus = (id: string) => {
    if (!DEMO_MODE) {
      const target = effectiveUsers.find((u) => u.id === id);
      if (!target) return;
      const nextStatus = target.status === 'Active' ? 'Suspended' : 'Active';
      void adminLiveApi.updateUserStatus(id, nextStatus).then(() => refetchAdminUsers());
      return;
    }
    setManagedUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        const nextStatus = u.status === 'Active' ? 'Suspended' : 'Active';
        addAudit(`Changed user status to ${nextStatus}`, u.name);
        return { ...u, status: nextStatus };
      }),
    );
  };

  const handleApprovalAction = (id: string, nextStatus: OwnerListingStatus) => {
    if (!DEMO_MODE) {
      void adminLiveApi.moderateProperty(id, nextStatus).then(() => refetchAdminQueue());
      return;
    }
    updateDemoPropertyStatus(id, nextStatus);
    addAudit(`Set listing status to ${nextStatus}`, id);
  };

  const handleCreatePlan = (e: FormEvent) => {
    e.preventDefault();
    if (!newPlanName.trim()) return;
    setSubscriptionPlans((prev) => [
      ...prev,
      { id: `plan-${Date.now()}`, name: newPlanName.trim(), price: newPlanPrice, credits: 30, activeUsers: 0 },
    ]);
    addAudit('Created demo subscription plan', newPlanName.trim());
    setNewPlanName('');
  };

  const filteredRoleUsers = useMemo(() => {
    const roleFilterMap: Record<string, UserRole | undefined> = {
      buyers: 'BUYER',
      owners: 'OWNER',
      dealers: 'DEALER',
      builders: 'BUILDER',
    };
    const roleFilter = roleFilterMap[activeTab];
    return effectiveUsers.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (
        searchQuery.trim() &&
        !`${u.name} ${u.mobile} ${u.role}`.toLowerCase().includes(searchQuery.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [activeTab, effectiveUsers, searchQuery]);

  return (
    <DashboardLayout
      workspaceTitle="Super Admin Console"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      notifications={notifications}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search users, plots, logs..."
    >
      <DemoDashboardNotice label="DEMO ADMIN CONSOLE – All financial metrics, user counts, RERA reviews, and audit entries are simulated demonstration data." />

      {activeTab === 'dashboard' && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <DashboardStatCard label="Total Users (Demo)" value={managedUsers.length} icon={Users} tone="primary" />
            <DashboardStatCard
              label="Active Users (Demo)"
              value={managedUsers.filter((u) => u.status === 'Active').length}
              icon={UserCheck}
              tone="primary"
            />
            <DashboardStatCard label="Total Listings (Demo)" value={allProperties.length} icon={Building} />
            <DashboardStatCard label="Pending Approvals" value={pendingApprovals} icon={ClipboardCheck} tone="amber" />
            <DashboardStatCard label="Total Projects (Demo)" value={DEMO_PROJECTS.length} icon={Building2} />
            <DashboardStatCard label="Total Leads (Demo)" value={48} icon={Users} />
            <DashboardStatCard label="Active Subscriptions (Demo)" value={34} icon={CreditCard} />
            <DashboardStatCard label="Platform Revenue (Demo)" value="₹2.48 L" subtext="Simulated figure" icon={BarChart3} tone="primary" />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <DashboardPanel
              title="Pending Listing Approvals"
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab('approvals')}
                  className="cursor-pointer text-xs font-semibold text-[#08745B] hover:underline"
                >
                  Open Queue &rarr;
                </button>
              }
            >
              <div className="space-y-2.5">
                {approvalQueue.slice(0, 5).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5EAE7] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#18231F]">{item.title}</p>
                      <p className="text-[#6B7771]">
                        {item.locality} · {item.areaDisplay} · {item.sellerType}
                      </p>
                    </div>
                    <StatusPill status={item.moderationStatus ?? 'Active'} />
                  </div>
                ))}
              </div>
            </DashboardPanel>

            <DashboardPanel title="Recent Audit Logs (Demo)">
              <div className="space-y-2.5">
                {auditLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="rounded-md border border-[#E5EAE7] p-3 text-xs">
                    <p className="font-semibold text-[#18231F]">{log.action}</p>
                    <p className="mt-0.5 text-[11px] text-[#6B7771]">
                      {log.actor} · Target: {log.target} · {log.timestamp}
                    </p>
                  </div>
                ))}
              </div>
            </DashboardPanel>
          </div>
        </>
      )}

      {(activeTab === 'users' ||
        activeTab === 'buyers' ||
        activeTab === 'owners' ||
        activeTab === 'dealers' ||
        activeTab === 'builders') && (
        <DashboardPanel title={`User Accounts (${filteredRoleUsers.length})`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                  <th className="py-2 pr-4">Name</th>
                  <th className="py-2 pr-4">Mobile</th>
                  <th className="py-2 pr-4">Role</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE7]">
                {filteredRoleUsers.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 pr-4 font-semibold text-[#18231F]">{u.name}</td>
                    <td className="py-3 pr-4 text-[#6B7771]">+91 {u.mobile}</td>
                    <td className="py-3 pr-4">{u.role}</td>
                    <td className="py-3 pr-4">
                      <StatusPill status={u.status} />
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        disabled={u.role === 'SUPER_ADMIN'}
                        onClick={() => toggleUserStatus(u.id)}
                        className="cursor-pointer rounded border border-[#E5EAE7] px-2.5 py-1 font-semibold hover:border-[#08745B] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {u.status === 'Active' ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashboardPanel>
      )}

      {(activeTab === 'approvals' || activeTab === 'listings') && (
        <DashboardPanel title={`Listing Moderation & Approvals (${approvalQueue.length})`}>
          <div className="space-y-3">
            {approvalQueue.slice(0, activeTab === 'approvals' ? 20 : 50).map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5EAE7] p-4 text-xs"
              >
                <div>
                  <p className="text-sm font-bold text-[#18231F]">{item.title}</p>
                  <p className="text-[#6B7771]">
                    {item.locality}, {item.city} · {item.areaDisplay} · {item.priceDisplay} ·{' '}
                    {item.sellerType} ({item.seller.name})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={item.moderationStatus ?? 'Active'} />
                  <button
                    type="button"
                    onClick={() => handleApprovalAction(item.id, 'Active')}
                    className="cursor-pointer rounded bg-[#08745B] px-3 py-1.5 font-semibold text-white"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprovalAction(item.id, 'Rejected')}
                    className="cursor-pointer rounded border border-rose-200 px-3 py-1.5 font-semibold text-rose-700"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {(activeTab === 'projects' ||
        activeTab === 'township-inventory' ||
        activeTab === 'rera-review' ||
        activeTab === 'verifications') && (
        <DashboardPanel title="Township Projects & RERA / Legal Review (Demo)">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                  <th className="py-2 pr-4">Project</th>
                  <th className="py-2 pr-4">Developer</th>
                  <th className="py-2 pr-4">RERA Status</th>
                  <th className="py-2 pr-4">Demo RERA Ref</th>
                  <th className="py-2">Layout Approval</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE7]">
                {DEMO_PROJECTS.map((proj) => (
                  <tr key={proj.id}>
                    <td className="py-3 pr-4 font-semibold">{proj.name}</td>
                    <td className="py-3 pr-4 text-[#6B7771]">{proj.developerName}</td>
                    <td className="py-3 pr-4">
                      <LegalStatusBadge status={proj.legal.reraStatus} />
                    </td>
                    <td className="py-3 pr-4 text-[#6B7771]">
                      {proj.legal.reraNumber ?? 'N/A'}
                    </td>
                    <td className="py-3">
                      <LegalStatusBadge status={proj.legal.layoutApprovalStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashboardPanel>
      )}

      {(activeTab === 'subscriptions' ||
        activeTab === 'payments' ||
        activeTab === 'lead-wallet') && (
        <div className="space-y-6">
          <DashboardPanel title="Subscription Plans & Platform Revenue (Demo)">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {subscriptionPlans.map((plan) => (
                <div key={plan.id} className="rounded-md border border-[#E5EAE7] p-4 text-xs">
                  <p className="font-bold text-[#18231F]">{plan.name}</p>
                  <p className="mt-1 text-lg font-bold text-[#08745B]">{plan.price}</p>
                  <p className="mt-1 text-[#6B7771]">
                    {plan.credits} lead credits · {plan.activeUsers} demo subscribers
                  </p>
                </div>
              ))}
            </div>

            <form onSubmit={handleCreatePlan} className="mt-5 flex flex-wrap gap-2 border-t border-[#E5EAE7] pt-4">
              <input
                type="text"
                value={newPlanName}
                onChange={(e) => setNewPlanName(e.target.value)}
                placeholder="New plan name..."
                className="h-9 rounded-md border border-[#E5EAE7] px-3 text-xs"
              />
              <input
                type="text"
                value={newPlanPrice}
                onChange={(e) => setNewPlanPrice(e.target.value)}
                placeholder="Price"
                className="h-9 w-32 rounded-md border border-[#E5EAE7] px-3 text-xs"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-md bg-[#08745B] px-4 py-1.5 text-xs font-semibold text-white"
              >
                Create Subscription Plan
              </button>
            </form>
          </DashboardPanel>
        </div>
      )}

      {activeTab === 'locations' && (
        <DashboardPanel title={`Jaipur Corridor & Location Management (${locations.length})`}>
          <div className="mb-4 flex gap-2">
            <input
              type="text"
              value={newLocationInput}
              onChange={(e) => setNewLocationInput(e.target.value)}
              placeholder="Add Jaipur corridor..."
              className="h-9 rounded-md border border-[#E5EAE7] px-3 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                const t = newLocationInput.trim();
                if (!t || locations.includes(t)) return;
                setLocations((prev) => [...prev, t]);
                addAudit('Added corridor location', t);
                setNewLocationInput('');
              }}
              className="cursor-pointer rounded-md bg-[#08745B] px-4 py-1.5 text-xs font-semibold text-white"
            >
              Add Location
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {locations.map((loc) => (
              <span
                key={loc}
                className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-3 py-1.5 text-xs font-medium"
              >
                {loc}
              </span>
            ))}
          </div>
        </DashboardPanel>
      )}

      {(activeTab === 'complaints' || activeTab === 'latches') && (
        <DashboardPanel title="Listing Latches & Complaints Moderation (Demo)">
          <div className="space-y-3">
            {complaints.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5EAE7] p-3 text-xs"
              >
                <span className="font-semibold text-[#18231F]">{c.title}</span>
                <div className="flex items-center gap-2">
                  <StatusPill status={c.status} />
                  <button
                    type="button"
                    onClick={() => {
                      setComplaints((prev) =>
                        prev.map((item) =>
                          item.id === c.id ? { ...item, status: 'Completed' } : item,
                        ),
                      );
                      addAudit('Resolved complaint', c.id);
                    }}
                    className="cursor-pointer rounded border border-[#08745B] px-2.5 py-1 font-semibold text-[#08745B]"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            ))}
            {INITIAL_LATCH_REQUESTS.map((lr) => (
              <div
                key={lr.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-3 text-xs"
              >
                <span>
                  Latch: {lr.dealerName} &rarr; {lr.listingTitle}
                </span>
                <StatusPill status={lr.status} />
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {(activeTab === 'leads' ||
        activeTab === 'lead-distribution' ||
        activeTab === 'reports' ||
        activeTab === 'cms') && (
        <DashboardPanel
          title={`${navItems.find((n) => n.id === activeTab)?.label ?? 'Administration'} (Demo)`}
        >
          <p className="text-xs leading-relaxed text-[#6B7771]">
            Lead distribution rules, CMS landing blocks, and downloadable marketplace reports are
            configured here for demonstration. Live metrics and exports connect to the backend API in
            Phase 5.
          </p>
        </DashboardPanel>
      )}

      {activeTab === 'audit-logs' && (
        <DashboardPanel title={`Audit History (${auditLogs.length})`}>
          <div className="divide-y divide-[#E5EAE7] text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <p className="font-semibold text-[#18231F]">{log.action}</p>
                  <p className="text-[11px] text-[#6B7771]">
                    {log.actor} · Target: {log.target}
                  </p>
                </div>
                <span className="text-[11px] text-[#6B7771]">{log.timestamp}</span>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'notifications' && (
        <NotificationsTabPanel
          items={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
        />
      )}

      {activeTab === 'settings' && <SettingsTabPanel roleLabel="Super Admin" />}
    </DashboardLayout>
  );
}
