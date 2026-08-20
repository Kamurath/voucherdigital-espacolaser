import React, { useState, useRef, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, 
  ChevronDown, 
  CalendarRange, 
  Check, 
  X, 
  Clock, 
  Sparkles 
} from 'lucide-react';
import { DatePeriodFilter, CustomDateRange } from '../types';
import { DATE_FILTER_OPTIONS, getPeriodDescription } from '../services/dateFilter';

interface DatePeriodSelectorProps {
  selectedPeriod: DatePeriodFilter;
  customRange: CustomDateRange;
  onPeriodChange: (period: DatePeriodFilter, range?: CustomDateRange) => void;
  filteredCount?: number;
  totalCount?: number;
}

export function DatePeriodSelector({
  selectedPeriod,
  customRange,
  onPeriodChange,
  filteredCount,
  totalCount,
}: DatePeriodSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  
  // Local state for custom range input
  const [tempStartDate, setTempStartDate] = useState(customRange.startDate || '');
  const [tempEndDate, setTempEndDate] = useState(customRange.endDate || '');

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectPeriod = (periodId: DatePeriodFilter) => {
    if (periodId === 'personalizado') {
      setShowCustomModal(true);
      setIsOpen(false);
    } else {
      onPeriodChange(periodId);
      setIsOpen(false);
      setShowCustomModal(false);
    }
  };

  const handleApplyCustomRange = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onPeriodChange('personalizado', {
      startDate: tempStartDate,
      endDate: tempEndDate,
    });
    setShowCustomModal(false);
  };

  const handleResetPeriod = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPeriodChange('todos');
    setTempStartDate('');
    setTempEndDate('');
    setShowCustomModal(false);
  };

  const activeDescription = getPeriodDescription(selectedPeriod, customRange);
  const isFiltered = selectedPeriod !== 'todos';

  return (
    <div className="relative" ref={dropdownRef}>
      
      {/* Trigger Button */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          id="date-period-dropdown-btn"
          onClick={() => setIsOpen(!isOpen)}
          className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer border ${
            isFiltered
              ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 ring-1 ring-blue-500/20'
              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <CalendarIcon className={`w-3.5 h-3.5 ${isFiltered ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
          
          <span className="font-semibold text-slate-500 dark:text-slate-400">Período:</span>
          
          <span className="font-bold text-slate-900 dark:text-white">
            {activeDescription}
          </span>

          {isFiltered && (
            <span
              id="clear-period-btn"
              onClick={handleResetPeriod}
              title="Limpar filtro de período"
              className="p-0.5 rounded hover:bg-blue-200/60 dark:hover:bg-blue-900 text-blue-600 dark:text-blue-300 cursor-pointer ml-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}

          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>

        {/* Info count indicator if filtered */}
        {isFiltered && filteredCount !== undefined && totalCount !== undefined && (
          <span className="hidden sm:inline-flex items-center px-2 py-1 rounded-md text-[11px] font-semibold bg-blue-100 dark:bg-blue-950/80 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            {filteredCount} de {totalCount} leads
          </span>
        )}
      </div>

      {/* Dropdown Menu */}
      {isOpen && (
        <div 
          id="date-period-dropdown-menu"
          className="absolute left-0 sm:right-0 sm:left-auto top-full mt-2 w-72 sm:w-80 bg-white dark:bg-[#0d1b2e] rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-40 animate-in fade-in zoom-in-95 duration-100 divide-y divide-slate-100 dark:divide-slate-800"
        >
          {/* Header */}
          <div className="px-3.5 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-500" />
              Filtrar por Período
            </span>
            {isFiltered && (
              <button
                type="button"
                onClick={handleResetPeriod}
                className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer lowercase"
              >
                Limpar
              </button>
            )}
          </div>

          {/* Preset Options Grid / List */}
          <div className="p-1.5 space-y-0.5 max-h-[360px] overflow-y-auto">
            {DATE_FILTER_OPTIONS.map((option) => {
              const isSelected = selectedPeriod === option.id;
              const isCustom = option.id === 'personalizado';

              return (
                <button
                  key={option.id}
                  id={`period-option-${option.id}`}
                  type="button"
                  onClick={() => handleSelectPeriod(option.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white font-bold shadow-xs'
                      : isCustom
                      ? 'bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-300 font-semibold hover:bg-amber-100 dark:hover:bg-amber-950/60'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isCustom ? (
                      <CalendarRange className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-amber-500'}`} />
                    ) : (
                      <CalendarIcon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-400'}`} />
                    )}
                    <span>{option.label}</span>
                  </div>

                  {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              );
            })}
          </div>

          {/* Bottom quick custom range button */}
          <div className="p-2 bg-slate-50 dark:bg-slate-900/60 rounded-b-xl">
            <button
              type="button"
              id="open-custom-date-modal-btn"
              onClick={() => {
                setShowCustomModal(true);
                setIsOpen(false);
              }}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 border border-blue-200 dark:border-blue-800 transition-colors cursor-pointer"
            >
              <CalendarRange className="w-3.5 h-3.5" />
              <span>Abrir Calendário Personalizado</span>
            </button>
          </div>

        </div>
      )}

      {/* CUSTOM DATE RANGE MODAL / POPOVER */}
      {showCustomModal && (
        <div 
          id="custom-date-modal-overlay"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setShowCustomModal(false)}
        >
          <div 
            className="bg-white dark:bg-[#0d1b2e] w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-[#050a30] text-white">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/20 text-cyan-300 border border-cyan-400/30">
                  <CalendarRange className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold">Calendário Personalizado</h3>
                  <p className="text-[11px] text-blue-200/80">Selecione o intervalo de datas desejado</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleApplyCustomRange} className="p-5 space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Data Inicial */}
                <div className="space-y-1.5">
                  <label 
                    htmlFor="custom-start-date" 
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Data Inicial:
                  </label>
                  <input
                    id="custom-start-date"
                    type="date"
                    value={tempStartDate}
                    onChange={(e) => setTempStartDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Data Final */}
                <div className="space-y-1.5">
                  <label 
                    htmlFor="custom-end-date" 
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Data Final:
                  </label>
                  <input
                    id="custom-end-date"
                    type="date"
                    value={tempEndDate}
                    onChange={(e) => setTempEndDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

              </div>

              {/* Quick helper shortcuts */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Atalhos Rápidos:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const today = new Date().toISOString().split('T')[0];
                      setTempStartDate(today);
                      setTempEndDate(today);
                    }}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Hoje
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
                      const end = now.toISOString().split('T')[0];
                      setTempStartDate(start);
                      setTempEndDate(end);
                    }}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Este Mês
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const now = new Date();
                      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0];
                      const end = new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0];
                      setTempStartDate(start);
                      setTempEndDate(end);
                    }}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                  >
                    Mês Anterior
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="apply-custom-date-btn"
                  disabled={!tempStartDate && !tempEndDate}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>APLICAR FILTRO</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
