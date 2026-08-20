import { MessageSquare, ExternalLink, Calendar, User, Phone, CheckCircle, XCircle, SearchX, Building2 } from 'lucide-react';
import { VoucherRecord, LeadStatus } from '../types';
import { StatusBadgeButton } from './StatusBadgeButton';

interface VoucherListProps {
  records: VoucherRecord[];
  isLoading: boolean;
  searchTerm: string;
  statusMap: Record<string, LeadStatus>;
  onStatusChange: (recordId: string, newStatus: LeadStatus) => void;
  isAdmin?: boolean;
}

export function VoucherList({ 
  records, 
  isLoading, 
  searchTerm,
  statusMap,
  onStatusChange,
  isAdmin,
}: VoucherListProps) {
  if (isLoading) {
    return (
      <div className="bg-white dark:bg-[#0d1b2e] rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm">
        <div className="inline-block animate-spin rounded-full h-9 w-9 border-3 border-blue-600 border-t-transparent mb-3" />
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Carregando dados das planilhas em tempo real...
        </p>
        <p className="text-xs text-slate-400 mt-1">
          Sincronizando com Google Sheets
        </p>
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <div
        id="empty-state"
        className="bg-white dark:bg-[#0d1b2e] rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm space-y-3"
      >
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 mb-1">
          <SearchX className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
          Nenhum cadastro encontrado
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          {searchTerm
            ? `Nenhum resultado para "${searchTerm}". Tente buscar por outro nome ou número.`
            : 'Não há registros disponíveis nesta categoria.'}
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#0d1b2e] rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      
      {/* DESKTOP & TABLET VIEW (TABLE) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-900/50 text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <th className="py-3.5 px-4 font-semibold">Data</th>
              {isAdmin && <th className="py-3.5 px-4 font-semibold">Unidade</th>}
              <th className="py-3.5 px-4 font-semibold">Nome</th>
              <th className="py-3.5 px-4 font-semibold">WhatsApp</th>
              <th className="py-3.5 px-4 font-semibold text-center">Já é cliente?</th>
              <th className="py-3.5 px-4 font-semibold text-center">Voucher</th>
              <th className="py-3.5 px-4 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {records.map((record) => {
              const isSim = record.isClient.toLowerCase() === 'sim';
              const is3 = record.voucherType === '3 Sessões';
              const waUrl = `https://wa.me/${record.whatsappClean}`;
              const currentStatus: LeadStatus = statusMap[record.id] || record.status || 'pendente';

              return (
                <tr
                  key={record.id}
                  id={`row-${record.id}`}
                  className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                >
                  {/* 1. Data */}
                  <td className="py-3.5 px-4 text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {record.submittedAt}
                  </td>

                  {/* Optional Unit Column for Admin */}
                  {isAdmin && (
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <Building2 className="w-3 h-3 text-amber-500" />
                        {record.unitName || 'Geral'}
                      </span>
                    </td>
                  )}

                  {/* 2. Nome */}
                  <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                    {record.nome}
                  </td>

                  {/* 3. WhatsApp with Clickable WhatsApp link */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">
                        {record.whatsapp}
                      </span>
                      {record.whatsappClean && (
                        <a
                          id={`wa-btn-${record.id}`}
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Abrir WhatsApp"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs transition-transform active:scale-95 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                          <ExternalLink className="w-3 h-3 opacity-70" />
                        </a>
                      )}
                    </div>
                  </td>

                  {/* 4. Já é cliente? */}
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        isSim
                          ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {isSim ? <CheckCircle className="w-3 h-3 text-blue-600 dark:text-blue-400" /> : <XCircle className="w-3 h-3 text-slate-400" />}
                      {record.isClient}
                    </span>
                  </td>

                  {/* 5. Voucher */}
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                        is3
                          ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                          : 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                      }`}
                    >
                      {record.voucherType}
                    </span>
                  </td>

                  {/* 6. Interactive Status Button */}
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <StatusBadgeButton
                      recordId={record.id}
                      currentStatus={currentStatus}
                      onChangeStatus={onStatusChange}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MOBILE VIEW (CARDS) */}
      <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/80">
        {records.map((record) => {
          const isSim = record.isClient.toLowerCase() === 'sim';
          const is3 = record.voucherType === '3 Sessões';
          const waUrl = `https://wa.me/${record.whatsappClean}`;
          const currentStatus: LeadStatus = statusMap[record.id] || record.status || 'pendente';

          return (
            <div
              key={record.id}
              id={`card-mobile-${record.id}`}
              className="p-4 space-y-3 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
            >
              {/* Header of mobile card: Date, Voucher Type & Status */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{record.submittedAt}</span>
                  {isAdmin && record.unitName && (
                    <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800">
                      {record.unitName}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      is3
                        ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800'
                        : 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                    }`}
                  >
                    {record.voucherType}
                  </span>
                  <StatusBadgeButton
                    recordId={record.id}
                    currentStatus={currentStatus}
                    onChangeStatus={onStatusChange}
                  />
                </div>
              </div>

              {/* Name */}
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-blue-500 flex-shrink-0" />
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  {record.nome}
                </h4>
              </div>

              {/* Client tag and WhatsApp Action */}
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                
                {/* Client tag */}
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Cliente:</span>
                  <span
                    className={`font-semibold ${
                      isSim ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {record.isClient}
                  </span>
                </div>

                {/* WhatsApp button */}
                {record.whatsappClean && (
                  <a
                    id={`wa-btn-mob-${record.id}`}
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white shadow-xs transition-transform active:scale-95 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{record.whatsapp}</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
