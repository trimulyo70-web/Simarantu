import React, { useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  ChevronDown,
  Database,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useSimarantu } from '../context/SimarantuContext';
import { SCHOOL_ASSETS } from '../data/seedData';
import type { ModuleId, UserRole } from '../types/simarantu';
import {
  ALL_ROLES,
  canAccessModule,
  MODULE_DEFINITIONS,
  ROLE_LABELS,
} from '../utils/rbac';

const MODULE_ICONS: Record<ModuleId, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  master_data: Database,
  kurikulum: BookOpen,
  kesiswaan: UserCheck,
  sarpras: Building2,
  humas: Award,
  tata_usaha: FileText,
  portal_guru: Briefcase,
  portal_siswa: GraduationCap,
  portal_ortu: Users,
  portal_alumni: Users,
  pengaturan: Settings,
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentUser,
    activeModule,
    setActiveModule,
    data,
    notifications,
    signOutUser,
    isSimulationMode,
    switchSimulationRole,
    exitSimulationMode,
    signInWithGoogle,
  } = useSimarantu();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  if (!currentUser) return null;

  const visibleModules = MODULE_DEFINITIONS.filter((m) =>
    canAccessModule(currentUser.role, m.id)
  );
  const activeDef = MODULE_DEFINITIONS.find((m) => m.id === activeModule);
  const unreadCount = notifications.filter((n) => n.unread).length;

  const groups: Array<'Utama' | 'Manajemen Sekolah' | 'Portal Pengguna' | 'Sistem'> = [
    'Utama',
    'Manajemen Sekolah',
    'Portal Pengguna',
    'Sistem',
  ];

  const renderSidebarNav = (isMobile = false) => (
    <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Navigasi SIMARANTU">
      {groups.map((grp) => {
        const items = visibleModules.filter((m) => m.group === grp);
        if (items.length === 0) return null;
        return (
          <div key={grp}>
            {(!collapsed || isMobile) && (
              <p className="px-3 mb-1.5 text-[11px] font-semibold text-emerald-200/70 tracking-wide">
                {grp}
              </p>
            )}
            <div className="space-y-1">
              {items.map((mod) => {
                const Icon = MODULE_ICONS[mod.id];
                const active = activeModule === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(mod.id);
                      if (isMobile) setMobileMenuOpen(false);
                    }}
                    title={collapsed && !isMobile ? mod.label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#B48A28] text-white'
                        : 'text-emerald-100/90 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {(!collapsed || isMobile) && (
                      <span className="truncate">{mod.shortLabel}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F9F8] text-slate-900">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#064E3B] text-white shrink-0 transition-all duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={SCHOOL_ASSETS.emblemLogo}
              alt="Logo SMA Ma'arif NU 1 Ajibarang"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-lg bg-white p-1 object-contain shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight truncate">SIMARANTU</p>
                <p className="text-[11px] text-emerald-200/80 truncate">
                  SMA Ma’arif NU 1
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="p-1.5 rounded-md text-emerald-100 hover:bg-white/10 transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderSidebarNav(false)}

        <div className="p-3 border-t border-white/10 text-xs text-emerald-100/80">
          {!collapsed ? (
            <div className="px-2 py-1.5">
              <p className="font-medium text-white truncate">
                TA {data.schoolProfile.activeAcademicYear}
              </p>
              <p className="text-[11px] text-emerald-200/80">
                Semester {data.schoolProfile.activeSemester}
              </p>
            </div>
          ) : (
            <div className="text-center font-mono text-[11px]">
              {data.schoolProfile.activeAcademicYear.slice(2, 4)}
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 w-72 bg-[#064E3B] text-white flex flex-col h-full">
            <div className="h-16 px-4 flex items-center justify-between border-b border-white/10">
              <span className="text-base font-bold">SIMARANTU</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="p-1.5 rounded-md hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarNav(true)}
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-4 sticky top-0 z-20 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Buka navigasi"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-[#064E3B] hidden sm:inline whitespace-nowrap">
                SIMARANTU
              </span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <h1 className="font-semibold text-slate-900 truncate">
                {activeDef?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 relative">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label={`Notifikasi (${unreadCount} belum dibaca)`}
                className="relative p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-[18px] rounded-full bg-[#B48A28] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-40">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-slate-900">
                      Notifikasi Sistem
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      aria-label="Tutup panel notifikasi"
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      Tidak ada notifikasi baru.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (canAccessModule(currentUser.role, n.module)) {
                              setActiveModule(n.module);
                            }
                            setNotifOpen(false);
                          }}
                          className="w-full text-left py-2.5 hover:bg-slate-50 px-2 rounded-lg transition-colors"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-slate-900">
                              {n.title}
                            </span>
                            <span className="text-slate-400">{n.timeLabel}</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5">{n.detail}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
              >
                <div className="w-7 h-7 rounded-md bg-[#064E3B] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {currentUser.displayName.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left max-w-[160px]">
                  <p className="text-xs font-semibold text-slate-900 truncate">
                    {currentUser.displayName}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {ROLE_LABELS[currentUser.role]}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-3 z-40">
                  <div className="px-2 py-2 border-b border-slate-100 mb-2">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {currentUser.displayName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {currentUser.email}
                    </p>
                    <p className="text-[11px] font-medium text-[#065F46] mt-1">
                      Role: {ROLE_LABELS[currentUser.role]}
                    </p>
                  </div>
                  {canAccessModule(currentUser.role, 'pengaturan') && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModule('pengaturan');
                        setProfileOpen(false);
                      }}
                      className="w-full text-left px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg flex items-center gap-2"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Pengaturan & Laporan
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      signOutUser();
                    }}
                    className="w-full text-left px-2.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Keluar Sistem
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Workspace Simulation Banner (outside <header> per Top Bar Contract) */}
        {isSimulationMode && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs no-print">
            <div className="flex items-center gap-2 text-amber-950">
              <ShieldAlert className="w-4 h-4 text-[#B48A28] shrink-0" />
              <span>
                <strong>Mode Simulasi Lokal</strong> — Perubahan disimpan di browser lokal untuk uji coba fitur.
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="workspace-sim-role" className="font-medium text-amber-950">
                Uji Role:
              </label>
              <select
                id="workspace-sim-role"
                value={currentUser.role}
                onChange={(e) => switchSimulationRole(e.target.value as UserRole)}
                className="px-2.5 py-1 bg-white border border-amber-300 rounded-md text-xs font-medium text-slate-800"
              >
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={signInWithGoogle}
                className="px-2.5 py-1 bg-[#064E3B] text-white rounded-md font-medium hover:bg-[#065F46] whitespace-nowrap"
              >
                Login Google Live
              </button>
              <button
                type="button"
                onClick={exitSimulationMode}
                className="px-2.5 py-1 bg-white border border-amber-300 text-amber-950 rounded-md font-medium hover:bg-amber-100 whitespace-nowrap"
              >
                Portal Publik
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
