import { useMemo, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Bell,
  Building,
  Calendar,
  CheckCircle2,
  Coins,
  CreditCard,
  History,
  LayoutDashboard,
  Link2,
  LogOut,
  MessageSquare,
  PlusCircle,
  Settings,
  Trash2,
  TrendingUp,
  User,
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
import { PropertyListingWizard } from '@/components/listing-wizard/PropertyListingWizard';
import {
  DEALER_TEAM_MEMBERS,
  INITIAL_DEALER_LATCHES,
  INITIAL_DEALER_LEADS,
  INITIAL_OWNER_LISTINGS,
  INITIAL_SITE_VISITS,
  type DealerLeadRecord,
  type DealerPipelineStage,
  type LatchedListingCopy,
  type OwnerListingRecord,
} from '@/data/dashboardDemoData';
import {
  DashboardLayout,
  type DashboardNavItem,
  type DashboardNotificationItem,
} from '@/layouts/DashboardLayout';
import {
  leadLiveApi,
  propertyLiveApi,
} from '@/services/dashboardApiService';
import {
  getSellerListingsForUser,
  useDemoProperties,
} from '@/store/demoPropertyStore';
import type { PropertyListing } from '@/types/property';

const PIPELINE_STAGES: readonly DealerPipelineStage[] = [
  'New',
  'Contacted',
  'Interested',
  'Site Visit',
  'Negotiation',
  'Converted',
  'Lost',
] as const;

export function DealerDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const allProperties = useDemoProperties();
  const { data: liveDealerProps = [], refetch: refetchDealerProps } = useQuery({
    queryKey: ['dealer-live-properties', user?.id],
    queryFn: () => propertyLiveApi.fetchMyProperties(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });
  const { data: liveDealerLeads = [], refetch: refetchDealerLeads } = useQuery({
    queryKey: ['dealer-live-leads', user?.id],
    queryFn: () => leadLiveApi.fetchSellerLeads(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });

  const myListings = useMemo(
    () =>
      DEMO_MODE
        ? getSellerListingsForUser({
            userId: user?.id,
            sellerName: user?.fullName ?? 'Amit Khandelwal',
            sellerRole: 'Dealer',
          })
        : liveDealerProps,
    [allProperties, liveDealerProps, user?.fullName, user?.id],
  );
  const [editingProperty, setEditingProperty] = useState<PropertyListing | null>(null);

  const [latchedCopies, setLatchedCopies] = useState<LatchedListingCopy[]>(INITIAL_DEALER_LATCHES);
  const [leads, setLeads] = useState<DealerLeadRecord[]>(INITIAL_DEALER_LEADS);
  const [leadCredits, setLeadCredits] = useState(DEMO_MODE ? 24 : 0);

  const displayedLeads = useMemo<DealerLeadRecord[]>(() => {
    if (DEMO_MODE) return leads;
    return liveDealerLeads.map((row) => {
      const l = row as Record<string, unknown>;
      return {
        id: String(l.id ?? ''),
        buyerName: String(l.buyerName ?? ''),
        maskedContact: String(l.maskedContact ?? ''),
        requirement: String(l.requirement ?? ''),
        locality: String(l.locality ?? 'Jaipur'),
        budget: String(l.budget ?? ''),
        stage: (l.stage as DealerPipelineStage) ?? 'New',
        assignedTo: String(l.assignedTo ?? 'Unassigned'),
        creditsUsed: Number(l.creditsUsed ?? 0),
        createdAt: String(l.createdAt ?? ''),
      };
    });
  }, [leads, liveDealerLeads]);
  const [creditHistory, setCreditHistory] = useState([
    { id: 'ch-1', detail: 'Unlocked buyer lead: Rohan Malhotra (Demo)', delta: '-1', date: '2026-12-01' },
    { id: 'ch-2', detail: 'Unlocked buyer lead: Priya Saini (Demo)', delta: '-1', date: '2026-11-29' },
    { id: 'ch-3', detail: 'Demo Dealer Pro Pack Allocation', delta: '+26', date: '2026-11-15' },
  ]);

  const [notifications, setNotifications] = useState<DashboardNotificationItem[]>([
    { id: 'dn-1', title: 'Owner updated price on Vaishali Nagar latched plot', time: '1h ago', unread: true },
    { id: 'dn-2', title: 'New buyer lead assigned in Jagatpura corridor', time: '4h ago', unread: true },
  ]);

  // Edit Latch Copy modal
  const [editingLatch, setEditingLatch] = useState<LatchedListingCopy | null>(null);
  const [latchCustomTitle, setLatchCustomTitle] = useState('');
  const [latchAskingPrice, setLatchAskingPrice] = useState('');

  const convertedCount = displayedLeads.filter((l) => l.stage === 'Converted').length;
  const newLeadCount = displayedLeads.filter((l) => l.stage === 'New').length;

  const navItems: readonly DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'listings', label: 'My Listings', icon: Building, badge: myListings.length },
    { id: 'add-listing', label: editingProperty ? 'Edit Listing' : 'Add Listing', icon: PlusCircle },
    { id: 'latched', label: 'Latched Listings', icon: Link2, badge: latchedCopies.length },
    { id: 'leads', label: 'Buyer Leads', icon: Users, badge: displayedLeads.length },
    { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
    { id: 'visits', label: 'Site Visits', icon: Calendar },
    { id: 'wallet', label: 'Lead Wallet', icon: Coins, badge: leadCredits },
    { id: 'lead-history', label: 'Lead History', icon: History },
    { id: 'plans', label: 'Subscription Plans', icon: CreditCard },
    { id: 'analytics', label: 'Performance Analytics', icon: BarChart3 },
    { id: 'team', label: 'Team Management', icon: Users },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const handleSelectTab = (id: string) => {
    if (id === 'logout') {
      void logout().then(() => navigate('/login', { replace: true }));
      return;
    }
    if (id === 'add-listing') {
      setEditingProperty(null);
    }
    setActiveTab(id);
  };

  const openCreateWizard = () => {
    setEditingProperty(null);
    setActiveTab('add-listing');
  };

  const openEditWizard = (item: PropertyListing) => {
    setEditingProperty(item);
    setActiveTab('add-listing');
  };

  const filteredDealerListings = myListings.filter((item) =>
    `${item.title} ${item.locality} ${item.moderationStatus ?? 'Active'}`
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase()),
  );

  const handleLatchOwnerPlot = (source: OwnerListingRecord) => {
    if (latchedCopies.some((l) => l.sourceTitle === source.title)) return;
    setLatchedCopies((prev) => [
      {
        id: `dl-latch-${Date.now()}`,
        sourceOwner: 'Vikram Rathore (Owner)',
        sourceTitle: source.title,
        customDealerTitle: `${source.title} — Co-Brokered by ${user?.dealerDetails?.agencyName ?? 'Dealer'}`,
        locality: source.locality,
        areaSqYd: source.areaSqYd,
        sourcePriceInr: source.priceInr,
        dealerAskingInr: source.priceInr,
        sourceUpdatedNote: 'Newly latched from Owner network',
        status: 'Active',
      },
      ...prev,
    ]);
  };

  const saveEditedLatch = (e: FormEvent) => {
    e.preventDefault();
    if (!editingLatch) return;
    setLatchedCopies((prev) =>
      prev.map((item) =>
        item.id === editingLatch.id
          ? {
              ...item,
              customDealerTitle: latchCustomTitle.trim() || item.customDealerTitle,
              dealerAskingInr: Math.max(100000, Number(latchAskingPrice) || item.dealerAskingInr),
              status: 'Active',
            }
          : item,
      ),
    );
    setEditingLatch(null);
  };

  const unlockLeadWithCredit = (leadId: string) => {
    if (!DEMO_MODE) {
      void leadLiveApi.unlockLeadContact(leadId).then((res) => {
        setLeadCredits(res.remainingCredits);
        void refetchDealerLeads();
      });
      return;
    }
    if (leadCredits <= 0) return;
    setLeadCredits((c) => c - 1);
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId
          ? {
              ...l,
              creditsUsed: 1,
              maskedContact: '+91 99XXXXXX71 (Unlocked Demo Contact)',
              stage: l.stage === 'New' ? 'Contacted' : l.stage,
            }
          : l,
      ),
    );
    setCreditHistory((prev) => [
      {
        id: `ch-${Date.now()}`,
        detail: `Unlocked lead ${leadId} (Demo)`,
        delta: '-1',
        date: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  return (
    <DashboardLayout
      workspaceTitle="Dealer Workspace"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      notifications={notifications}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search listings or leads..."
    >
      <DemoDashboardNotice />

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
            <DashboardStatCard label="Total Listings" value={myListings.length} icon={Building} tone="primary" />
            <DashboardStatCard
              label="Active Listings"
              value={myListings.filter((l) => (l.moderationStatus ?? 'Active') === 'Active').length}
              icon={CheckCircle2}
              tone="primary"
            />
            <DashboardStatCard label="Latched Listings" value={latchedCopies.length} icon={Link2} />
            <DashboardStatCard label="New Leads" value={newLeadCount} icon={Users} tone="amber" />
            <DashboardStatCard label="Available Lead Credits" value={leadCredits} icon={Coins} tone="primary" />
            <DashboardStatCard label="Converted Leads" value={convertedCount} icon={TrendingUp} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <DashboardPanel
              title="Latched Listing Copies (Listing Latch Network)"
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab('latched')}
                  className="cursor-pointer text-xs font-semibold text-[#08745B] hover:underline"
                >
                  Manage Latches &rarr;
                </button>
              }
            >
              <div className="space-y-3">
                {latchedCopies.map((copy) => (
                  <div
                    key={copy.id}
                    className="rounded-md border border-[#E5EAE7] p-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-[#18231F]">{copy.customDealerTitle}</p>
                      <StatusPill status={copy.status} />
                    </div>
                    <p className="mt-1 text-[11px] text-[#6B7771]">
                      Source: {copy.sourceOwner} · {copy.sourceUpdatedNote}
                    </p>
                  </div>
                ))}
              </div>
            </DashboardPanel>

            <DashboardPanel
              title="Enquiry Pipeline Summary"
              action={
                <button
                  type="button"
                  onClick={() => setActiveTab('leads')}
                  className="cursor-pointer text-xs font-semibold text-[#08745B] hover:underline"
                >
                  Open Pipeline &rarr;
                </button>
              }
            >
              <div className="space-y-2.5">
                {displayedLeads.map((lead) => (
                  <div
                    key={lead.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5EAE7] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#18231F]">{lead.buyerName}</p>
                      <p className="text-[11px] text-[#6B7771]">
                        {lead.locality} · {lead.budget}
                      </p>
                    </div>
                    <StatusPill status={lead.stage} />
                  </div>
                ))}
              </div>
            </DashboardPanel>
          </div>
        </>
      )}

      {activeTab === 'listings' && (
        <DashboardPanel
          title={`My Dealer Inventory (${filteredDealerListings.length})`}
          action={
            <button
              type="button"
              onClick={openCreateWizard}
              className="cursor-pointer rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white"
            >
              + Add Listing
            </button>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                  <th className="py-2 pr-4">Title</th>
                  <th className="py-2 pr-4">Locality</th>
                  <th className="py-2 pr-4">Area</th>
                  <th className="py-2 pr-4">Price</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE7]">
                {filteredDealerListings.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4 font-semibold text-[#18231F]">{item.title}</td>
                    <td className="py-3 pr-4 text-[#6B7771]">{item.locality}</td>
                    <td className="py-3 pr-4">{item.areaDisplay}</td>
                    <td className="py-3 pr-4 font-bold">{item.priceDisplay}</td>
                    <td className="py-3 pr-4">
                      <StatusPill status={item.moderationStatus ?? 'Active'} />
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => openEditWizard(item)}
                        className="cursor-pointer rounded border border-[#08745B] px-2.5 py-1 text-xs font-semibold text-[#08745B] hover:bg-[#EBF5F2]"
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'add-listing' && (
        <PropertyListingWizard
          sellerContext={{
            userId: user?.id,
            sellerName: user?.fullName ?? 'Amit Khandelwal',
            sellerRole: 'Dealer',
            companyName: user?.dealerDetails?.agencyName,
          }}
          editingListing={editingProperty}
          onCancel={() => {
            setEditingProperty(null);
            setActiveTab('listings');
          }}
          onSaved={() => {
            if (!DEMO_MODE) {
              void refetchDealerProps();
            }
          }}
        />
      )}

      {activeTab === 'latched' && (
        <div className="space-y-6">
          <DashboardPanel
            title={`My Latched Copies (${latchedCopies.length})`}
            description="Edit your independent latched listing copy without affecting the owner's source record."
          >
            <div className="space-y-3">
              {latchedCopies.map((copy) => (
                <div
                  key={copy.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5EAE7] p-4 text-xs"
                >
                  <div className="max-w-xl">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#18231F]">{copy.customDealerTitle}</p>
                      <StatusPill status={copy.status} />
                    </div>
                    <p className="mt-1 text-[#6B7771]">
                      Source Owner: {copy.sourceOwner} · {copy.locality} · {copy.areaSqYd} sq. yd. ·
                      Your Asking: ₹{(copy.dealerAskingInr / 100000).toFixed(2)} Lakh
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-[#08745B]">
                      {copy.sourceUpdatedNote}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingLatch(copy);
                        setLatchCustomTitle(copy.customDealerTitle);
                        setLatchAskingPrice(String(copy.dealerAskingInr));
                      }}
                      className="cursor-pointer rounded border border-[#08745B] px-3 py-1.5 font-semibold text-[#08745B]"
                    >
                      Edit Latch Copy
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLatchedCopies((prev) => prev.filter((item) => item.id !== copy.id))
                      }
                      aria-label="Remove latch"
                      className="cursor-pointer rounded border border-rose-200 p-1.5 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </DashboardPanel>

          <DashboardPanel title="Available Owner Listings to Latch (Demo Network)">
            <div className="space-y-2.5">
              {INITIAL_OWNER_LISTINGS.filter((o) => o.latchAllowed).map((ownerPlot) => {
                const alreadyLatched = latchedCopies.some(
                  (c) => c.sourceTitle === ownerPlot.title,
                );
                return (
                  <div
                    key={ownerPlot.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5EAE7] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#18231F]">{ownerPlot.title}</p>
                      <p className="text-[#6B7771]">
                        {ownerPlot.locality} · {ownerPlot.areaSqYd} sq. yd. · ₹
                        {(ownerPlot.priceInr / 100000).toFixed(2)} Lakh
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyLatched}
                      onClick={() => handleLatchOwnerPlot(ownerPlot)}
                      className="cursor-pointer rounded-md bg-[#08745B] px-3 py-1.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {alreadyLatched ? 'Already Latched' : 'Latch Listing'}
                    </button>
                  </div>
                );
              })}
            </div>
          </DashboardPanel>
        </div>
      )}

      {(activeTab === 'leads' || activeTab === 'enquiries') && (
        <DashboardPanel
          title="Buyer Lead Pipeline"
          description="Move leads through the 7-stage pipeline, assign to team members, or unlock masked contacts using credits."
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                  <th className="py-2 pr-4">Buyer &amp; Requirement</th>
                  <th className="py-2 pr-4">Contact</th>
                  <th className="py-2 pr-4">Pipeline Stage</th>
                  <th className="py-2 pr-4">Assigned To</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE7]">
                {displayedLeads.map((lead) => (
                  <tr key={lead.id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#18231F]">{lead.buyerName}</p>
                      <p className="text-[11px] text-[#6B7771]">
                        {lead.requirement} · {lead.locality} ({lead.budget})
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-[#6B7771]">{lead.maskedContact}</td>
                    <td className="py-3 pr-4">
                      <select
                        value={lead.stage}
                        onChange={(e) => {
                          const nextStage = e.target.value as DealerPipelineStage;
                          if (DEMO_MODE) {
                            setLeads((prev) =>
                              prev.map((l) =>
                                l.id === lead.id ? { ...l, stage: nextStage } : l,
                              ),
                            );
                          } else {
                            void leadLiveApi
                              .updateLeadPipeline(lead.id, { stage: nextStage })
                              .then(() => refetchDealerLeads());
                          }
                        }}
                        aria-label={`Pipeline stage for ${lead.buyerName}`}
                        className="h-8 rounded border border-[#E5EAE7] bg-white px-2 text-xs font-semibold"
                      >
                        {PIPELINE_STAGES.map((stage) => (
                          <option key={stage} value={stage}>
                            {stage}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 pr-4">
                      <select
                        value={lead.assignedTo}
                        onChange={(e) =>
                          setLeads((prev) =>
                            prev.map((l) =>
                              l.id === lead.id ? { ...l, assignedTo: e.target.value } : l,
                            ),
                          )
                        }
                        aria-label={`Assign ${lead.buyerName}`}
                        className="h-8 rounded border border-[#E5EAE7] bg-white px-2 text-xs"
                      >
                        <option value="Unassigned">Unassigned</option>
                        {DEALER_TEAM_MEMBERS.map((m) => (
                          <option key={m.id} value={m.name}>
                            {m.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3">
                      {lead.creditsUsed === 0 ? (
                        <button
                          type="button"
                          onClick={() => unlockLeadWithCredit(lead.id)}
                          className="cursor-pointer rounded bg-[#08745B] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Use 1 Credit
                        </button>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#08745B]">Unlocked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'visits' && (
        <DashboardPanel title="Dealer Site Visits">
          <div className="space-y-3">
            {INITIAL_SITE_VISITS.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5EAE7] p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#18231F]">{v.propertyTitle}</p>
                  <p className="text-[#6B7771]">
                    {v.buyerOrVisitor} · {v.date} ({v.slot})
                  </p>
                </div>
                <StatusPill status={v.status} />
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {(activeTab === 'wallet' || activeTab === 'lead-history') && (
        <DashboardPanel
          title={`Lead Credits Wallet (${leadCredits} Available — Demo)`}
          action={
            <button
              type="button"
              onClick={() => {
                setLeadCredits((c) => c + 10);
                setCreditHistory((prev) => [
                  {
                    id: `ch-${Date.now()}`,
                    detail: 'Added 10 Demo Lead Credits',
                    delta: '+10',
                    date: new Date().toISOString().slice(0, 10),
                  },
                  ...prev,
                ]);
              }}
              className="cursor-pointer rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white"
            >
              + Add 10 Demo Credits
            </button>
          }
        >
          <div className="divide-y divide-[#E5EAE7] text-xs">
            {creditHistory.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2.5">
                <div>
                  <p className="font-medium text-[#18231F]">{item.detail}</p>
                  <p className="text-[11px] text-[#6B7771]">{item.date}</p>
                </div>
                <span
                  className={
                    item.delta.startsWith('+')
                      ? 'font-bold text-[#08745B]'
                      : 'font-bold text-rose-700'
                  }
                >
                  {item.delta}
                </span>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'plans' && (
        <DashboardPanel title="Dealer Subscription Plans (Demo)">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              { name: 'Dealer Basic (Demo)', price: '₹1,499/mo', credits: '15 Lead Credits · 5 Latches' },
              { name: 'Dealer Pro (Active Demo)', price: '₹3,499/mo', credits: '45 Lead Credits · 20 Latches' },
              { name: 'Agency Scale (Demo)', price: '₹6,999/mo', credits: '120 Lead Credits · Unlimited Latches' },
            ].map((plan) => (
              <div key={plan.name} className="rounded-md border border-[#E5EAE7] p-4 text-xs">
                <p className="font-bold text-[#18231F]">{plan.name}</p>
                <p className="mt-1 text-lg font-bold text-[#08745B]">{plan.price}</p>
                <p className="mt-1 text-[#6B7771]">{plan.credits}</p>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'analytics' && (
        <DashboardPanel title="Dealer Funnel Analytics (Demo Data)">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-xs">
            {PIPELINE_STAGES.map((stage) => (
              <div key={stage} className="rounded-md border border-[#E5EAE7] p-3">
                <p className="text-[#6B7771]">{stage}</p>
                <p className="mt-1 text-lg font-bold text-[#18231F]">
                  {leads.filter((l) => l.stage === stage).length} leads
                </p>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'team' && (
        <DashboardPanel title="Agency Team Management (Demo)">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {DEALER_TEAM_MEMBERS.map((member) => (
              <div key={member.id} className="rounded-md border border-[#E5EAE7] p-4 text-xs">
                <p className="text-sm font-bold text-[#18231F]">{member.name}</p>
                <p className="text-[#6B7771]">{member.role}</p>
                <p className="mt-2 font-semibold text-[#08745B]">
                  {member.activeLeads} active leads · {member.closed} converted
                </p>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'profile' && (
        <DashboardPanel title="Dealer Agency Profile">
          <div className="grid max-w-2xl grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#6B7771]">Dealer Name</p>
              <p className="mt-0.5 font-semibold">{user?.fullName}</p>
            </div>
            <div>
              <p className="text-[#6B7771]">Agency</p>
              <p className="mt-0.5 font-semibold">{user?.dealerDetails?.agencyName}</p>
            </div>
            <div>
              <p className="text-[#6B7771]">Operating Corridors</p>
              <p className="mt-0.5 font-semibold">
                {user?.dealerDetails?.operatingLocations.join(', ')}
              </p>
            </div>
            <div>
              <p className="text-[#6B7771]">GSTIN (Demo)</p>
              <p className="mt-0.5 font-semibold">{user?.dealerDetails?.gstin ?? 'N/A'}</p>
            </div>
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

      {activeTab === 'settings' && <SettingsTabPanel roleLabel="Dealer" />}

      {editingLatch && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
        >
          <form
            onSubmit={saveEditedLatch}
            className="w-full max-w-md space-y-4 rounded-lg border border-[#E5EAE7] bg-white p-5 shadow-lg"
          >
            <h3 className="text-sm font-bold text-[#18231F]">Edit Independent Latched Copy</h3>
            <div>
              <label className="mb-1 block text-xs font-semibold">Custom Dealer Title</label>
              <input
                type="text"
                value={latchCustomTitle}
                onChange={(e) => setLatchCustomTitle(e.target.value)}
                className="h-9 w-full rounded-md border border-[#E5EAE7] px-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Asking Price (₹)</label>
              <input
                type="number"
                value={latchAskingPrice}
                onChange={(e) => setLatchAskingPrice(e.target.value)}
                className="h-9 w-full rounded-md border border-[#E5EAE7] px-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingLatch(null)}
                className="cursor-pointer rounded-md border border-[#E5EAE7] px-3 py-1.5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cursor-pointer rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Save Latch Copy
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
