import { DatePeriodFilter, CustomDateRange, VoucherRecord } from '../types';

export interface DateFilterOption {
  id: DatePeriodFilter;
  label: string;
  shortLabel?: string;
  description?: string;
}

export const DATE_FILTER_OPTIONS: DateFilterOption[] = [
  { id: 'todos', label: 'Todo o Período', shortLabel: 'Todos' },
  { id: 'personalizado', label: 'Calendário (personalizado)', shortLabel: 'Personalizado' },
  { id: '12_meses', label: '12 meses', shortLabel: '12 meses' },
  { id: '6_meses', label: '6 meses', shortLabel: '6 meses' },
  { id: '3_meses', label: '3 meses', shortLabel: '3 meses' },
  { id: 'mes_anterior', label: 'Mês anterior', shortLabel: 'Mês anterior' },
  { id: 'este_mes', label: 'Este mês', shortLabel: 'Este mês' },
  { id: 'esta_semana', label: 'Esta semana', shortLabel: 'Esta semana' },
  { id: 'ontem', label: 'Ontem', shortLabel: 'Ontem' },
  { id: 'hoje', label: 'Hoje', shortLabel: 'Hoje' },
];

/**
 * Parses Brazilian format (DD/MM/YYYY or DD/MM/YYYY HH:mm:ss) or ISO format into Date object.
 */
export function parseVoucherDate(dateStr?: string): Date | null {
  if (!dateStr || !dateStr.trim()) return null;
  const s = dateStr.trim();

  if (s.includes('/')) {
    const parts = s.split(' ');
    const datePart = parts[0];
    const timePart = parts[1] || '';
    const dateSubParts = datePart.split('/');
    if (dateSubParts.length === 3) {
      let day = parseInt(dateSubParts[0], 10);
      let month = parseInt(dateSubParts[1], 10);
      let year = parseInt(dateSubParts[2], 10);
      if (year < 100) year += 2000;

      let hours = 0;
      let minutes = 0;
      let seconds = 0;
      if (timePart) {
        const timeSubParts = timePart.split(':');
        hours = parseInt(timeSubParts[0], 10) || 0;
        minutes = parseInt(timeSubParts[1], 10) || 0;
        seconds = parseInt(timeSubParts[2], 10) || 0;
      }
      const d = new Date(year, month - 1, day, hours, minutes, seconds);
      if (!isNaN(d.getTime())) return d;
    }
  }

  // ISO or YYYY-MM-DD or standard parse
  const d = new Date(s);
  if (!isNaN(d.getTime())) return d;

  return null;
}

/**
 * Calculates start and end timestamps for the given period
 */
export function getPeriodRange(
  period: DatePeriodFilter,
  customRange?: CustomDateRange
): { start: Date | null; end: Date | null } {
  const now = new Date();

  // Helper start/end of day
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

  switch (period) {
    case 'todos':
      return { start: null, end: null };

    case 'hoje': {
      return {
        start: startOfDay(now),
        end: endOfDay(now),
      };
    }

    case 'ontem': {
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      return {
        start: startOfDay(yesterday),
        end: endOfDay(yesterday),
      };
    }

    case 'esta_semana': {
      // Start of current week (Sunday or Monday, standard in BR is Monday or Sunday)
      // Let's use start of week (Sunday or Monday, Monday 00:00 is standard Brazilian work week)
      const dayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday...
      const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - diffToMonday);
      return {
        start: startOfDay(startOfWeek),
        end: endOfDay(now),
      };
    }

    case 'este_mes': {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      return {
        start: startOfMonth,
        end: endOfDay(now),
      };
    }

    case 'mes_anterior': {
      const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      // Last day of previous month
      const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      return {
        start: startOfLastMonth,
        end: endOfLastMonth,
      };
    }

    case '3_meses': {
      const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate(), 0, 0, 0, 0);
      return {
        start: threeMonthsAgo,
        end: endOfDay(now),
      };
    }

    case '6_meses': {
      const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate(), 0, 0, 0, 0);
      return {
        start: sixMonthsAgo,
        end: endOfDay(now),
      };
    }

    case '12_meses': {
      const twelveMonthsAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate(), 0, 0, 0, 0);
      return {
        start: twelveMonthsAgo,
        end: endOfDay(now),
      };
    }

    case 'personalizado': {
      let start: Date | null = null;
      let end: Date | null = null;

      if (customRange?.startDate) {
        const [y, m, d] = customRange.startDate.split('-').map(Number);
        if (y && m && d) {
          start = new Date(y, m - 1, d, 0, 0, 0, 0);
        }
      }

      if (customRange?.endDate) {
        const [y, m, d] = customRange.endDate.split('-').map(Number);
        if (y && m && d) {
          end = new Date(y, m - 1, d, 23, 59, 59, 999);
        }
      }

      return { start, end };
    }

    default:
      return { start: null, end: null };
  }
}

/**
 * Filter a record list based on selected date period and optional custom date range
 */
export function filterRecordsByPeriod(
  records: VoucherRecord[],
  period: DatePeriodFilter,
  customRange?: CustomDateRange
): VoucherRecord[] {
  if (period === 'todos') {
    return records;
  }

  const { start, end } = getPeriodRange(period, customRange);
  if (!start && !end) {
    return records;
  }

  const startTime = start ? start.getTime() : -Infinity;
  const endTime = end ? end.getTime() : Infinity;

  return records.filter((record) => {
    const recordDate = parseVoucherDate(record.submittedAtRaw || record.submittedAt);
    if (!recordDate) {
      // If date cannot be parsed, keep in list or reject? Usually keep or evaluate
      return false;
    }
    const time = recordDate.getTime();
    return time >= startTime && time <= endTime;
  });
}

/**
 * Returns formatted human-readable summary of the active period
 */
export function getPeriodDescription(
  period: DatePeriodFilter,
  customRange?: CustomDateRange
): string {
  const option = DATE_FILTER_OPTIONS.find((o) => o.id === period);
  if (!option) return 'Todo o período';

  if (period === 'personalizado') {
    if (customRange?.startDate && customRange?.endDate) {
      const [sy, sm, sd] = customRange.startDate.split('-');
      const [ey, em, ed] = customRange.endDate.split('-');
      return `${sd}/${sm}/${sy} até ${ed}/${em}/${ey}`;
    } else if (customRange?.startDate) {
      const [sy, sm, sd] = customRange.startDate.split('-');
      return `A partir de ${sd}/${sm}/${sy}`;
    } else if (customRange?.endDate) {
      const [ey, em, ed] = customRange.endDate.split('-');
      return `Até ${ed}/${em}/${ey}`;
    }
    return 'Calendário personalizado';
  }

  return option.label;
}
