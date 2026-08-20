export type LeadStatus = 'pendente' | 'atendimento' | 'agendado' | 'perda';

export type DatePeriodFilter = 
  | 'todos'
  | 'hoje'
  | 'ontem'
  | 'esta_semana'
  | 'este_mes'
  | 'mes_anterior'
  | '3_meses'
  | '6_meses'
  | '12_meses'
  | 'personalizado';

export interface CustomDateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface VoucherRecord {
  id: string;
  submittedAt: string;
  submittedAtRaw?: string;
  nome: string;
  whatsapp: string;
  whatsappClean: string;
  isClient: string;
  voucherType: '3 Sessões' | '5 Sessões';
  status?: LeadStatus;
  unitId?: string;
  unitName?: string;
}

export interface VoucherStats {
  total: number;
  threeSessions: number;
  fiveSessions: number;
  today: number;
  lastUpdated: string;
  source: 'live_sheets' | 'fallback_sample';
  sheet3Configured: boolean;
  sheet5Configured: boolean;
}

export interface VouchersResponse {
  success: boolean;
  records: VoucherRecord[];
  stats: VoucherStats;
  message?: string;
}

export interface UnitConfig {
  id: string; // normalized key (e.g. 'tiangua', 'araripina', 'trafegon')
  name: string; // Display name (e.g. 'Tianguá', 'Araripina', 'Trafegon')
  password: string; // Password (e.g. '3719', '1346', '3428')
  isAdmin?: boolean;
  voucherLink3ss: string;
  voucherLink5ss: string;
  sheet3UrlOrId: string;
  sheet5UrlOrId: string;
}

export interface AuthUser {
  id: string;
  name: string;
  isAdmin: boolean;
  voucherLink3ss: string;
  voucherLink5ss: string;
  sheet3UrlOrId: string;
  sheet5UrlOrId: string;
}
