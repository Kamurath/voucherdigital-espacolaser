import { RefreshCw, FileSpreadsheet, CheckCircle2, Settings, LogOut, ShieldCheck, Building2 } from 'lucide-react';
import { VoucherStats, AuthUser } from '../types';

interface HeaderProps {
  user: AuthUser | null;
  stats: VoucherStats | null;
  onRefresh: () => void;
  onLogout: () => void;
  onOpenConfigModal?: () => void;
  isRefreshing: boolean;
}

export function Header({
  user,
  stats,
  onRefresh,
  onLogout,
  onOpenConfigModal,
  isRefreshing,
}: HeaderProps) {
  const isAdmin = user?.isAdmin;

  return (
    <header className="border-b border-[#0a1845] bg-[#050a30] text-white shadow-md sticky top-0 z-30 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
          
          {/* Titles & Logged Unit Info */}
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-lg font-bold text-white tracking-wider uppercase">
                  VOUCHER DIGITAL
                </h1>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  isAdmin 
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' 
                    : 'bg-blue-500/20 text-cyan-300 border border-cyan-400/30'
                }`}>
                  {isAdmin ? <ShieldCheck className="w-3 h-3 text-amber-400" /> : <Building2 className="w-3 h-3" />}
                  <span>{user?.name || 'Espaçolaser'}</span>
                </span>
                {isAdmin && (
                  <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-amber-500 text-amber-950">
                    Administrador
                  </span>
                )}
              </div>
              <p className="text-xs text-blue-200/75 font-medium">
                {isAdmin ? 'Painel Geral de Todas as Unidades' : `Espaçolaser ${user?.name || ''}`}
              </p>
            </div>
          </div>

          {/* Actions & Status */}
          <div className="flex items-center justify-between sm:justify-end flex-wrap gap-2 sm:gap-2.5">
            
            {/* Last update text */}
            {stats?.lastUpdated && (
              <div className="flex items-center gap-1.5 text-xs text-blue-100/80 order-last sm:order-first w-full sm:w-auto text-center sm:text-left justify-center sm:justify-start pt-1 sm:pt-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Última atualização: <strong className="font-semibold text-white">{stats.lastUpdated}</strong></span>
              </div>
            )}

            {/* Sheets Status Indicator */}
            <div
              id="sheets-status-badge"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border bg-emerald-950/60 text-emerald-300 border-emerald-700/60"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Planilhas Conectadas</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>

            {/* Admin-Exclusive "Configurar" Button */}
            {isAdmin && onOpenConfigModal && (
              <button
                id="admin-config-btn"
                onClick={onOpenConfigModal}
                title="Configurar Senhas, Planilhas e Links"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-amber-950 shadow-sm transition-all active:scale-95 cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>CONFIGURAR</span>
              </button>
            )}

            {/* Refresh Button */}
            <button
              id="refresh-data-btn"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-blue-500 hover:bg-blue-400 text-white shadow-sm transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>ATUALIZAR</span>
            </button>

            {/* Logout Button */}
            <button
              id="logout-btn"
              onClick={onLogout}
              title="Sair do painel"
              className="p-2 rounded-lg text-rose-300 hover:text-white hover:bg-rose-900/50 border border-rose-800/60 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>

          </div>
        </div>
      </div>
    </header>
  );
}
