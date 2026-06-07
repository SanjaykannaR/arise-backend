import { DateTime } from 'luxon';

/** Returns YYYY-MM-DD for "today" in the user's timezone */
export function getTodayInTimezone(timezone: string): string {
  return DateTime.now().setZone(timezone).toISODate() ?? DateTime.utc().toISODate()!;
}

/** Parse a date string and ensure it's valid */
export function parseDate(dateStr: string): string {
  const dt = DateTime.fromISO(dateStr, { zone: 'utc' });
  if (!dt.isValid) {
    throw new Error(`Invalid date: ${dateStr}`);
  }
  return dt.toISODate()!;
}

/** Get day of week (0=Sunday) for a date in user timezone */
export function getDayOfWeek(dateStr: string, timezone: string): number {
  const dt = DateTime.fromISO(dateStr, { zone: timezone });
  return dt.weekday === 7 ? 0 : dt.weekday; // Luxon: Mon=1..Sun=7, we want Sun=0
}

/** Fix Luxon weekday to JS-style (0=Sunday) */
export function luxonWeekdayToJs(weekday: number): number {
  return weekday % 7;
}

export function jsWeekdayFromDate(dateStr: string, timezone: string): number {
  const dt = DateTime.fromISO(dateStr, { zone: timezone });
  // Luxon weekday: 1=Mon ... 7=Sun → JS: 0=Sun, 1=Mon ...
  return dt.weekday % 7;
}

export function getMonthRange(year: number, month: number, timezone: string): { from: string; to: string } {
  const start = DateTime.fromObject({ year, month, day: 1 }, { zone: timezone });
  const end = start.endOf('month');
  return {
    from: start.toISODate()!,
    to: end.toISODate()!,
  };
}

export function getYesterday(dateStr: string): string {
  return DateTime.fromISO(dateStr).minus({ days: 1 }).toISODate()!;
}

export function daysBetween(from: string, to: string): number {
  const a = DateTime.fromISO(from);
  const b = DateTime.fromISO(to);
  return Math.floor(b.diff(a, 'days').days);
}
