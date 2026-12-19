import { useMemo, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Bell,
  BookmarkCheck,
  Calendar,
  Compass,
  GitCompare,
  Heart,
  History,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  Sliders,
  User,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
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
import { PropertyCard } from '@/components/property/PropertyCard';
import { ComparePlotsModal } from '@/components/search/ComparePlotsModal';
import {
  INITIAL_BUYER_ENQUIRIES,
  INITIAL_SITE_VISITS,
  type BuyerEnquiryRecord,
  type SiteVisitRecord,
} from '@/data/dashboardDemoData';
import { DEMO_LISTINGS } from '@/data/demoListings';
import {
  DashboardLayout,
  type DashboardNavItem,
  type DashboardNotificationItem,
} from '@/layouts/DashboardLayout';
import {
  leadLiveApi,
  propertyLiveApi,
} from '@/services/dashboardApiService';
import { useAppStore } from '@/store/useAppStore';

export function BuyerDashboardPage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCompareOpen, setIsCompareOpen] = useState(false);

  const shortlistedIds = useAppStore((s) => s.shortlistedIds);
  const compareIds = useAppStore((s) => s.compareIds);
  const toggleShortlist = useAppStore((s) => s.toggleShortlist);
  const toggleCompare = useAppStore((s) => s.toggleCompare);

  const [enquiries, setEnquiries] = useState<BuyerEnquiryRecord[]>(INITIAL_BUYER_ENQUIRIES);
  const [siteVisits, setSiteVisits] = useState<SiteVisitRecord[]>(INITIAL_SITE_VISITS);
  const [notifications, setNotifications] = useState<DashboardNotificationItem[]>([
    { id: 'bn-1', title: 'Site visit confirmed for Jagatpura 200 Sq. Yd. plot', time: '2h ago', unread: true },
    { id: 'bn-2', title: '3 new residential plots added in Vaishali Nagar (Demo)', time: '1d ago', unread: true },
  ]);

  // Editable Profile & Requirements state
  const [profileName, setProfileName] = useState(user?.fullName ?? '');
  const [profileEmail, setProfileEmail] = useState(user?.email ?? '');
  const [profileCity, setProfileCity] = useState(user?.city ?? 'Jaipur');
  const [profileSaved, setProfileSaved] = useState(false);

  const [prefCategory, setPrefCategory] = useState(
    user?.buyerDetails?.preferredPlotCategory ?? 'Residential',
  );
  const [prefBudget, setPrefBudget] = useState(
    user?.buyerDetails?.budgetRange ?? '₹40 Lakh – ₹90 Lakh',
  );
  const [prefArea, setPrefArea] = useState(
    user?.buyerDetails?.preferredPlotArea ?? '150 – 250 Sq. Yd.',
  );
  const [prefTimeline, setPrefTimeline] = useState(
    user?.buyerDetails?.buyingTimeline ?? 'Within 3 Months',
  );
  const [reqSaved, setReqSaved] = useState(false);

  // Quick demo enquiry form
  const [visitPlotSlug, setVisitPlotSlug] = useState(DEMO_LISTINGS[0].slug);
  const [visitDate, setVisitDate] = useState('2026-12-08');
  const [visitSlot, setVisitSlot] = useState('11:00 AM');

  const { data: liveBuyerRecent = [] } = useQuery({
    queryKey: ['buyer-live-recent'],
    queryFn: () => propertyLiveApi.fetchRecent(24),
    enabled: !DEMO_MODE,
  });
  const { data: liveBuyerEnquiries = [] } = useQuery({
    queryKey: ['buyer-live-enquiries', user?.id],
    queryFn: () => leadLiveApi.fetchBuyerEnquiries(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });
  const { data: liveBuyerVisits = [], refetch: refetchBuyerVisits } = useQuery({
    queryKey: ['buyer-live-visits', user?.id],
    queryFn: () => leadLiveApi.fetchSiteVisits(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });

  const baseCatalog = DEMO_MODE ? DEMO_LISTINGS : liveBuyerRecent;

  const effectiveShortlist = useMemo(
    () =>
      shortlistedIds.length > 0
        ? baseCatalog.filter((item) => shortlistedIds.includes(item.id))
        : baseCatalog.slice(0, 3),
    [baseCatalog, shortlistedIds],
  );

  const comparedListings = useMemo(
    () =>
      compareIds.length > 0
        ? baseCatalog.filter((item) => compareIds.includes(item.id))
        : baseCatalog.slice(0, 2),
    [baseCatalog, compareIds],
  );

  const recommendedPlots = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseCatalog
      .filter((item) => {
        if (q && !`${item.title} ${item.locality} ${item.plotCategory}`.toLowerCase().includes(q)) {
          return false;
        }
        return item.plotCategory === prefCategory || item.isFeatured;
      })
      .slice(0, 6);
  }, [baseCatalog, prefCategory, searchQuery]);

  const recentlyViewedPlots = useMemo(() => baseCatalog.slice(5, 9), [baseCatalog]);

  const displayedEnquiries = useMemo<BuyerEnquiryRecord[]>(() => {
    if (DEMO_MODE) return enquiries;
    return liveBuyerEnquiries.map((row) => {
      const e = row as Record<string, unknown>;
      const prop = e.propertyId as Record<string, unknown> | undefined;
      const seller = e.sellerId as Record<string, unknown> | undefined;
      return {
        id: String(e._id ?? e.id ?? ''),
        plotSlug: String(prop?.slug ?? ''),
        plotTitle: String(prop?.title ?? e.requirementSummary ?? 'Plot Enquiry'),
        location: String(prop?.locality ?? e.locality ?? 'Jaipur'),
        sellerName: String(seller?.fullName ?? 'Seller'),
        sellerRole: String(seller?.role ?? 'OWNER'),
        sentAt: String(e.createdAt ?? '').slice(0, 10),
        status: (e.stage as BuyerEnquiryRecord['status']) ?? 'Pending',
      };
    });
  }, [enquiries, liveBuyerEnquiries]);

  const displayedSiteVisits = useMemo<SiteVisitRecord[]>(() => {
    if (DEMO_MODE) return siteVisits;
    return liveBuyerVisits.map((row) => {
      const v = row as Record<string, unknown>;
      return {
        id: String(v._id ?? v.id ?? ''),
        propertyTitle: String(v.propertyTitle ?? 'Plot Site Visit'),
        location: String(v.location ?? 'Jaipur'),
        buyerOrVisitor: String(v.buyerName ?? ''),
        date: String(v.visitDate ?? ''),
        slot: String(v.slot ?? ''),
        status: (v.status as SiteVisitRecord['status']) ?? 'Pending',
      };
    });
  }, [liveBuyerVisits, siteVisits]);

  const navItems: readonly DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'requirements', label: 'My Requirements', icon: Sliders },
    { id: 'saved', label: 'Saved Properties', icon: Heart, badge: effectiveShortlist.length },
    { id: 'compared', label: 'Compared Properties', icon: GitCompare, badge: comparedListings.length },
    { id: 'searches', label: 'Recent Searches', icon: History },
    { id: 'enquiries', label: 'My Enquiries', icon: MessageSquare, badge: displayedEnquiries.length },
    { id: 'visits', label: 'Site Visits', icon: Calendar, badge: displayedSiteVisits.length },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const handleSelectTab = (id: string) => {
    if (id === 'logout') {
      void logout().then(() => navigate('/login', { replace: true }));
      return;
    }
    setActiveTab(id);
  };

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    updateUser({
      ...user,
      fullName: profileName.trim() || user.fullName,
      email: profileEmail.trim() || user.email,
      city: profileCity.trim() || user.city,
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2000);
  };

  const handleRequirementsSave = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    updateUser({
      ...user,
      buyerDetails: {
        preferredCity: profileCity,
        preferredLocations: user.buyerDetails?.preferredLocations ?? ['Jagatpura'],
        budgetRange: prefBudget,
        preferredPlotCategory: prefCategory,
        preferredPlotArea: prefArea,
        buyingTimeline: prefTimeline,
      },
    });
    setReqSaved(true);
    window.setTimeout(() => setReqSaved(false), 2000);
  };

  const handleBookDemoVisit = (e: FormEvent) => {
    e.preventDefault();
    const catalog = DEMO_MODE ? DEMO_LISTINGS : liveBuyerRecent;
    const target = catalog.find((p) => p.slug === visitPlotSlug) ?? catalog[0];
    if (!target) return;

    if (!DEMO_MODE) {
      void leadLiveApi
        .requestSiteVisit({
          propertyId: target.id,
          visitDate,
          slot: visitSlot,
        })
        .then(() => refetchBuyerVisits());
      return;
    }

    setSiteVisits((prev) => [
      {
        id: `sv-${Date.now()}`,
        propertyTitle: target.title,
        location: target.location,
        buyerOrVisitor: user?.fullName ?? 'Demo Buyer',
        date: visitDate,
        slot: visitSlot,
        status: 'Scheduled',
      },
      ...prev,
    ]);
    setEnquiries((prev) => [
      {
        id: `enq-${Date.now()}`,
        plotSlug: target.slug,
        plotTitle: target.title,
        location: target.location,
        sellerName: target.seller.name,
        sellerRole: target.sellerType,
        sentAt: new Date().toISOString().slice(0, 10),
        status: 'Site Visit Scheduled',
      },
      ...prev,
    ]);
  };

  return (
    <DashboardLayout
      workspaceTitle="Buyer Dashboard"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      notifications={notifications}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Filter recommended plots..."
    >
      <DemoDashboardNotice />

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DashboardStatCard
              label="Saved Properties"
              value={effectiveShortlist.length}
              subtext="Shortlisted Jaipur plots"
              icon={Heart}
              tone="primary"
            />
            <DashboardStatCard
              label="Active Enquiries"
              value={enquiries.length}
              subtext="Demo seller conversations"
              icon={MessageSquare}
            />
            <DashboardStatCard
              label="Upcoming Site Visits"
              value={siteVisits.length}
              subtext="Scheduled plot inspections"
              icon={Calendar}
              tone="amber"
            />
            <DashboardStatCard
              label="Recently Viewed Plots"
              value={recentlyViewedPlots.length}
              subtext="Across Jaipur corridors"
              icon={Compass}
            />
          </div>

          {/* Requirement Summary Banner */}
          <DashboardPanel
            title="Your Buyer Requirement Summary"
            description="Used to curate plot recommendations across Jaipur"
            action={
              <button
                type="button"
                onClick={() => setActiveTab('requirements')}
                className="cursor-pointer rounded-md border border-[#08745B] px-3 py-1.5 text-xs font-semibold text-[#08745B] hover:bg-[#EBF5F2]"
              >
                Edit Requirements
              </button>
            }
          >
            <div className="grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
              <div>
                <p className="text-[#6B7771]">Category</p>
                <p className="mt-0.5 font-semibold text-[#18231F]">{prefCategory}</p>
              </div>
              <div>
                <p className="text-[#6B7771]">Target Budget</p>
                <p className="mt-0.5 font-semibold text-[#18231F]">{prefBudget}</p>
              </div>
              <div>
                <p className="text-[#6B7771]">Preferred Area</p>
                <p className="mt-0.5 font-semibold text-[#18231F]">{prefArea}</p>
              </div>
              <div>
                <p className="text-[#6B7771]">Buying Timeline</p>
                <p className="mt-0.5 font-semibold text-[#08745B]">{prefTimeline}</p>
              </div>
            </div>
          </DashboardPanel>

          <DashboardPanel
            title="Recommended Plots for You (Demo)"
            action={
              <Link
                to="/plots/search"
                className="text-xs font-semibold text-[#08745B] hover:underline"
              >
                Browse All 54 Plots &rarr;
              </Link>
            }
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {recommendedPlots.slice(0, 3).map((plot) => (
                <PropertyCard
                  key={plot.id}
                  listing={plot}
                  isFavourite={shortlistedIds.includes(plot.id)}
                  onToggleFavourite={toggleShortlist}
                />
              ))}
            </div>
          </DashboardPanel>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <DashboardPanel title="Enquiry Status Tracking">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                      <th className="py-2 pr-3">Plot</th>
                      <th className="py-2 pr-3">Seller</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5EAE7]">
                    {enquiries.map((enq) => (
                      <tr key={enq.id}>
                        <td className="py-2.5 pr-3">
                          <Link
                            to={`/plots/${enq.plotSlug}`}
                            className="font-semibold text-[#18231F] hover:text-[#08745B]"
                          >
                            {enq.plotTitle}
                          </Link>
                          <p className="text-[11px] text-[#6B7771]">{enq.location}</p>
                        </td>
                        <td className="py-2.5 pr-3 text-[#6B7771]">
                          {enq.sellerName} ({enq.sellerRole})
                        </td>
                        <td className="py-2.5">
                          <StatusPill status={enq.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DashboardPanel>

            <DashboardPanel title="Recently Viewed Plots">
              <div className="space-y-2.5">
                {recentlyViewedPlots.map((plot) => (
                  <div
                    key={plot.id}
                    className="flex items-center justify-between gap-3 rounded-md border border-[#E5EAE7] p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <Link
                        to={`/plots/${plot.slug}`}
                        className="line-clamp-1 font-semibold text-[#18231F] hover:text-[#08745B]"
                      >
                        {plot.title}
                      </Link>
                      <p className="text-[#6B7771]">
                        {plot.location} · {plot.areaDisplay}
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-[#08745B]">{plot.priceDisplay}</span>
                  </div>
                ))}
              </div>
            </DashboardPanel>
          </div>
        </>
      )}

      {activeTab === 'profile' && (
        <DashboardPanel title="My Buyer Profile">
          <form onSubmit={handleProfileSave} className="max-w-lg space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231F]">Full Name</label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231F]">Email</label>
              <input
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231F]">City</label>
              <input
                type="text"
                value={profileCity}
                onChange={(e) => setProfileCity(e.target.value)}
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="cursor-pointer rounded-md bg-[#08745B] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Profile
              </button>
              {profileSaved && (
                <span className="text-xs font-semibold text-[#08745B]">Profile saved (Demo)</span>
              )}
            </div>
          </form>
        </DashboardPanel>
      )}

      {activeTab === 'requirements' && (
        <DashboardPanel title="My Property Requirements">
          <form onSubmit={handleRequirementsSave} className="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231F]">
                Preferred Plot Category
              </label>
              <select
                value={prefCategory}
                onChange={(e) => setPrefCategory(e.target.value)}
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm"
              >
                <option>Residential</option>
                <option>Commercial</option>
                <option>Agricultural</option>
                <option>Industrial</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231F]">
                Budget Range
              </label>
              <input
                type="text"
                value={prefBudget}
                onChange={(e) => setPrefBudget(e.target.value)}
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231F]">
                Preferred Plot Area
              </label>
              <input
                type="text"
                value={prefArea}
                onChange={(e) => setPrefArea(e.target.value)}
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#18231F]">
                Buying Timeline
              </label>
              <select
                value={prefTimeline}
                onChange={(e) => setPrefTimeline(e.target.value)}
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm"
              >
                <option>Immediate (0–1 Month)</option>
                <option>Within 3 Months</option>
                <option>3–6 Months</option>
                <option>Exploring Market</option>
              </select>
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <button
                type="submit"
                className="cursor-pointer rounded-md bg-[#08745B] px-4 py-2 text-xs font-semibold text-white"
              >
                Update Requirements
              </button>
              {reqSaved && (
                <span className="text-xs font-semibold text-[#08745B]">
                  Requirements updated (Demo)
                </span>
              )}
            </div>
          </form>
        </DashboardPanel>
      )}

      {activeTab === 'saved' && (
        <DashboardPanel title={`Saved Properties (${effectiveShortlist.length})`}>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {effectiveShortlist.map((plot) => (
              <PropertyCard
                key={plot.id}
                listing={plot}
                isFavourite={shortlistedIds.includes(plot.id)}
                onToggleFavourite={toggleShortlist}
              />
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'compared' && (
        <DashboardPanel
          title={`Compared Properties (${comparedListings.length})`}
          action={
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="cursor-pointer rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Open Side-by-Side Table
            </button>
          }
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {comparedListings.map((plot) => (
              <PropertyCard
                key={plot.id}
                listing={plot}
                isFavourite={shortlistedIds.includes(plot.id)}
                onToggleFavourite={toggleShortlist}
              />
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'searches' && (
        <DashboardPanel title="Recent Searches (Demo)">
          <div className="space-y-2.5">
            {[
              {
                label: 'Residential Plots in Jagatpura, Jaipur (₹40L – ₹1 Cr)',
                to: '/plots/search?city=Jaipur&locality=Jagatpura&category=residential',
              },
              {
                label: 'Commercial Land on Tonk Road, Jaipur',
                to: '/plots/search?city=Jaipur&locality=Tonk+Road&category=commercial',
              },
              {
                label: 'Agricultural Land near Bagru & Renwal',
                to: '/plots/search?city=Jaipur&category=agricultural',
              },
            ].map((s) => (
              <div
                key={s.label}
                className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5EAE7] p-3 text-xs"
              >
                <span className="font-medium text-[#18231F]">{s.label}</span>
                <Link
                  to={s.to}
                  className="inline-flex items-center gap-1 font-semibold text-[#08745B] hover:underline"
                >
                  <BookmarkCheck className="h-3.5 w-3.5" /> Re-run Search
                </Link>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'enquiries' && (
        <DashboardPanel title={`My Enquiries (${displayedEnquiries.length})`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                  <th className="py-2 pr-4">Property</th>
                  <th className="py-2 pr-4">Seller</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE7]">
                {displayedEnquiries.map((enq) => (
                  <tr key={enq.id}>
                    <td className="py-3 pr-4">
                      <Link
                        to={`/plots/${enq.plotSlug}`}
                        className="font-semibold text-[#08745B] hover:underline"
                      >
                        {enq.plotTitle}
                      </Link>
                      <p className="text-[11px] text-[#6B7771]">{enq.location}</p>
                    </td>
                    <td className="py-3 pr-4">
                      {enq.sellerName} ({enq.sellerRole})
                    </td>
                    <td className="py-3 pr-4 text-[#6B7771]">{enq.sentAt}</td>
                    <td className="py-3">
                      <StatusPill status={enq.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'visits' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <DashboardPanel title={`Scheduled Site Visits (${displayedSiteVisits.length})`}>
              <div className="space-y-3">
                {displayedSiteVisits.map((visit) => (
                  <div
                    key={visit.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#E5EAE7] p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#18231F]">{visit.propertyTitle}</p>
                      <p className="text-[#6B7771]">
                        {visit.location} · {visit.date} at {visit.slot}
                      </p>
                    </div>
                    <StatusPill status={visit.status} />
                  </div>
                ))}
              </div>
            </DashboardPanel>
          </div>

          <div className="lg:col-span-5">
            <DashboardPanel title="Request New Site Visit (Demo)">
              <form onSubmit={handleBookDemoVisit} className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#18231F]">
                    Select Plot
                  </label>
                  <select
                    value={visitPlotSlug}
                    onChange={(e) => setVisitPlotSlug(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#E5EAE7] px-2.5 text-xs"
                  >
                    {DEMO_LISTINGS.slice(0, 10).map((p) => (
                      <option key={p.id} value={p.slug}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231F]">Date</label>
                    <input
                      type="date"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="h-9 w-full rounded-md border border-[#E5EAE7] px-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#18231F]">Slot</label>
                    <select
                      value={visitSlot}
                      onChange={(e) => setVisitSlot(e.target.value)}
                      className="h-9 w-full rounded-md border border-[#E5EAE7] px-2.5 text-xs"
                    >
                      <option>10:30 AM</option>
                      <option>11:00 AM</option>
                      <option>04:30 PM</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-md bg-[#08745B] py-2 text-xs font-semibold text-white hover:bg-[#123C32]"
                >
                  Schedule Demo Site Visit
                </button>
              </form>
            </DashboardPanel>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <NotificationsTabPanel
          items={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
          }
        />
      )}

      {activeTab === 'settings' && <SettingsTabPanel roleLabel="Buyer" />}

      <ComparePlotsModal
        listings={comparedListings}
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        onRemovePlot={toggleCompare}
      />
    </DashboardLayout>
  );
}
