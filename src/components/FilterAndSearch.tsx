import React from 'react';
import { 
  Search, 
  X, 
  Building2
} from 'lucide-react';
import { UnitConfig, DatePeriodFilter, CustomDateRange } from '../types';
import { DatePeriodSelector } from './DatePeriodSelector';

interface FilterAndSearchProps {
  activeTab: 'todos' | '3_sessoes' | '5_sessoes';
  onSelectTab: (tab: 'todos' | '3_sessoes' | '5_sessoes') => void;
  searchTerm: string;
  onSearchChange: (value: string) => void;
  counts: {
    todos: number;
    threeSessions: number;
    fiveSessions: number;
  };
  // Period filter props
  selectedPeriod: DatePeriodFilter;
  customRange: CustomDateRange;
  onPeriodChange: (period: DatePeriodFilter, range?: CustomDateRange) => void;
  totalRecordsCount?: number;
  filteredRecordsCount?: number;
  // Admin props
  isAdmin?: boolean;
  units?: UnitConfig[];
  adminSelectedUnitId?: string;
  onAdminSelectUnit?: (unitId: string) => void;
}

export function FilterAndSearch({
  activeTab,
  onSelectTab,
  searchTerm,
  onSearchChange,
  counts,
  selectedPeriod,
  customRange,
  onPeriodChange,
  totalRecordsCount,
  filteredRecordsCount,
  isAdmin,
  units = [],
  adminSelectedUnitId = 'all',
  onAdminSelectUnit,
}: FilterAndSearchProps) {
  const tabs = [
    { id: 'todos', label: 'TODOS', count: counts.todos },
    { id: '3_sessoes', label: '3 SESSÕES', count: counts.threeSessions },
    { id: '5_sessoes', label: '5 SESSÕES', count: counts.fiveSessions },
  ] as const;

  return (
    <div className="flex flex-col gap-3.5 bg-white dark:bg-[#0d1b2e] p-3.5 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
      
      {/* 1. Admin Unit Filter selector (shown only for Admin Trafegon) */}
      {isAdmin && onAdminSelectUnit && (
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800/80 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            <Building2 className="w-4 h-4" />
            <span>Filtrar por Franquia:</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              id="admin-filter-unit-all"
              onClick={() => onAdminSelectUnit('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                adminSelectedUnitId === 'all'
                  ? 'bg-amber-500 text-amber-950 shadow-xs ring-2 ring-amber-400/40'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              Todas as Unidades
            </button>

            {units.filter(u => !u.isAdmin).map((u) => {
              const isSelected = adminSelectedUnitId === u.id;
              return (
                <button
                  key={u.id}
                  id={`admin-filter-unit-${u.id}`}
                  onClick={() => onAdminSelectUnit(u.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white font-bold shadow-xs ring-2 ring-blue-400/40'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {u.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Controls row: Tabs (Todos, 3 Sessões, 5 Sessões), Date Period Select Box & Search input */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 sm:gap-4">
        
        {/* Left: Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-900 rounded-xl overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                onClick={() => onSelectTab(tab.id)}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Date Period Select Box & Search Input */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 lg:max-w-2xl justify-end">
          
          {/* Caixa de Seleção do Filtro por Período */}
          <div className="w-full sm:w-auto">
            <DatePeriodSelector
              selectedPeriod={selectedPeriod}
              customRange={customRange}
              onPeriodChange={onPeriodChange}
              filteredCount={filteredRecordsCount}
              totalCount={totalRecordsCount}
            />
          </div>

          {/* Campo de Busca */}
          <div className="relative flex-1 min-w-[220px]">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              id="search-input"
              type="text"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar por nome ou WhatsApp..."
              className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-xs sm:text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            {searchTerm && (
              <button
                id="clear-search-btn"
                onClick={() => onSearchChange('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
