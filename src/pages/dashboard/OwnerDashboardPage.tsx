import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Bell,
  Building,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  LayoutDashboard,
  Link2,
  LogOut,
  MessageSquare,
  PlusCircle,
  Settings,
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
  INITIAL_LATCH_REQUESTS,
  INITIAL_SITE_VISITS,
  type LatchRequestRecord,
  type SiteVisitRecord,
} from '@/data/dashboardDemoData';
import {
  DashboardLayout,
  type DashboardNavItem,
  type DashboardNotificationItem,
} from '@/layouts/DashboardLayout';
import {
  latchingLiveApi,
  leadLiveApi,
  propertyLiveApi,
} from '@/services/dashboardApiService';
import {
  getSellerListingsForUser,
  toggleDemoPropertyLatch,
  useDemoProperties,
} from '@/store/demoPropertyStore';
import type { PropertyListing } from '@/types/property';

export function OwnerDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const allProperties = useDemoProperties();
  const { data: liveOwnerProperties = [], refetch: refetchOwnerProps } = useQuery({
    queryKey: ['owner-live-properties', user?.id],
    queryFn: () => propertyLiveApi.fetchMyProperties(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });
  const { data: liveOwnerLeads = [] } = useQuery({
    queryKey: ['owner-live-leads', user?.id],
    queryFn: () => leadLiveApi.fetchSellerLeads(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });
  const { data: liveOwnerVisits = [], refetch: refetchOwnerVisits } = useQuery({
    queryKey: ['owner-live-visits', user?.id],
    queryFn: () => leadLiveApi.fetchSiteVisits(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });
  const { data: liveIncomingLatches = [], refetch: refetchIncomingLatches } = useQuery({
    queryKey: ['owner-live-latches', user?.id],
    queryFn: () => latchingLiveApi.fetchIncomingRequests(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });

  const listings = useMemo(
    () =>
      DEMO_MODE
        ? getSellerListingsForUser({
            userId: user?.id,
            sellerName: user?.fullName ?? 'Vikram Rathore',
            sellerRole: 'Owner',
          })
        : liveOwnerProperties,
    [allProperties, liveOwnerProperties, user?.fullName, user?.id],
  );
  const [editingProperty, setEditingProperty] = useState<PropertyListing | null>(null);
  const [latchRequests, setLatchRequests] = useState<LatchRequestRecord[]>(INITIAL_LATCH_REQUESTS);
  const [siteVisits, setSiteVisits] = useState<SiteVisitRecord[]>(INITIAL_SITE_VISITS);

  const displayedLatchRequests = useMemo<LatchRequestRecord[]>(() => {
    if (DEMO_MODE) return latchRequests;
    return liveIncomingLatches.map((item) => {
      const r = item as Record<string, unknown>;
      const dealer = r.dealerId as Record<string, unknown> | undefined;
      const prop = r.propertyId as Record<string, unknown> | undefined;
      const dealerMeta = dealer?.dealerDetails as Record<string, unknown> | undefined;
      return {
        id: String(r._id ?? r.id ?? ''),
        listingId: String(prop?._id ?? ''),
        listingTitle: String(prop?.title ?? 'Plot Listing'),
        dealerName: String(dealer?.fullName ?? 'Dealer'),
        agencyName: String(dealerMeta?.agencyName ?? 'Agency'),
        commissionNote: String(r.commissionNote ?? 'Standard split'),
        status: (r.status as LatchRequestRecord['status']) ?? 'Pending',
      };
    });
  }, [latchRequests, liveIncomingLatches]);

  const displayedSiteVisits = useMemo<SiteVisitRecord[]>(() => {
    if (DEMO_MODE) return siteVisits;
    return liveOwnerVisits.map((item) => {
      const v = item as Record<string, unknown>;
      return {
        id: String(v._id ?? v.id ?? ''),
        propertyTitle: String(v.propertyTitle ?? 'Plot Site Visit'),
        location: String(v.location ?? 'Jaipur'),
        buyerOrVisitor: String(v.buyerName ?? 'Buyer'),
        date: String(v.visitDate ?? ''),
        slot: String(v.slot ?? ''),
        status: (v.status as SiteVisitRecord['status']) ?? 'Pending',
      };
    });
  }, [liveOwnerVisits, siteVisits]);
  const [notifications, setNotifications] = useState<DashboardNotificationItem[]>([
    { id: 'on-1', title: 'New latch request from West Jaipur Realty (Demo)', time: '3h ago', unread: true },
    { id: 'on-2', title: 'Buyer enquiry consent granted on Jagatpura plot', time: '1d ago', unread: false },
  ]);

  const activeCount = listings.filter((l) => (l.moderationStatus ?? 'Active') === 'Active').length;
  const pendingCount = listings.filter((l) => (l.moderationStatus ?? 'Active') === 'Pending Review').length;
  const totalViews = listings.reduce((acc, item) => acc + (item.viewsCount ?? 0), 0);
  const totalEnquiries = listings.reduce((acc, item) => acc + (item.enquiriesCount ?? 0), 0);

  const navItems: readonly DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'properties', label: 'My Properties', icon: Building, badge: listings.length },
    { id: 'post', label: editingProperty ? 'Edit Listing' : 'Post New Property', icon: PlusCircle },
    { id: 'performance', label: 'Property Performance', icon: BarChart3 },
    { id: 'enquiries', label: 'Enquiries', icon: MessageSquare, badge: totalEnquiries },
    { id: 'leads', label: 'Buyer Leads', icon: Users },
    { id: 'visits', label: 'Site Visits', icon: Calendar, badge: siteVisits.length },
    { id: 'latches', label: 'Listing Latches', icon: Link2, badge: latchRequests.length },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const handleSelectTab = (id: string) => {
    if (id === 'logout') {
      void logout().then(() => navigate('/login', { replace: true }));
      return;
    }
    if (id === 'post') {
      setEditingProperty(null);
    }
    setActiveTab(id);
  };

  const startCreate = () => {
    setEditingProperty(null);
    setActiveTab('post');
  };

  const startEdit = (item: PropertyListing) => {
    setEditingProperty(item);
    setActiveTab('post');
  };

  const filteredListings = listings.filter((l) =>
    `${l.title} ${l.locality} ${l.moderationStatus ?? 'Active'}`
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase()),
  );

  return (
    <DashboardLayout
      workspaceTitle="Property Owner Portal"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      notifications={notifications}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search my plots..."
    >
      <DemoDashboardNotice />

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
            <DashboardStatCard label="Total Listings" value={listings.length} icon={Building} tone="primary" />
            <DashboardStatCard label="Active Listings" value={activeCount} icon={CheckCircle2} tone="primary" />
            <DashboardStatCard label="Pending Approval" value={pendingCount} icon={Clock} tone="amber" />
            <DashboardStatCard label="Total Enquiries" value={totalEnquiries} icon={MessageSquare} />
            <DashboardStatCard label="Site Visits" value={siteVisits.length} icon={Calendar} />
            <DashboardStatCard label="Listing Views" value={totalViews} icon={Eye} />
          </div>

          <DashboardPanel
            title="My Plot Listings"
            action={
              <button
                type="button"
                onClick={startCreate}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Post New Property
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                    <th className="py-2 pr-4">Property</th>
                    <th className="py-2 pr-4">Area</th>
                    <th className="py-2 pr-4">Asking Price</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Latch</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE7]">
                  {filteredListings.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#18231F]">{item.title}</p>
                        <p className="text-[11px] text-[#6B7771]">
                          {item.locality}, {item.city} · {item.plotCategory}
                        </p>
                      </td>
                      <td className="py-3 pr-4">{item.areaDisplay}</td>
                      <td className="py-3 pr-4 font-bold text-[#18231F]">
                        {item.priceDisplay}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusPill status={item.moderationStatus ?? 'Active'} />
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() => {
                            if (DEMO_MODE) {
                              toggleDemoPropertyLatch(item.id);
                            } else {
                              void propertyLiveApi
                                .toggleLatchAllowed(item.id, !(item.latchAllowed ?? true))
                                .then(() => refetchOwnerProps());
                            }
                          }}
                          className="cursor-pointer text-xs font-semibold text-[#08745B] hover:underline"
                        >
                          {item.latchAllowed ?? true ? 'Allowed' : 'Disabled'}
                        </button>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="cursor-pointer rounded border border-[#E5EAE7] px-2.5 py-1 text-xs font-semibold hover:border-[#08745B]"
                        >
                          Edit Listing
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DashboardPanel>
        </>
      )}

      {activeTab === 'properties' && (
        <DashboardPanel
          title={`Manage My Properties (${filteredListings.length})`}
          action={
            <button
              type="button"
              onClick={startCreate}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <PlusCircle className="h-3.5 w-3.5" /> Post New Property
            </button>
          }
        >
          <div className="space-y-3">
            {filteredListings.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5EAE7] p-4 text-xs"
              >
                <div>
                  <p className="text-sm font-bold text-[#18231F]">{item.title}</p>
                  <p className="mt-0.5 text-[#6B7771]">
                    {item.locality}, {item.city} · {item.areaDisplay} · {item.priceDisplay} ·{' '}
                    {item.viewsCount ?? 0} views
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={item.moderationStatus ?? 'Active'} />
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="cursor-pointer rounded-md border border-[#08745B] px-3 py-1.5 font-semibold text-[#08745B] hover:bg-[#EBF5F2]"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'post' && (
        <PropertyListingWizard
          sellerContext={{
            userId: user?.id,
            sellerName: user?.fullName ?? 'Vikram Rathore',
            sellerRole: 'Owner',
          }}
          editingListing={editingProperty}
          onCancel={() => {
            setEditingProperty(null);
            setActiveTab('properties');
          }}
          onSaved={() => {
            if (!DEMO_MODE) {
              void refetchOwnerProps();
            }
          }}
        />
      )}

      {activeTab === 'performance' && (
        <DashboardPanel title="Property Performance Analytics (Demo)">
          <div className="space-y-3">
            {listings.map((item) => (
              <div key={item.id} className="rounded-md border border-[#E5EAE7] p-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>{item.title}</span>
                  <span className="text-[#08745B]">
                    {item.viewsCount ?? 0} views · {item.enquiriesCount ?? 0} enquiries
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded bg-[#F5F7F6]">
                  <div
                    className="h-full bg-[#08745B]"
                    style={{ width: `${Math.min(100, Math.max(8, (item.viewsCount ?? 0) / 5))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {(activeTab === 'enquiries' || activeTab === 'leads') && (
        <DashboardPanel
          title="Buyer Enquiries & Consent-Protected Leads (Demo)"
          description="Contact details remain masked unless buyer consent is confirmed."
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                  <th className="py-2 pr-4">Buyer</th>
                  <th className="py-2 pr-4">Plot</th>
                  <th className="py-2 pr-4">Contact Consent</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE7]">
                {DEMO_MODE ? (
                  <>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Aarav Sharma (Demo)</td>
                      <td className="py-3 pr-4">North-East Corner Residential Plot</td>
                      <td className="py-3 pr-4 text-[#08745B]">Consent Granted · Masked Call Relay</td>
                      <td className="py-3">
                        <StatusPill status="Contacted" />
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-semibold">Neha Verma (Demo)</td>
                      <td className="py-3 pr-4">North-East Corner Residential Plot</td>
                      <td className="py-3 pr-4 text-[#6B7771]">Awaiting Buyer OTP Consent</td>
                      <td className="py-3">
                        <StatusPill status="Pending" />
                      </td>
                    </tr>
                  </>
                ) : liveOwnerLeads.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-[#6B7771]">
                      No buyer enquiries received yet.
                    </td>
                  </tr>
                ) : (
                  liveOwnerLeads.map((row) => {
                    const l = row as Record<string, unknown>;
                    return (
                      <tr key={String(l.id)}>
                        <td className="py-3 pr-4 font-semibold">{String(l.buyerName ?? '')}</td>
                        <td className="py-3 pr-4">{String(l.requirement ?? '')}</td>
                        <td className="py-3 pr-4 text-[#08745B]">
                          {String(l.maskedContact ?? '')}
                        </td>
                        <td className="py-3">
                          <StatusPill status={String(l.stage ?? 'New')} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'visits' && (
        <DashboardPanel title="Manage Site Visits">
          <div className="space-y-3">
            {displayedSiteVisits.map((visit) => (
              <div
                key={visit.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5EAE7] p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#18231F]">{visit.propertyTitle}</p>
                  <p className="text-[#6B7771]">
                    Visitor: {visit.buyerOrVisitor} · {visit.date} ({visit.slot})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={visit.status} />
                  {visit.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => {
                        if (DEMO_MODE) {
                          setSiteVisits((prev) =>
                            prev.map((v) =>
                              v.id === visit.id ? { ...v, status: 'Scheduled' } : v,
                            ),
                          );
                        } else {
                          void leadLiveApi
                            .updateSiteVisitStatus(visit.id, 'Scheduled')
                            .then(() => refetchOwnerVisits());
                        }
                      }}
                      className="cursor-pointer rounded bg-[#08745B] px-2.5 py-1 text-[11px] font-semibold text-white"
                    >
                      Approve Visit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'latches' && (
        <DashboardPanel
          title="Listing Latch Permissions & Dealer Requests"
          description="Control whether verified dealers may create independent latched copies of your plot listing."
        >
          <div className="space-y-3">
            {displayedLatchRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5EAE7] p-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#18231F]">
                    {req.dealerName} · {req.agencyName}
                  </p>
                  <p className="text-[#6B7771]">
                    {req.listingTitle} · {req.commissionNote}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={req.status} />
                  <button
                    type="button"
                    onClick={() => {
                      const nextAction = req.status === 'Approved' ? 'Revoked' : 'Approved';
                      if (DEMO_MODE) {
                        setLatchRequests((prev) =>
                          prev.map((r) =>
                            r.id === req.id ? { ...r, status: nextAction } : r,
                          ),
                        );
                      } else {
                        void latchingLiveApi
                          .respondRequest(req.id, nextAction)
                          .then(() => refetchIncomingLatches());
                      }
                    }}
                    className="cursor-pointer rounded border border-[#E5EAE7] px-2.5 py-1 font-semibold hover:border-[#08745B]"
                  >
                    {req.status === 'Approved' ? 'Revoke' : 'Approve'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'subscription' && (
        <DashboardPanel title="Owner Listing Plan (Demo)">
          <div className="max-w-md rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4 text-xs">
            <p className="font-bold text-[#08745B] uppercase">Free Owner Starter (Demo)</p>
            <p className="mt-1 text-sm font-bold text-[#18231F]">Up to 3 Active Plot Listings</p>
            <p className="mt-1 text-[#6B7771]">
              Upgrade options for featured placement will connect via Razorpay in Phase 5.
            </p>
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'profile' && (
        <DashboardPanel title="Owner Profile">
          <div className="grid max-w-lg grid-cols-2 gap-4 text-xs">
            <div>
              <p className="text-[#6B7771]">Name</p>
              <p className="mt-0.5 font-semibold text-[#18231F]">{user?.fullName}</p>
            </div>
            <div>
              <p className="text-[#6B7771]">Mobile</p>
              <p className="mt-0.5 font-semibold text-[#18231F]">+91 {user?.mobile}</p>
            </div>
            <div>
              <p className="text-[#6B7771]">Ownership Type</p>
              <p className="mt-0.5 font-semibold text-[#18231F]">
                {user?.ownerDetails?.ownershipType ?? 'Individual Owner'}
              </p>
            </div>
            <div>
              <p className="text-[#6B7771]">City</p>
              <p className="mt-0.5 font-semibold text-[#18231F]">{user?.city}</p>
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

      {activeTab === 'settings' && <SettingsTabPanel roleLabel="Owner" />}
    </DashboardLayout>
  );
}
