import { useEffect, useState, type ReactNode } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/AuthContext';
import { BrandMark } from '@/components/layout/Navbar';
import { ROLE_DISPLAY_LABEL } from '@/types/user';
import { cn } from '@/utils/cn';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}

export interface DashboardNotificationItem {
  id: string;
  title: string;
  time: string;
  unread?: boolean;
}

interface DashboardLayoutProps {
  workspaceTitle: string;
  navItems: readonly DashboardNavItem[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  notifications?: readonly DashboardNotificationItem[];
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  searchPlaceholder?: string;
  children: ReactNode;
}

export function DashboardLayout({
  workspaceTitle,
  navItems,
  activeTab,
  onSelectTab,
  notifications = [],
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  children,
}: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileDrawerOpen]);

  const activeItem = navItems.find((item) => item.id === activeTab) ?? navItems[0];
  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const renderNavList = (compact: boolean, closeDrawer?: () => void) => (
    <nav aria-label={`${workspaceTitle} navigation`} className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.id === activeTab;
        return (
          <button
            key={item.id}
            type="button"
            title={compact ? item.label : undefined}
            onClick={() => {
              onSelectTab(item.id);
              closeDrawer?.();
            }}
            className={cn(
              'flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-md px-3 py-2 text-left text-xs font-medium transition-colors',
              isActive
                ? 'bg-[#EBF5F2] font-semibold text-[#08745B]'
                : 'text-[#18231F] hover:bg-[#F5F7F6]',
              compact && 'justify-center px-2',
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Icon
                className={cn('h-4 w-4 shrink-0', isActive ? 'text-[#08745B]' : 'text-[#6B7771]')}
                aria-hidden="true"
              />
              {!compact && <span className="truncate">{item.label}</span>}
            </span>
            {!compact && item.badge !== undefined && (
              <span className="shrink-0 rounded bg-[#08745B]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#08745B]">
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F7F6] text-[#18231F]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 flex-col border-r border-[#E5EAE7] bg-white transition-all lg:sticky lg:top-0 lg:flex lg:h-screen',
          sidebarCollapsed ? 'w-18' : 'w-64',
        )}
      >
        <div className="flex h-15 items-center justify-between border-b border-[#E5EAE7] px-3.5">
          {!sidebarCollapsed ? (
            <BrandMark />
          ) : (
            <Link
              to="/"
              aria-label="Plot Marketplace Home"
              className="mx-auto flex h-8 w-8 items-center justify-center rounded-md bg-[#08745B] text-xs font-bold text-white"
            >
              PM
            </Link>
          )}
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(true)}
              aria-label="Collapse sidebar"
              className="cursor-pointer rounded p-1 text-[#6B7771] hover:bg-[#F5F7F6] hover:text-[#18231F]"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {sidebarCollapsed && (
          <div className="flex justify-center border-b border-[#E5EAE7] py-2">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              aria-label="Expand sidebar"
              className="cursor-pointer rounded p-1.5 text-[#6B7771] hover:bg-[#F5F7F6] hover:text-[#18231F]"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {renderNavList(sidebarCollapsed)}

        <div className="border-t border-[#E5EAE7] p-2.5">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className={cn(
              'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50',
              sidebarCollapsed && 'justify-center px-2',
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard navigation drawer"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex h-15 items-center justify-between border-b border-[#E5EAE7] px-4">
              <BrandMark />
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation drawer"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavList(false, () => setMobileDrawerOpen(false))}
            <div className="border-t border-[#E5EAE7] p-3">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-15 items-center justify-between gap-3 border-b border-[#E5EAE7] bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open dashboard menu"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7] text-[#18231F] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs">
              <span className="hidden font-medium whitespace-nowrap text-[#6B7771] xl:inline">
                {workspaceTitle}
              </span>
              <ChevronRight
                className="hidden h-3.5 w-3.5 shrink-0 text-[#6B7771] xl:inline"
                aria-hidden="true"
              />
              <span className="truncate text-sm font-bold text-[#18231F]">
                {activeItem?.label ?? workspaceTitle}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {onSearchChange && (
              <div className="hidden h-9 w-52 items-center gap-2 rounded-md border border-[#E5EAE7] bg-[#F5F7F6] px-2.5 lg:flex">
                <Search className="h-3.5 w-3.5 shrink-0 text-[#6B7771]" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery ?? ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-full w-full bg-transparent text-xs text-[#18231F] focus:outline-none"
                />
              </div>
            )}

            <Link
              to="/plots/search"
              className="hidden items-center gap-1 rounded-md border border-[#E5EAE7] px-2.5 py-1.5 text-xs font-medium text-[#18231F] hover:border-[#08745B] hover:text-[#08745B] sm:inline-flex"
            >
              <span>Marketplace</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifDropdown((prev) => !prev);
                  setShowProfileDropdown(false);
                }}
                aria-label="Toggle notifications"
                className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[#E5EAE7] bg-white text-[#18231F] hover:bg-[#F5F7F6]"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#08745B] px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-72 rounded-lg border border-[#E5EAE7] bg-white p-3 shadow-lg">
                  <p className="border-b border-[#E5EAE7] pb-2 text-xs font-bold text-[#18231F]">
                    Notifications (Demo)
                  </p>
                  <div className="mt-2 max-h-56 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-3 text-center text-xs text-[#6B7771]">
                        No new notifications
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className="rounded bg-[#F5F7F6] p-2 text-xs">
                          <p className="font-medium text-[#18231F]">{n.title}</p>
                          <p className="mt-0.5 text-[10px] text-[#6B7771]">{n.time}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            {user && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileDropdown((prev) => !prev);
                    setShowNotifDropdown(false);
                  }}
                  className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-[#E5EAE7] bg-white px-2.5 text-xs font-medium text-[#18231F] hover:bg-[#F5F7F6]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded bg-[#08745B] text-[11px] font-bold text-white">
                    {user.fullName.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[120px] truncate font-semibold sm:inline">
                    {user.fullName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#6B7771]" aria-hidden="true" />
                </button>

                {showProfileDropdown && (
                  <div className="absolute right-0 mt-2 w-56 rounded-lg border border-[#E5EAE7] bg-white p-3 shadow-lg">
                    <div className="border-b border-[#E5EAE7] pb-2.5">
                      <p className="text-xs font-bold text-[#18231F]">{user.fullName}</p>
                      <p className="text-[11px] text-[#6B7771]">+91 {user.mobile}</p>
                      <span className="mt-1.5 inline-block rounded bg-[#EBF5F2] px-2 py-0.5 text-[10px] font-semibold text-[#08745B]">
                        {ROLE_DISPLAY_LABEL[user.role]}
                      </span>
                    </div>

                    <div className="mt-2 space-y-1 text-xs">
                      <Link
                        to="/"
                        onClick={() => setShowProfileDropdown(false)}
                        className="block rounded px-2 py-1.5 text-[#18231F] hover:bg-[#F5F7F6]"
                      >
                        Marketplace Home
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="block w-full cursor-pointer rounded px-2 py-1.5 text-left font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        Logout &amp; Switch Account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
