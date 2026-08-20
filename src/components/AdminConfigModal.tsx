import React, { useState, useRef } from 'react';
import { 
  X, 
  Settings, 
  Save, 
  Key, 
  FileSpreadsheet, 
  Link2, 
  Copy, 
  Check, 
  Building2, 
  CheckCircle2, 
  Layers,
  Download,
  Upload,
  Shield,
  AlertCircle,
  FileCode,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import { UnitConfig } from '../types';
import { 
  getUnitsConfig, 
  saveUnitsConfig, 
  exportAllConfigurations, 
  importAllConfigurations 
} from '../services/configStore';

interface AdminConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: () => void;
}

export function AdminConfigModal({ isOpen, onClose, onConfigSaved }: AdminConfigModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<'configs' | 'voucher_links' | 'backup'>('configs');
  const [units, setUnits] = useState<UnitConfig[]>(() => getUnitsConfig());
  const [selectedUnitId, setSelectedUnitId] = useState<string>('tiangua');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Backup / Import States
  const [importText, setImportText] = useState('');
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: '',
  });
  const [isExporting, setIsExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const currentUnit = units.find(u => u.id === selectedUnitId) || units[0];

  const handleFieldChange = (field: keyof UnitConfig, value: string) => {
    setUnits(prev => prev.map(u => {
      if (u.id === selectedUnitId) {
        return { ...u, [field]: value };
      }
      return u;
    }));
    setSaveSuccess(false);
  };

  const handleSave = () => {
    saveUnitsConfig(units);
    setSaveSuccess(true);
    onConfigSaved();
    setTimeout(() => {
      setSaveSuccess(false);
    }, 2500);
  };

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLink(id);
      setTimeout(() => setCopiedLink(null), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedLink(id);
      setTimeout(() => setCopiedLink(null), 2000);
    }
  };

  // 1. EXPORT FUNCTION
  const handleExportBackup = () => {
    setIsExporting(true);
    try {
      // Make sure we export current in-memory edits or saved state
      saveUnitsConfig(units);
      const backup = exportAllConfigurations();
      const jsonString = JSON.stringify(backup, null, 2);
      
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `backup_espacolaser_configuracoes_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setImportStatus({
        type: 'success',
        message: 'Arquivo de backup baixado com sucesso! Guarde este arquivo em local seguro.',
      });
    } catch (err) {
      console.error('Erro ao exportar backup:', err);
      setImportStatus({
        type: 'error',
        message: 'Erro ao gerar arquivo de exportação.',
      });
    } finally {
      setTimeout(() => setIsExporting(false), 800);
    }
  };

  // Copy raw JSON to clipboard
  const handleCopyJSON = async () => {
    saveUnitsConfig(units);
    const backup = exportAllConfigurations();
    const jsonString = JSON.stringify(backup, null, 2);
    await handleCopy(jsonString, 'backup_json_copy');
  };

  // 2. IMPORT FILE FUNCTION
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        setImportText(content);
        processImport(content);
      } catch (err) {
        setImportStatus({
          type: 'error',
          message: 'Arquivo ilegível ou corrompido.',
        });
      }
    };
    reader.readAsText(file);
    // reset input value so user can select the same file again if desired
    event.target.value = '';
  };

  // Process Import Data
  const processImport = (jsonString: string) => {
    setImportStatus({ type: null, message: '' });
    if (!jsonString.trim()) {
      setImportStatus({
        type: 'error',
        message: 'Insira ou selecione um arquivo JSON de backup.',
      });
      return;
    }

    try {
      const parsed = JSON.parse(jsonString);
      const res = importAllConfigurations(parsed);

      if (res.success) {
        const refreshedUnits = getUnitsConfig();
        setUnits(refreshedUnits);
        onConfigSaved();
        setImportStatus({
          type: 'success',
          message: res.message,
        });
        setImportText('');
      } else {
        setImportStatus({
          type: 'error',
          message: res.message,
        });
      }
    } catch (err) {
      setImportStatus({
        type: 'error',
        message: 'Erro de sintaxe JSON: verifique se o formato do texto ou arquivo é válido.',
      });
    }
  };

  return (
    <div 
      id="admin-config-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150"
    >
      <div 
        className="bg-white dark:bg-[#0d1b2e] w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-[#050a30] text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-500/20 text-cyan-300 border border-cyan-400/30">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Painel de Configuração Geral</h2>
              <p className="text-xs text-blue-200/80">Acesso Exclusivo do Administrador (Trafegon)</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="close-admin-config-btn"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-4 pt-2 gap-2 overflow-x-auto">
          <button
            id="admin-tab-configs"
            onClick={() => {
              setActiveSubTab('configs');
              setImportStatus({ type: null, message: '' });
            }}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
              activeSubTab === 'configs'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-[#0d1b2e] rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Configurar Unidades e Senhas</span>
          </button>

          <button
            id="admin-tab-links"
            onClick={() => {
              setActiveSubTab('voucher_links');
              setImportStatus({ type: null, message: '' });
            }}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
              activeSubTab === 'voucher_links'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400 bg-white dark:bg-[#0d1b2e] rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Links de Vouchers</span>
          </button>

          <button
            id="admin-tab-backup"
            onClick={() => {
              setActiveSubTab('backup');
              setImportStatus({ type: null, message: '' });
            }}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer inline-flex items-center gap-2 whitespace-nowrap ${
              activeSubTab === 'backup'
                ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-[#0d1b2e] rounded-t-lg'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4 text-amber-500" />
            <span>Segurança: Exportar e Importar</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          
          {/* TAB 1: UNIT CONFIGURATIONS */}
          {activeSubTab === 'configs' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Unit Selector Sidebar */}
              <div className="md:col-span-4 space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Selecione a Unidade ({units.length}):
                </label>
                <div className="max-h-[420px] overflow-y-auto space-y-1.5 pr-1 divide-y divide-slate-100 dark:divide-slate-800/40">
                  {units.map((unit) => {
                    const isSelected = unit.id === selectedUnitId;
                    const hasSheets = !!(unit.sheet3UrlOrId || unit.sheet5UrlOrId || unit.id === 'tiangua');

                    return (
                      <button
                        key={unit.id}
                        id={`select-unit-btn-${unit.id}`}
                        onClick={() => {
                          setSelectedUnitId(unit.id);
                          setSaveSuccess(false);
                        }}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left text-xs transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white font-bold shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-900/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Building2 className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-blue-500'}`} />
                          <span>{unit.name}</span>
                          {unit.isAdmin && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-400 text-amber-950 font-black">
                              ADMIN
                            </span>
                          )}
                        </div>

                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                          isSelected 
                            ? 'bg-blue-700 text-blue-100' 
                            : hasSheets 
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300' 
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {hasSheets ? 'Sheets Conectado' : 'Sem Sheets'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Unit Form Details */}
              <div className="md:col-span-8 space-y-4 bg-slate-50/70 dark:bg-slate-900/40 p-4 sm:p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-500" />
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      Configurações: {currentUnit.name}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    ID: {currentUnit.id}
                  </span>
                </div>

                {/* Password field */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    <Key className="w-3.5 h-3.5 text-amber-500" />
                    <span>Senha de Acesso</span>
                  </label>
                  <input
                    id={`input-password-${currentUnit.id}`}
                    type="text"
                    value={currentUnit.password}
                    onChange={(e) => handleFieldChange('password', e.target.value)}
                    placeholder="Digite a nova senha para este login"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Sheets 3 Sessões */}
                <div className="space-y-1.5 pt-2">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-sky-500" />
                    <span>Google Sheets - 3 Sessões (ID ou Link Completo)</span>
                  </label>
                  <input
                    id={`input-sheet3-${currentUnit.id}`}
                    type="text"
                    value={currentUnit.sheet3UrlOrId}
                    onChange={(e) => handleFieldChange('sheet3UrlOrId', e.target.value)}
                    placeholder="Cole o link da planilha ou o ID do Google Sheets"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Sheets 5 Sessões */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Google Sheets - 5 Sessões (ID ou Link Completo)</span>
                  </label>
                  <input
                    id={`input-sheet5-${currentUnit.id}`}
                    type="text"
                    value={currentUnit.sheet5UrlOrId}
                    onChange={(e) => handleFieldChange('sheet5UrlOrId', e.target.value)}
                    placeholder="Cole o link da planilha ou o ID do Google Sheets"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Voucher Link 3 Sessões */}
                <div className="space-y-1.5 pt-2">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    <Link2 className="w-3.5 h-3.5 text-sky-500" />
                    <span>Link do Voucher - 3 Sessões</span>
                  </label>
                  <input
                    id={`input-link3-${currentUnit.id}`}
                    type="url"
                    value={currentUnit.voucherLink3ss}
                    onChange={(e) => handleFieldChange('voucherLink3ss', e.target.value)}
                    placeholder="https://espacolaser.app.br/voucherexemplo/3ss"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {/* Voucher Link 5 Sessões */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    <Link2 className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Link do Voucher - 5 Sessões</span>
                  </label>
                  <input
                    id={`input-link5-${currentUnit.id}`}
                    type="url"
                    value={currentUnit.voucherLink5ss}
                    onChange={(e) => handleFieldChange('voucherLink5ss', e.target.value)}
                    placeholder="https://espacolaser.app.br/voucherexemplo"
                    className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: ALL VOUCHER LINKS FOR QUICK COPY */}
          {activeSubTab === 'voucher_links' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                    Lista de Links de Vouchers por Unidade
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Copie facilmente os links de divulgação de qualquer usuário.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 max-h-[500px] overflow-y-auto pr-1">
                {units.map((unit) => {
                  const copyId3 = `copy-3ss-${unit.id}`;
                  const copyId5 = `copy-5ss-${unit.id}`;
                  const isCopied3 = copiedLink === copyId3;
                  const isCopied5 = copiedLink === copyId5;

                  return (
                    <div 
                      key={unit.id}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 space-y-2.5 hover:border-blue-400/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-blue-500" />
                          {unit.name}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          Senha: {unit.password}
                        </span>
                      </div>

                      {/* 3 Sessões Link */}
                      <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs">
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-bold text-sky-600 dark:text-sky-400">3 Sessões:</div>
                          <div className="truncate text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                            {unit.voucherLink3ss || 'Não configurado'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(unit.voucherLink3ss, copyId3)}
                          disabled={!unit.voucherLink3ss}
                          title="Copiar link de 3 sessões"
                          className="p-1.5 rounded-md bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900 border border-sky-200 dark:border-sky-800 transition-colors cursor-pointer disabled:opacity-40"
                        >
                          {isCopied3 ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>

                      {/* 5 Sessões Link */}
                      <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs">
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">5 Sessões:</div>
                          <div className="truncate text-slate-600 dark:text-slate-300 font-mono text-[11px]">
                            {unit.voucherLink5ss || 'Não configurado'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(unit.voucherLink5ss, copyId5)}
                          disabled={!unit.voucherLink5ss}
                          title="Copiar link de 5 sessões"
                          className="p-1.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer disabled:opacity-40"
                        >
                          {isCopied5 ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: BACKUP, EXPORT & IMPORT (SEGURANÇA) */}
          {activeSubTab === 'backup' && (
            <div className="space-y-6">
              
              {/* Intro Banner */}
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                <Shield className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-amber-900 dark:text-amber-300">
                    Segurança e Continuidade dos Dados (Backup Geral)
                  </h4>
                  <p className="text-xs text-amber-800/80 dark:text-amber-400/80 mt-1 leading-relaxed">
                    Exporte e guarde cópias das configurações de todas as {units.length} unidades (senhas, planilhas do Google Sheets vinculadas, links de vouchers e status dos leads). Caso limpe o navegador ou precise restaurar em outro dispositivo, basta importar o arquivo JSON.
                  </p>
                </div>
              </div>

              {/* Status feedback */}
              {importStatus.type && (
                <div
                  id="backup-status-alert"
                  className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-xs font-semibold animate-in fade-in duration-150 ${
                    importStatus.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {importStatus.type === 'success' ? (
                    <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  )}
                  <span>{importStatus.message}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* 1. EXPORT BOX */}
                <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      <Download className="w-4 h-4" />
                      <span>1. Exportar Configurações (Download)</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Fazer Backup Agora
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Gera um arquivo <code className="font-mono bg-slate-200 dark:bg-slate-800 px-1 py-0.5 rounded text-[11px]">.json</code> completo com todas as senhas, planilhas conectadas e links de todas as unidades.
                    </p>
                  </div>

                  <div className="space-y-2 pt-2">
                    <button
                      id="export-backup-btn"
                      onClick={handleExportBackup}
                      disabled={isExporting}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 active:scale-[0.99] text-white shadow-sm transition-all cursor-pointer disabled:opacity-60"
                    >
                      <Download className={`w-4 h-4 ${isExporting ? 'animate-bounce' : ''}`} />
                      <span>{isExporting ? 'GERANDO ARQUIVO...' : 'BAIXAR BACKUP (.JSON)'}</span>
                    </button>

                    <button
                      id="copy-backup-json-btn"
                      onClick={handleCopyJSON}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer"
                    >
                      {copiedLink === 'backup_json_copy' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600 font-bold">Código JSON Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar Dados JSON para Área de Transferência</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 2. IMPORT BOX */}
                <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      <Upload className="w-4 h-4" />
                      <span>2. Importar e Restaurar Backup</span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Carregar Arquivo ou Colar JSON
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      Selecione um arquivo de backup salvo anteriormente para restaurar todas as configurações de uma vez.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    {/* Hidden file input */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      accept=".json,application/json"
                      className="hidden"
                    />

                    <button
                      id="import-file-btn"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 active:scale-[0.99] text-white shadow-sm transition-all cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>SELECIONAR ARQUIVO DE BACKUP (.JSON)</span>
                    </button>

                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>Ou cole o código JSON aqui:</span>
                        {importText && (
                          <button
                            onClick={() => setImportText('')}
                            className="text-rose-500 hover:underline cursor-pointer"
                          >
                            Limpar
                          </button>
                        )}
                      </div>
                      <textarea
                        id="paste-import-json-textarea"
                        rows={3}
                        value={importText}
                        onChange={(e) => setImportText(e.target.value)}
                        placeholder='Cole o conteúdo do JSON aqui ({ "version": 1, "units": [...] })'
                        className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-[11px] font-mono text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
                      />
                      {importText.trim() && (
                        <button
                          id="apply-pasted-json-btn"
                          onClick={() => processImport(importText)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-700 transition-colors cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Aplicar JSON Colado</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 flex-wrap gap-2">
          
          <div className="flex items-center gap-2">
            {saveSuccess && (
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4" />
                <span>Configurações salvas com sucesso!</span>
              </div>
            )}
            
            {activeSubTab !== 'backup' && (
              <button
                type="button"
                onClick={() => setActiveSubTab('backup')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Fazer Backup / Restaurar</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              id="admin-cancel-btn"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Fechar
            </button>
            <button
              id="admin-save-all-btn"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>SALVAR ALTERAÇÕES</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
