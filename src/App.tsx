import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HumasModule } from './components/modules/HumasModule';
import { KesiswaanModule } from './components/modules/KesiswaanModule';
import { KurikulumModule } from './components/modules/KurikulumModule';
import { MasterDataModule } from './components/modules/MasterDataModule';
import { PengaturanModule } from './components/modules/PengaturanModule';
import { PortalsModule } from './components/modules/PortalsModule';
import { SarprasModule } from './components/modules/SarprasModule';
import { TataUsahaModule } from './components/modules/TataUsahaModule';
import { PublicPortal } from './components/PublicPortal';
import { SimarantuProvider, useSimarantu } from './context/SimarantuContext';
import { canAccessModule, getDefaultModuleForRole } from './utils/rbac';

function SimarantuRouter() {
  const { authReady, currentUser, activeModule, setActiveModule } = useSimarantu();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7F9F8] flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-sm w-full text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-[#064E3B] border-t-transparent animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-900">
            Menyiapkan Sesi SIMARANTU...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser || currentUser.status !== 'active') {
    return <PublicPortal />;
  }

  const allowed = canAccessModule(currentUser.role, activeModule);

  const renderModule = () => {
    if (!allowed) {
      return (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-lg mx-auto my-8">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-[#B48A28] flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Halaman Tidak Tersedia untuk Role Anda
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Modul yang Anda buka tidak termasuk dalam kewenangan role Anda saat ini.
          </p>
          <button
            type="button"
            onClick={() => setActiveModule(getDefaultModuleForRole(currentUser.role))}
            className="mt-5 px-4 py-2 text-xs font-semibold bg-[#064E3B] text-white rounded-lg hover:bg-[#065F46]"
          >
            Kembali ke Beranda Sesuai Role
          </button>
        </div>
      );
    }

    switch (activeModule) {
      case 'dashboard':
        return <DashboardView />;
      case 'master_data':
        return <MasterDataModule />;
      case 'kurikulum':
        return <KurikulumModule />;
      case 'kesiswaan':
        return <KesiswaanModule />;
      case 'sarpras':
        return <SarprasModule />;
      case 'humas':
        return <HumasModule />;
      case 'tata_usaha':
        return <TataUsahaModule />;
      case 'portal_guru':
      case 'portal_siswa':
      case 'portal_ortu':
      case 'portal_alumni':
        return <PortalsModule portalType={activeModule} />;
      case 'pengaturan':
        return <PengaturanModule />;
      default:
        return (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
            <h2 className="text-xl font-bold text-slate-900">404 — Modul Tidak Ditemukan</h2>
            <p className="text-sm text-slate-600 mt-1">
              Halaman yang Anda tuju tidak tersedia.
            </p>
          </div>
        );
    }
  };

  return <AppShell>{renderModule()}</AppShell>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <SimarantuProvider>
        <SimarantuRouter />
      </SimarantuProvider>
    </ErrorBoundary>
  );
}
