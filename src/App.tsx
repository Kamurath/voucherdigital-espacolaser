import { useState, useEffect, useCallback, useMemo } from 'react';
import { Header } from './components/Header';
import { StatCards } from './components/StatCards';
import { FilterAndSearch } from './components/FilterAndSearch';
import { VoucherList } from './components/VoucherList';
import { QuickCopyLinks } from './components/QuickCopyLinks';
import { LoginScreen } from './components/LoginScreen';
import { AdminConfigModal } from './components/AdminConfigModal';
import { 
  VoucherRecord, 
  VoucherStats, 
  LeadStatus, 
  AuthUser, 
  UnitConfig, 
  DatePeriodFilter, 
  CustomDateRange 
} from './types';
import { fetchUnitVouchersDirect, fetchAllUnitsVouchersDirect, isDateToday } from './services/sheetsClient';
import { getSavedAuthUser, logoutUser, getUnitsConfig } from './services/configStore';
import { filterRecordsByPeriod } from './services/dateFilter';

export default function App() {
  // 1. Authentication State
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => getSavedAuthUser());
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);

  // 2. Admin filter state for selecting specific unit
  const [adminSelectedUnitId, setAdminSelectedUnitId] = useState<string>('all');
  const [allUnits, setAllUnits] = useState<UnitConfig[]>(() => getUnitsConfig());

  // 3. Data & Filter States
  const [records, setRecords] = useState<VoucherRecord[]>([]);
  const [stats, setStats] = useState<VoucherStats | null>(null);
  const [activeTab, setActiveTab] = useState<'todos' | '3_sessoes' | '5_sessoes'>('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 4. Date Period Filter State (For all users)
  const [selectedPeriod, setSelectedPeriod] = useState<DatePeriodFilter>('todos');
  const [customRange, setCustomRange] = useState<CustomDateRange>({ startDate: '', endDate: '' });

  // 5. Status map for leads (agendado, em atendimento, pendente, perda/erro)
  const [statusMap, setStatusMap] = useState<Record<string, LeadStatus>>(() => {
    try {
      const saved = localStorage.getItem('espacolaser_lead_status_map');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const handleStatusChange = (recordId: string, newStatus: LeadStatus) => {
    setStatusMap((prev) => {
      const updated = { ...prev, [recordId]: newStatus };
      try {
        localStorage.setItem('espacolaser_lead_status_map', JSON.stringify(updated));
      } catch (err) {
        console.error('Erro ao salvar status:', err);
      }
      return updated;
    });
  };

  const handlePeriodChange = (period: DatePeriodFilter, range?: CustomDateRange) => {
    setSelectedPeriod(period);
    if (range) {
      setCustomRange(range);
    }
  };

  // Find active unit config
  const currentActiveUnit = useMemo(() => {
    if (!authUser) return null;
    const units = getUnitsConfig();
    if (authUser.isAdmin) {
      if (adminSelectedUnitId !== 'all') {
        return units.find(u => u.id === adminSelectedUnitId) || null;
      }
      return units.find(u => u.id === 'tiangua') || units[0];
    }
    return units.find(u => u.id === authUser.id) || null;
  }, [authUser, adminSelectedUnitId]);

  // Fetch Vouchers Data based on logged user & admin selection
  const fetchVouchers = useCallback(async (isManual = false) => {
    if (!authUser) return;

    if (isManual) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const units = getUnitsConfig();
      setAllUnits(units);

      if (authUser.isAdmin) {
        if (adminSelectedUnitId === 'all') {
          const res = await fetchAllUnitsVouchersDirect();
          if (res && res.success) {
            setRecords(res.records);
            setStats(res.stats);
          }
        } else {
          const selectedUnit = units.find(u => u.id === adminSelectedUnitId);
          if (selectedUnit) {
            const res = await fetchUnitVouchersDirect(selectedUnit);
            if (res && res.success) {
              setRecords(res.records);
              setStats(res.stats);
            }
          }
        }
      } else {
        // Regular unit user: fetch for their unit only
        const userUnit = units.find(u => u.id === authUser.id) || {
          id: authUser.id,
          name: authUser.name,
          password: '',
          voucherLink3ss: authUser.voucherLink3ss,
          voucherLink5ss: authUser.voucherLink5ss,
          sheet3UrlOrId: authUser.sheet3UrlOrId,
          sheet5UrlOrId: authUser.sheet5UrlOrId,
        };
        const res = await fetchUnitVouchersDirect(userUnit);
        if (res && res.success) {
          setRecords(res.records);
          setStats(res.stats);
        }
      }
    } catch (err) {
      console.error('Erro ao buscar vouchers:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [authUser, adminSelectedUnitId]);

  // Initial Load on mount or when unit selection changes
  useEffect(() => {
    if (authUser) {
      fetchVouchers();
    }
  }, [fetchVouchers, authUser]);

  // Auto-refresh every 10 minutes (600,000 ms)
  useEffect(() => {
    if (!authUser) return;
    const TEN_MINUTES_MS = 10 * 60 * 1000;
    const interval = setInterval(() => {
      fetchVouchers(true);
    }, TEN_MINUTES_MS);

    return () => clearInterval(interval);
  }, [fetchVouchers, authUser]);

  // 1. Records filtered strictly by selected Date Period
  const periodFilteredRecords = useMemo(() => {
    return filterRecordsByPeriod(records, selectedPeriod, customRange);
  }, [records, selectedPeriod, customRange]);

  // 2. Records filtered by Tab and Search within that Date Period
  const filteredRecords = useMemo(() => {
    return periodFilteredRecords.filter((record) => {
      // Tab filter
      if (activeTab === '3_sessoes' && record.voucherType !== '3 Sessões') {
        return false;
      }
      if (activeTab === '5_sessoes' && record.voucherType !== '5 Sessões') {
        return false;
      }

      // Search filter (Nome or WhatsApp or Franquia)
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase().trim();
        const nomeMatch = record.nome.toLowerCase().includes(query);
        const waMatch = record.whatsapp.toLowerCase().includes(query);
        const waCleanMatch = record.whatsappClean.includes(query.replace(/\D/g, ''));
        const unitMatch = record.unitName?.toLowerCase().includes(query);
        return nomeMatch || waMatch || waCleanMatch || unitMatch;
      }

      return true;
    });
  }, [periodFilteredRecords, activeTab, searchTerm]);

  // Dynamic counts for tabs within the period
  const tabCounts = useMemo(() => {
    return {
      todos: periodFilteredRecords.length,
      threeSessions: periodFilteredRecords.filter((r) => r.voucherType === '3 Sessões').length,
      fiveSessions: periodFilteredRecords.filter((r) => r.voucherType === '5 Sessões').length,
    };
  }, [periodFilteredRecords]);

  // Dynamic stats that update with period
  const dynamicStats: VoucherStats | null = useMemo(() => {
    if (!stats && records.length === 0) return null;
    
    const todayCount = records.filter(r => isDateToday(r.submittedAtRaw || r.submittedAt)).length;
    
    if (selectedPeriod === 'todos') {
      return stats ? { ...stats, today: todayCount } : {
        total: records.length,
        threeSessions: records.filter((r) => r.voucherType === '3 Sessões').length,
        fiveSessions: records.filter((r) => r.voucherType === '5 Sessões').length,
        today: todayCount,
        lastUpdated: new Date().toISOString(),
        source: 'live_sheets',
        sheet3Configured: true,
        sheet5Configured: true,
      };
    }

    return {
      total: periodFilteredRecords.length,
      threeSessions: periodFilteredRecords.filter((r) => r.voucherType === '3 Sessões').length,
      fiveSessions: periodFilteredRecords.filter((r) => r.voucherType === '5 Sessões').length,
      today: todayCount,
      lastUpdated: stats?.lastUpdated || new Date().toISOString(),
      source: stats?.source || 'live_sheets',
      sheet3Configured: stats?.sheet3Configured ?? true,
      sheet5Configured: stats?.sheet5Configured ?? true,
    };
  }, [stats, records, periodFilteredRecords, selectedPeriod]);

  // Handle Logout
  const handleLogout = () => {
    logoutUser();
    setAuthUser(null);
    setRecords([]);
    setStats(null);
  };

  // If not logged in, render the simple login screen
  if (!authUser) {
    return <LoginScreen onLoginSuccess={(user) => setAuthUser(user)} />;
  }

  // Active voucher links
  const activeLink3ss = currentActiveUnit?.voucherLink3ss || authUser.voucherLink3ss;
  const activeLink5ss = currentActiveUnit?.voucherLink5ss || authUser.voucherLink5ss;
  const activeUnitDisplayName = authUser.isAdmin && adminSelectedUnitId === 'all'
    ? 'Geral'
    : currentActiveUnit?.name || authUser.name;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070e1c] text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      
      {/* 1. Header with Brand, Logged Unit, Admin Config & Refresh */}
      <Header
        user={authUser}
        stats={stats}
        onRefresh={() => fetchVouchers(true)}
        onLogout={handleLogout}
        onOpenConfigModal={() => setIsConfigModalOpen(true)}
        isRefreshing={isRefreshing}
      />

      {/* 2. Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
        
        {/* Quick Link Copy Bar for Current Unit */}
        <QuickCopyLinks
          link3ss={activeLink3ss}
          link5ss={activeLink5ss}
          unitName={activeUnitDisplayName}
        />

        {/* 4 Cards: Total, 3 Sessões, 5 Sessões, Cadastros Hoje */}
        <StatCards
          stats={dynamicStats}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          selectedPeriod={selectedPeriod}
          onSelectPeriod={(p) => handlePeriodChange(p)}
        />

        {/* Filters (Todos, 3 Sessões, 5 Sessões), Date Period Filter, Unit Filter for Admin & Search */}
        <FilterAndSearch
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          counts={tabCounts}
          selectedPeriod={selectedPeriod}
          customRange={customRange}
          onPeriodChange={handlePeriodChange}
          totalRecordsCount={records.length}
          filteredRecordsCount={filteredRecords.length}
          isAdmin={authUser.isAdmin}
          units={allUnits}
          adminSelectedUnitId={adminSelectedUnitId}
          onAdminSelectUnit={setAdminSelectedUnitId}
        />

        {/* Records Table (Desktop) / Cards (Mobile) */}
        <VoucherList
          records={filteredRecords}
          isLoading={isLoading && records.length === 0}
          searchTerm={searchTerm}
          statusMap={statusMap}
          onStatusChange={handleStatusChange}
          isAdmin={authUser.isAdmin}
        />

      </main>

      {/* Admin Exclusive Configuration Modal */}
      {authUser.isAdmin && (
        <AdminConfigModal
          isOpen={isConfigModalOpen}
          onClose={() => setIsConfigModalOpen(false)}
          onConfigSaved={() => {
            fetchVouchers(true);
          }}
        />
      )}

    </div>
  );
}
