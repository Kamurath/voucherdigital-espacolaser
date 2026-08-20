import { UnitConfig, AuthUser } from '../types';

export function normalizeLogin(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function extractSheetId(input: string): string {
  if (!input) return '';
  const trimmed = input.trim();
  
  // Check if it's already just an ID
  if (/^[a-zA-Z0-9_-]{25,}$/.test(trimmed)) {
    return trimmed;
  }
  
  // Check if it's a Google Sheets URL
  const match = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return match[1];
  }
  
  return trimmed;
}

export const DEFAULT_UNITS: UnitConfig[] = [
  {
    id: 'araripina',
    name: 'Araripina',
    password: '1346',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/voucherararipina/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/voucherararipina',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'serra',
    name: 'Serra',
    password: '4679',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/voucherserra/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/voucherserra',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'garanhuns',
    name: 'Garanhuns',
    password: '7946',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/vouchergaranhuns/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/vouchergaranhuns',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'cajazeiras',
    name: 'Cajazeiras',
    password: '4613',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/vouchercajazeiras/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/vouchercajazeiras',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'vitoria',
    name: 'Vitória',
    password: '3164',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/vouchervitoria/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/vouchervitoria',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'livramento',
    name: 'Livramento',
    password: '6497',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/voucherlivramento/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/voucherlivramento',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'muriae',
    name: 'Muriaé',
    password: '9731',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/vouchermuriae/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/vouchermuriae',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'vilhena',
    name: 'Vilhena',
    password: '6487',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/vouchervilhena/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/vouchervilhena',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'corumba',
    name: 'Corumbá',
    password: '3254',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/vouchercorumba/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/vouchercorumba',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'fortaleza',
    name: 'Fortaleza',
    password: '6598',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/voucherfortaleza/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/voucherfortaleza',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'quixada',
    name: 'Quixadá',
    password: '2167',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/voucherquixada/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/voucherquixada',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'tiangua',
    name: 'Tianguá',
    password: '3719',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/vouchertiangua/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/vouchertiangua',
    sheet3UrlOrId: '1DU8U7257KhJMrbCEdrOvmG8-9GFoth4y-0cY4VgglGE',
    sheet5UrlOrId: '119MTwNs4h7TGuAaS1Tlil0nNuPYU8WEiqeKoExNByD4',
  },
  {
    id: 'itapipoca',
    name: 'Itapipoca',
    password: '8145',
    isAdmin: false,
    voucherLink3ss: 'https://espacolaser.app.br/voucheritapipoca/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/voucheritapipoca',
    sheet3UrlOrId: '',
    sheet5UrlOrId: '',
  },
  {
    id: 'trafegon',
    name: 'Trafegon',
    password: '3428',
    isAdmin: true,
    voucherLink3ss: 'https://espacolaser.app.br/vouchertiangua/3ss',
    voucherLink5ss: 'https://espacolaser.app.br/vouchertiangua',
    sheet3UrlOrId: '1DU8U7257KhJMrbCEdrOvmG8-9GFoth4y-0cY4VgglGE',
    sheet5UrlOrId: '119MTwNs4h7TGuAaS1Tlil0nNuPYU8WEiqeKoExNByD4',
  },
];

const CONFIG_STORAGE_KEY = 'espacolaser_units_config_v2';
const AUTH_STORAGE_KEY = 'espacolaser_current_auth_user';

export function getUnitsConfig(): UnitConfig[] {
  try {
    const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!saved) return DEFAULT_UNITS;
    const parsed: UnitConfig[] = JSON.parse(saved);
    
    // Ensure all default units exist in parsed list
    const unitMap = new Map(parsed.map(u => [u.id, u]));
    return DEFAULT_UNITS.map(defaultUnit => {
      const existing = unitMap.get(defaultUnit.id);
      return existing ? { ...defaultUnit, ...existing } : defaultUnit;
    });
  } catch (err) {
    console.error('Erro ao ler configuração de unidades:', err);
    return DEFAULT_UNITS;
  }
}

export function saveUnitsConfig(configs: UnitConfig[]): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(configs));
  } catch (err) {
    console.error('Erro ao salvar configuração de unidades:', err);
  }
}

export function updateSingleUnitConfig(unitId: string, updates: Partial<UnitConfig>): UnitConfig[] {
  const current = getUnitsConfig();
  const updated = current.map(u => {
    if (u.id === unitId) {
      return { ...u, ...updates };
    }
    return u;
  });
  saveUnitsConfig(updated);
  return updated;
}

export function authenticateUser(loginInput: string, passwordInput: string): { success: boolean; user?: AuthUser; message?: string } {
  const normalizedLogin = normalizeLogin(loginInput);
  const cleanPassword = (passwordInput || '').trim();

  if (!normalizedLogin || !cleanPassword) {
    return { success: false, message: 'Por favor, informe o login e a senha.' };
  }

  const units = getUnitsConfig();
  
  // Find matching unit by normalized id or normalized display name
  const matchedUnit = units.find(u => {
    return u.id === normalizedLogin || normalizeLogin(u.name) === normalizedLogin;
  });

  if (!matchedUnit) {
    return { success: false, message: 'Usuário não encontrado. Verifique o login digitado.' };
  }

  if (matchedUnit.password !== cleanPassword) {
    return { success: false, message: 'Senha incorreta para esta unidade.' };
  }

  const authUser: AuthUser = {
    id: matchedUnit.id,
    name: matchedUnit.name,
    isAdmin: !!matchedUnit.isAdmin,
    voucherLink3ss: matchedUnit.voucherLink3ss,
    voucherLink5ss: matchedUnit.voucherLink5ss,
    sheet3UrlOrId: matchedUnit.sheet3UrlOrId,
    sheet5UrlOrId: matchedUnit.sheet5UrlOrId,
  };

  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authUser));
  } catch (err) {
    console.error('Erro ao salvar sessão:', err);
  }

  return { success: true, user: authUser };
}

export function getSavedAuthUser(): AuthUser | null {
  try {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function logoutUser(): void {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (err) {
    console.error('Erro ao encerrar sessão:', err);
  }
}

export interface BackupData {
  version: number;
  exportedAt: string;
  app: string;
  units: UnitConfig[];
  leadStatusMap?: Record<string, string>;
}

export function exportAllConfigurations(): BackupData {
  const units = getUnitsConfig();
  let leadStatusMap: Record<string, string> = {};
  try {
    const savedStatus = localStorage.getItem('espacolaser_lead_status_map');
    if (savedStatus) {
      leadStatusMap = JSON.parse(savedStatus);
    }
  } catch (e) {
    console.warn('Erro ao ler leadStatusMap para backup:', e);
  }

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    app: 'Espacolaser Voucher Digital',
    units,
    leadStatusMap,
  };
}

export function importAllConfigurations(backup: unknown): { success: boolean; message: string; count?: number } {
  try {
    if (!backup || typeof backup !== 'object') {
      return { success: false, message: 'Arquivo de backup inválido ou vazio.' };
    }

    const data = backup as Partial<BackupData> & { [key: string]: unknown };
    let unitsToImport: UnitConfig[] = [];

    if (Array.isArray(data.units)) {
      unitsToImport = data.units;
    } else if (Array.isArray(backup)) {
      unitsToImport = backup as UnitConfig[];
    } else {
      return { success: false, message: 'Estrutura de dados não reconhecida: lista de unidades ausente.' };
    }

    // Validate units
    const validUnits: UnitConfig[] = [];
    for (const item of unitsToImport) {
      if (item && typeof item === 'object' && item.id && item.name) {
        validUnits.push({
          id: String(item.id).toLowerCase().trim(),
          name: String(item.name).trim(),
          password: String(item.password || '').trim(),
          isAdmin: Boolean(item.isAdmin),
          voucherLink3ss: String(item.voucherLink3ss || '').trim(),
          voucherLink5ss: String(item.voucherLink5ss || '').trim(),
          sheet3UrlOrId: String(item.sheet3UrlOrId || '').trim(),
          sheet5UrlOrId: String(item.sheet5UrlOrId || '').trim(),
        });
      }
    }

    if (validUnits.length === 0) {
      return { success: false, message: 'Nenhuma unidade válida encontrada no arquivo fornecido.' };
    }

    // Merge with defaults if some are missing to ensure full platform stability
    const unitMap = new Map(validUnits.map(u => [u.id, u]));
    const finalUnits = DEFAULT_UNITS.map(defaultUnit => {
      const imported = unitMap.get(defaultUnit.id);
      return imported ? { ...defaultUnit, ...imported } : defaultUnit;
    });

    // Also append any custom added units that weren't in default
    validUnits.forEach(u => {
      if (!finalUnits.some(fu => fu.id === u.id)) {
        finalUnits.push(u);
      }
    });

    saveUnitsConfig(finalUnits);

    // Import status map if available
    if (data.leadStatusMap && typeof data.leadStatusMap === 'object') {
      try {
        localStorage.setItem('espacolaser_lead_status_map', JSON.stringify(data.leadStatusMap));
      } catch (e) {
        console.warn('Erro ao salvar status map importado:', e);
      }
    }

    return { 
      success: true, 
      message: `Configurações importadas com sucesso! ${finalUnits.length} unidades restauradas.`,
      count: finalUnits.length,
    };
  } catch (err) {
    console.error('Erro na importação:', err);
    return { success: false, message: `Falha ao processar importação: ${err instanceof Error ? err.message : 'Erro desconhecido'}` };
  }
}

