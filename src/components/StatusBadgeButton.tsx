import React, { useState, useRef, useEffect } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  PhoneCall, 
  AlertTriangle, 
  ChevronDown 
} from 'lucide-react';
import { LeadStatus } from '../types';

interface StatusBadgeButtonProps {
  recordId: string;
  currentStatus?: LeadStatus;
  onChangeStatus: (recordId: string, newStatus: LeadStatus) => void;
}

export const STATUS_CONFIG: Record<
  LeadStatus,
  {
    label: string;
    shortLabel: string;
    bgClass: string;
    borderClass: string;
    textClass: string;
    badgeBg: string;
    icon: React.ElementType;
    dotColor: string;
    next: LeadStatus;
  }
> = {
  pendente: {
    label: 'Pendente',
    shortLabel: 'Pendente',
    bgClass: 'bg-amber-500 hover:bg-amber-600 dark:bg-amber-600 dark:hover:bg-amber-500 text-amber-950 dark:text-white',
    borderClass: 'border-amber-400 dark:border-amber-500',
    textClass: 'text-amber-900 dark:text-amber-100',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/70 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300',
    icon: Clock,
    dotColor: 'bg-amber-500',
    next: 'atendimento',
  },
  atendimento: {
    label: 'Em Atendimento',
    shortLabel: 'Atendimento',
    bgClass: 'bg-sky-500 hover:bg-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 text-white',
    borderClass: 'border-sky-400 dark:border-sky-500',
    textClass: 'text-sky-900 dark:text-sky-100',
    badgeBg: 'bg-sky-100 dark:bg-sky-950/70 border-sky-300 dark:border-sky-700 text-sky-800 dark:text-sky-300',
    icon: PhoneCall,
    dotColor: 'bg-sky-500',
    next: 'agendado',
  },
  agendado: {
    label: 'Agendado',
    shortLabel: 'Agendado',
    bgClass: 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white',
    borderClass: 'border-emerald-500 dark:border-emerald-500',
    textClass: 'text-emerald-900 dark:text-emerald-100',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/70 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300',
    icon: CheckCircle2,
    dotColor: 'bg-emerald-500',
    next: 'perda',
  },
  perda: {
    label: 'Perda / Erro',
    shortLabel: 'Perda/Erro',
    bgClass: 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 text-white',
    borderClass: 'border-rose-500 dark:border-rose-500',
    textClass: 'text-rose-900 dark:text-rose-100',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/70 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-300',
    icon: AlertTriangle,
    dotColor: 'bg-rose-500',
    next: 'pendente',
  },
};

export function StatusBadgeButton({
  recordId,
  currentStatus = 'pendente',
  onChangeStatus,
}: StatusBadgeButtonProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const statusKey: LeadStatus = currentStatus in STATUS_CONFIG ? currentStatus : 'pendente';
  const config = STATUS_CONFIG[statusKey];
  const Icon = config.icon;

  // Close menu on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  const handleCycle = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChangeStatus(recordId, config.next);
  };

  const handleSelect = (e: React.MouseEvent, status: LeadStatus) => {
    e.stopPropagation();
    onChangeStatus(recordId, status);
    setMenuOpen(false);
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Interactive Status Button that toggles/cycles states */}
      <div className="inline-flex rounded-lg shadow-xs overflow-hidden border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        
        {/* Main click to cycle button */}
        <button
          type="button"
          id={`status-btn-${recordId}`}
          onClick={handleCycle}
          title={`Status atual: ${config.label} (Clique para alternar para ${STATUS_CONFIG[config.next].label})`}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold transition-all cursor-pointer active:scale-95 ${config.bgClass}`}
        >
          <Icon className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="whitespace-nowrap">{config.shortLabel}</span>
        </button>

        {/* Small dropdown arrow to pick directly */}
        <button
          type="button"
          id={`status-dropdown-trigger-${recordId}`}
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((prev) => !prev);
          }}
          title="Escolher status específico"
          aria-label="Abrir menu de status"
          className={`px-1 py-1 border-l border-black/10 dark:border-white/10 hover:bg-black/10 transition-colors cursor-pointer ${config.bgClass}`}
        >
          <ChevronDown className={`w-3 h-3 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Dropdown Menu */}
      {menuOpen && (
        <div 
          id={`status-menu-${recordId}`}
          className="absolute right-0 top-full mt-1.5 w-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 py-1 overflow-hidden animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800">
            Definir Status:
          </div>

          {(['agendado', 'atendimento', 'pendente', 'perda'] as LeadStatus[]).map((st) => {
            const itemConfig = STATUS_CONFIG[st];
            const ItemIcon = itemConfig.icon;
            const isSelected = st === statusKey;

            return (
              <button
                key={st}
                type="button"
                id={`status-option-${recordId}-${st}`}
                onClick={(e) => handleSelect(e, st)}
                className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/60 font-bold text-blue-600 dark:text-blue-400'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${itemConfig.dotColor}`} />
                <ItemIcon className="w-3.5 h-3.5 text-slate-400" />
                <span className="flex-1">{itemConfig.label}</span>
                {isSelected && <span className="text-[10px] font-bold text-blue-500">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
