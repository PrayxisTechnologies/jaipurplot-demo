import { useMemo, useState, type FormEvent } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  FolderPlus,
  Grid,
  Image,
  IndianRupee,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  MapPin,
  MessageSquare,
  PlusCircle,
  Settings,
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
import { LegalStatusBadge } from '@/components/ui/LegalStatusBadge';
import { DEMO_PROJECTS } from '@/data/demoProjects';
import { RESIDENTIAL_PLOT_IMAGES } from '@/data/mediaAssets';
import { JAIPUR_POPULAR_LOCALITIES } from '@/data/searchOptions';
import {
  DashboardLayout,
  type DashboardNavItem,
  type DashboardNotificationItem,
} from '@/layouts/DashboardLayout';
import {
  projectLiveApi,
  propertyLiveApi,
} from '@/services/dashboardApiService';
import {
  getSellerListingsForUser,
  useDemoProperties,
} from '@/store/demoPropertyStore';
import type { PlottingProject, ProjectPlotUnit, ProjectPlotUnitStatus } from '@/types/project';
import type { PropertyListing } from '@/types/property';
import { cn } from '@/utils/cn';

const UNIT_COLOR_STYLE: Record<
  ProjectPlotUnitStatus,
  { label: string; box: string; dot: string }
> = {
  available: {
    label: 'Available',
    box: 'border-[#16A085]/60 bg-[#EBF5F2] text-[#123C32]',
    dot: 'bg-[#16A085]',
  },
  reserved: {
    label: 'Reserved',
    box: 'border-amber-400 bg-amber-50 text-amber-900',
    dot: 'bg-amber-500',
  },
  sold: {
    label: 'Sold',
    box: 'border-rose-300 bg-rose-50 text-rose-900',
    dot: 'bg-rose-600',
  },
  blocked: {
    label: 'Blocked',
    box: 'border-slate-300 bg-slate-100 text-slate-600',
    dot: 'bg-slate-400',
  },
};

export function BuilderDashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const allProperties = useDemoProperties();
  const { data: liveBuilderProps = [], refetch: refetchBuilderProps } = useQuery({
    queryKey: ['builder-live-properties', user?.id],
    queryFn: () => propertyLiveApi.fetchMyProperties(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });
  const { data: liveBuilderProjects = [], refetch: refetchBuilderProjects } = useQuery({
    queryKey: ['builder-live-projects', user?.id],
    queryFn: () => projectLiveApi.fetchMyProjects(),
    enabled: !DEMO_MODE && Boolean(user?.id),
  });

  const builderPlotListings = useMemo(
    () =>
      DEMO_MODE
        ? getSellerListingsForUser({
            userId: user?.id,
            sellerName: user?.fullName ?? 'Rajesh Sharma',
            sellerRole: 'Builder',
          })
        : liveBuilderProps,
    [allProperties, liveBuilderProps, user?.fullName, user?.id],
  );
  const [editingProperty, setEditingProperty] = useState<PropertyListing | null>(null);
  const [projects, setProjects] = useState<PlottingProject[]>(() =>
    DEMO_PROJECTS.map((p) => ({ ...p, units: [...p.units], gallery: [...p.gallery], amenities: [...p.amenities] })),
  );
  const effectiveProjects = DEMO_MODE
    ? projects
    : liveBuilderProjects.length > 0
      ? liveBuilderProjects
      : [];

  const [selectedProjectId, setSelectedProjectId] = useState(DEMO_PROJECTS[0].id);
  const [editingUnitPlotNumber, setEditingUnitPlotNumber] = useState<string>(
    DEMO_PROJECTS[0].units[0].plotNumber,
  );
  const [newProjName, setNewProjName] = useState('');
  const [newProjLocality, setNewProjLocality] = useState('Jagatpura');
  const [newProjRera, setNewProjRera] = useState('DEMO-RAJ-RERA-2026-NEW');
  const [newPlotNo, setNewPlotNo] = useState('');
  const [newPlotArea, setNewPlotArea] = useState('180');
  const [newPlotPrice, setNewPlotPrice] = useState('₹64.80 L');
  const [notifications, setNotifications] = useState<DashboardNotificationItem[]>([
    { id: 'bld-1', title: 'Plot AG-04 marked Reserved in Aravalli Greens Enclave', time: '45m ago', unread: true },
    { id: 'bld-2', title: '3 new buyer enquiries on Western Horizon Township', time: '3h ago', unread: true },
  ]);

  const activeProject =
    effectiveProjects.find((p) => p.id === selectedProjectId) ??
    effectiveProjects[0] ??
    projects[0];
  const selectedUnit =
    activeProject.units.find((u) => u.plotNumber === editingUnitPlotNumber) ??
    activeProject.units[0];

  const totals = useMemo(() => {
    const allUnits = effectiveProjects.flatMap((p) => p.units);
    return {
      totalProjects: effectiveProjects.length,
      totalPlots: effectiveProjects.reduce((acc, p) => acc + p.totalPlots, 0),
      availablePlots: effectiveProjects.reduce((acc, p) => acc + p.availablePlots, 0),
      reservedPlots: effectiveProjects.reduce((acc, p) => acc + p.reservedPlots, 0),
      soldPlots: effectiveProjects.reduce((acc, p) => acc + p.soldPlots, 0),
      unitSamples: allUnits.length,
    };
  }, [effectiveProjects]);

  const navItems: readonly DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'projects', label: 'My Projects', icon: Building2, badge: projects.length },
    { id: 'create-project', label: 'Create Project', icon: FolderPlus },
    { id: 'inventory', label: 'Plot Inventory', icon: Grid, badge: builderPlotListings.length },
    { id: 'post-plot', label: editingProperty ? 'Edit Plot Listing' : 'Post New Plot', icon: PlusCircle },
    { id: 'layout-designer', label: 'Interactive Layout Designer', icon: LayoutGrid },
    { id: 'gallery', label: 'Project Gallery', icon: Image },
    { id: 'enquiries', label: 'Project Enquiries', icon: MessageSquare, badge: 18 },
    { id: 'leads', label: 'Buyer Leads', icon: Users },
    { id: 'visits', label: 'Site Visits', icon: Calendar, badge: 6 },
    { id: 'sales', label: 'Sales Management', icon: IndianRupee },
    { id: 'team', label: 'Team Management', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'subscription', label: 'Subscription', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'company', label: 'Company Profile', icon: Building2 },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'logout', label: 'Logout', icon: LogOut },
  ];

  const handleSelectTab = (id: string) => {
    if (id === 'logout') {
      void logout().then(() => navigate('/login', { replace: true }));
      return;
    }
    if (id === 'post-plot') {
      setEditingProperty(null);
    }
    setActiveTab(id);
  };

  const openCreatePlotWizard = (projectIdOverride?: string) => {
    if (projectIdOverride) {
      setSelectedProjectId(projectIdOverride);
    }
    setEditingProperty(null);
    setActiveTab('post-plot');
  };

  const openEditPlotWizard = (listing: PropertyListing) => {
    setEditingProperty(listing);
    setActiveTab('post-plot');
  };

  const updateUnitStatus = (plotNumber: string, nextStatus: ProjectPlotUnitStatus) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== activeProject.id) return proj;
        return {
          ...proj,
          units: proj.units.map((u) =>
            u.plotNumber === plotNumber ? { ...u, status: nextStatus } : u,
          ),
        };
      }),
    );
  };

  const handleCreateProject = (e: FormEvent) => {
    e.preventDefault();
    if (!newProjName.trim()) return;

    if (!DEMO_MODE) {
      void projectLiveApi
        .createProject({
          name: newProjName.trim(),
          locality: newProjLocality,
          reraNumber: newProjRera.trim() || undefined,
        })
        .then((created) => {
          setNewProjName('');
          setSelectedProjectId(created.id);
          void refetchBuilderProjects();
          setActiveTab('projects');
        });
      return;
    }

    const id = `proj-${Date.now()}`;
    const created: PlottingProject = {
      ...DEMO_PROJECTS[0],
      id,
      slug: `demo-project-${Date.now()}`,
      name: newProjName.trim(),
      developerName: user?.builderDetails?.companyName ?? user?.fullName ?? 'Developer (Demo)',
      location: `${newProjLocality}, Jaipur`,
      locality: newProjLocality,
      status: 'New Launch',
      totalPlots: 60,
      availablePlots: 60,
      soldPlots: 0,
      reservedPlots: 0,
      legal: {
        ...DEMO_PROJECTS[0].legal,
        reraNumber: newProjRera.trim() || 'DEMO-RAJ-RERA-2026',
      },
      units: DEMO_PROJECTS[0].units.slice(0, 8).map((u, i) => ({
        ...u,
        plotNumber: `NP-${String(i + 1).padStart(2, '0')}`,
        status: 'available',
      })),
    };
    setProjects((prev) => [created, ...prev]);
    setSelectedProjectId(id);
    setNewProjName('');
    setActiveTab('layout-designer');
  };

  const handleAddUnitToProject = (e: FormEvent) => {
    e.preventDefault();
    if (!newPlotNo.trim()) return;
    const unit: ProjectPlotUnit = {
      plotNumber: newPlotNo.trim().toUpperCase(),
      block: 'Block D',
      areaSqYd: Math.max(60, Number(newPlotArea) || 180),
      dimensions: '27 × 60 ft',
      facing: 'East',
      priceDisplay: newPlotPrice,
      status: 'available',
    };
    setProjects((prev) =>
      prev.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              totalPlots: p.totalPlots + 1,
              availablePlots: p.availablePlots + 1,
              units: [...p.units, unit],
            }
          : p,
      ),
    );
    setNewPlotNo('');
    setEditingUnitPlotNumber(unit.plotNumber);
  };

  return (
    <DashboardLayout
      workspaceTitle="Builder / Developer Studio"
      navItems={navItems}
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      notifications={notifications}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      searchPlaceholder="Search projects or plot numbers..."
    >
      <DemoDashboardNotice />

      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
            <DashboardStatCard label="Total Projects" value={totals.totalProjects} icon={Building2} tone="primary" />
            <DashboardStatCard label="Total Plots" value={totals.totalPlots} icon={Grid} />
            <DashboardStatCard label="Available Plots" value={totals.availablePlots} icon={CheckCircle2} tone="primary" />
            <DashboardStatCard label="Reserved Plots" value={totals.reservedPlots} icon={Calendar} tone="amber" />
            <DashboardStatCard label="Sold Plots" value={totals.soldPlots} icon={IndianRupee} tone="rose" />
            <DashboardStatCard label="Total Enquiries" value={42} icon={MessageSquare} />
            <DashboardStatCard label="Site Visits" value={14} icon={MapPin} />
          </div>

          <DashboardPanel
            title="Township Projects Summary"
            action={
              <button
                type="button"
                onClick={() => setActiveTab('layout-designer')}
                className="cursor-pointer rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Open Interactive Layout Designer
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                    <th className="py-2 pr-4">Project</th>
                    <th className="py-2 pr-4">Location</th>
                    <th className="py-2 pr-4">Inventory</th>
                    <th className="py-2 pr-4">RERA (Demo)</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE7]">
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-4 font-semibold text-[#18231F]">{p.name}</td>
                      <td className="py-3 pr-4 text-[#6B7771]">{p.location}</td>
                      <td className="py-3 pr-4">
                        <span className="font-semibold text-[#08745B]">{p.availablePlots}</span> /{' '}
                        {p.totalPlots} plots
                      </td>
                      <td className="py-3 pr-4">
                        <LegalStatusBadge status={p.legal.reraStatus} />
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProjectId(p.id);
                            setActiveTab('layout-designer');
                          }}
                          className="cursor-pointer font-semibold text-[#08745B] hover:underline"
                        >
                          Manage Layout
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

      {activeTab === 'post-plot' && (
        <PropertyListingWizard
          sellerContext={{
            userId: user?.id,
            sellerName: user?.fullName ?? 'Rajesh Sharma',
            sellerRole: 'Builder',
            companyName: user?.builderDetails?.companyName,
            projectSlug: activeProject.slug,
            projectName: activeProject.name,
          }}
          defaultProjectSlug={activeProject.slug}
          editingListing={editingProperty}
          onCancel={() => {
            setEditingProperty(null);
            setActiveTab('inventory');
          }}
          onSaved={() => {
            if (!DEMO_MODE) {
              void refetchBuilderProps();
            }
          }}
        />
      )}

      {(activeTab === 'layout-designer' || activeTab === 'inventory') && (
        <div className="space-y-6">
          <DashboardPanel
            title={`Published & Draft Project Plot Listings (${builderPlotListings.length})`}
            description="Plots published via the unified listing wizard appear directly in marketplace search and remain linked to your township project."
            action={
              <button
                type="button"
                onClick={() => openCreatePlotWizard()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[#08745B] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <PlusCircle className="h-3.5 w-3.5" /> Post New Plot Listing
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5EAE7] text-[#6B7771]">
                    <th className="py-2 pr-4">Plot Listing</th>
                    <th className="py-2 pr-4">Project / Colony</th>
                    <th className="py-2 pr-4">Area &amp; Price</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EAE7]">
                  {builderPlotListings.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-semibold text-[#18231F]">{item.title}</td>
                      <td className="py-3 pr-4 text-[#6B7771]">
                        {item.project?.name ?? item.projectColonyName ?? item.locality}
                      </td>
                      <td className="py-3 pr-4">
                        {item.areaDisplay} · <span className="font-bold">{item.priceDisplay}</span>
                      </td>
                      <td className="py-3 pr-4">
                        <StatusPill status={item.moderationStatus ?? 'Active'} />
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => openEditPlotWizard(item)}
                          className="cursor-pointer rounded border border-[#08745B] px-2.5 py-1 font-semibold text-[#08745B] hover:bg-[#EBF5F2]"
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

          <DashboardPanel
            title="Interactive Township Layout Designer & Inventory Editor (Demo)"
            description="Select a project, click any plot cell to edit its status (Available / Reserved / Sold / Blocked), or add new units."
            action={
              <select
                value={activeProject.id}
                onChange={(e) => {
                  const next = projects.find((p) => p.id === e.target.value);
                  setSelectedProjectId(e.target.value);
                  if (next?.units[0]) setEditingUnitPlotNumber(next.units[0].plotNumber);
                }}
                aria-label="Select township project"
                className="h-9 rounded-md border border-[#E5EAE7] bg-white px-3 text-xs font-semibold"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.locality})
                  </option>
                ))}
              </select>
            }
          >
            <div className="mb-4 flex flex-wrap items-center gap-4 text-xs">
              {(['available', 'reserved', 'sold', 'blocked'] as const).map((status) => (
                <span key={status} className="inline-flex items-center gap-1.5 font-medium">
                  <span className={cn('h-3 w-3 rounded-xs', UNIT_COLOR_STYLE[status].dot)} />
                  <span>{UNIT_COLOR_STYLE[status].label}</span>
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4 lg:col-span-8">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-7">
                  {activeProject.units.map((unit) => {
                    const isSelected = selectedUnit?.plotNumber === unit.plotNumber;
                    return (
                      <button
                        key={unit.plotNumber}
                        type="button"
                        onClick={() => setEditingUnitPlotNumber(unit.plotNumber)}
                        className={cn(
                          'flex h-16 cursor-pointer flex-col items-center justify-center rounded border text-xs transition-all',
                          UNIT_COLOR_STYLE[unit.status].box,
                          isSelected && 'ring-2 ring-[#08745B] ring-offset-1',
                        )}
                      >
                        <span className="font-bold">{unit.plotNumber}</span>
                        <span className="text-[10px]">{unit.areaSqYd} sq.yd</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedUnit && (
                <div className="rounded-md border border-[#E5EAE7] bg-white p-4 lg:col-span-4">
                  <p className="text-xs font-bold tracking-wider text-[#08745B] uppercase">
                    Edit Plot {selectedUnit.plotNumber}
                  </p>
                  <p className="mt-1 text-xs text-[#6B7771]">
                    {selectedUnit.block} · {selectedUnit.areaSqYd} sq. yd. · {selectedUnit.dimensions} ·{' '}
                    {selectedUnit.facing}
                  </p>
                  <p className="mt-2 text-sm font-bold text-[#18231F]">
                    {selectedUnit.priceDisplay}
                  </p>

                  <div className="mt-4">
                    <p className="mb-2 text-xs font-semibold text-[#18231F]">
                      Update Plot Status
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {(['available', 'reserved', 'sold', 'blocked'] as const).map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => updateUnitStatus(selectedUnit.plotNumber, status)}
                          className={cn(
                            'cursor-pointer rounded border px-2.5 py-2 text-xs font-semibold',
                            selectedUnit.status === status
                              ? 'ring-2 ring-[#08745B] ' + UNIT_COLOR_STYLE[status].box
                              : 'border-[#E5EAE7] bg-[#F5F7F6] text-[#18231F]',
                          )}
                        >
                          {UNIT_COLOR_STYLE[status].label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleAddUnitToProject} className="mt-5 border-t border-[#E5EAE7] pt-4 space-y-2.5">
                    <p className="text-xs font-semibold text-[#18231F]">Add New Plot to Project</p>
                    <div className="grid grid-cols-3 gap-1.5">
                      <input
                        type="text"
                        value={newPlotNo}
                        onChange={(e) => setNewPlotNo(e.target.value)}
                        placeholder="Plot No."
                        className="h-8 rounded border border-[#E5EAE7] px-2 text-xs"
                      />
                      <input
                        type="number"
                        value={newPlotArea}
                        onChange={(e) => setNewPlotArea(e.target.value)}
                        placeholder="Sq.Yd"
                        className="h-8 rounded border border-[#E5EAE7] px-2 text-xs"
                      />
                      <input
                        type="text"
                        value={newPlotPrice}
                        onChange={(e) => setNewPlotPrice(e.target.value)}
                        placeholder="Price"
                        className="h-8 rounded border border-[#E5EAE7] px-2 text-xs"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded bg-[#08745B] py-1.5 text-xs font-semibold text-white"
                    >
                      + Add Plot Unit
                    </button>
                  </form>
                </div>
              )}
            </div>
          </DashboardPanel>
        </div>
      )}

      {activeTab === 'projects' && (
        <DashboardPanel title={`My Township Projects (${projects.length})`}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map((p) => (
              <div key={p.id} className="rounded-md border border-[#E5EAE7] p-4 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-[#18231F]">{p.name}</p>
                    <p className="text-[#6B7771]">{p.location}</p>
                  </div>
                  <StatusPill status={p.status} />
                </div>
                <p className="mt-2 text-[#6B7771]">{p.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  <LegalStatusBadge status={p.legal.reraStatus} />
                  <LegalStatusBadge prefix="Layout" status={p.legal.layoutApprovalStatus} />
                </div>
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {activeTab === 'create-project' && (
        <DashboardPanel title="Create New Township Project (Demo)">
          <form onSubmit={handleCreateProject} className="max-w-lg space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold">Project Name</label>
              <input
                type="text"
                required
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                placeholder="e.g., Aravalli Meadow Phase II"
                className="h-10 w-full rounded-md border border-[#E5EAE7] px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">Locality</label>
                <select
                  value={newProjLocality}
                  onChange={(e) => setNewProjLocality(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#E5EAE7] px-2 text-xs"
                >
                  {JAIPUR_POPULAR_LOCALITIES.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Demo RERA Reference</label>
                <input
                  type="text"
                  value={newProjRera}
                  onChange={(e) => setNewProjRera(e.target.value)}
                  className="h-10 w-full rounded-md border border-[#E5EAE7] px-2 text-xs"
                />
              </div>
            </div>
            <button
              type="submit"
              className="cursor-pointer rounded-md bg-[#08745B] px-5 py-2.5 text-xs font-semibold text-white"
            >
              Create Township &amp; Open Layout Designer
            </button>
          </form>
        </DashboardPanel>
      )}

      {activeTab === 'gallery' && (
        <DashboardPanel title={`Project Media Gallery — ${activeProject.name}`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {RESIDENTIAL_PLOT_IMAGES.slice(0, 3).map((url, idx) => (
              <div key={url} className="overflow-hidden rounded-md border border-[#E5EAE7]">
                <img
                  src={url}
                  alt={`${activeProject.name} gallery ${idx + 1}`}
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            ))}
          </div>
        </DashboardPanel>
      )}

      {(activeTab === 'enquiries' ||
        activeTab === 'leads' ||
        activeTab === 'visits' ||
        activeTab === 'sales' ||
        activeTab === 'team' ||
        activeTab === 'analytics' ||
        activeTab === 'subscription' ||
        activeTab === 'company') && (
        <DashboardPanel
          title={`${navItems.find((n) => n.id === activeTab)?.label ?? 'Builder Module'} (Demo)`}
          description={`Company: ${user?.builderDetails?.companyName ?? user?.fullName} · RERA Ref: ${user?.builderDetails?.reraDetails ?? 'DEMO-RAJ-RERA'}`}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 text-xs">
            <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4">
              <p className="font-bold text-[#18231F]">Active Township</p>
              <p className="mt-1 text-[#08745B] font-semibold">{activeProject.name}</p>
              <p className="mt-1 text-[#6B7771]">{activeProject.priceRangeDisplay}</p>
            </div>
            <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4">
              <p className="font-bold text-[#18231F]">Plot-Wise Pipeline</p>
              <p className="mt-1 text-[#6B7771]">
                {activeProject.availablePlots} available · {activeProject.reservedPlots} reserved ·{' '}
                {activeProject.soldPlots} sold
              </p>
            </div>
            <div className="rounded-md border border-[#E5EAE7] bg-[#F5F7F6] p-4">
              <p className="font-bold text-[#18231F]">Sales Team &amp; Plan</p>
              <p className="mt-1 text-[#6B7771]">
                4 sales advisors active · Enterprise Builder Demo Plan
              </p>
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

      {activeTab === 'settings' && <SettingsTabPanel roleLabel="Builder" />}
    </DashboardLayout>
  );
}
