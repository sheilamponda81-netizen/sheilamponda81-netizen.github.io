import type { TFunction } from '../i18n/translate';
import type { FuelStock, Station } from '../types/domain';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** A fuel status older than this is flagged as possibly outdated. */
export const STALE_AFTER_MS = 12 * HOUR;

/** "5 min ago", "in 3 h", localised. */
export function relativeTime(iso: string, t: TFunction, now = Date.now()): string {
  const diff = new Date(iso).getTime() - now;
  const abs = Math.abs(diff);
  const future = diff > 0;
  if (abs < MINUTE) return t('time.justNow');
  if (abs < HOUR) {
    const n = Math.round(abs / MINUTE);
    return t(future ? 'time.inMinutes' : 'time.minutesAgo', { n });
  }
  if (abs < DAY) {
    const n = Math.round(abs / HOUR);
    return t(future ? 'time.inHours' : 'time.hoursAgo', { n });
  }
  const n = Math.round(abs / DAY);
  if (n === 1) return t(future ? 'time.inDay' : 'time.dayAgo');
  return t(future ? 'time.inDays' : 'time.daysAgo', { n });
}

/** Absolute local date/time, e.g. "Mon 14 Dec, 14:30". */
export function formatDateTime(iso: string, lang: string): string {
  const locale = lang === 'ny' ? 'en-MW' : 'en-GB';
  return new Date(iso).toLocaleString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Most recent update across all of a station's fuels. */
export function lastUpdated(station: Station): string {
  return Object.values(station.fuels).reduce<string>(
    (latest, f: FuelStock) => (f.updatedAt > latest ? f.updatedAt : latest),
    station.createdAt,
  );
}

export function isStale(iso: string, now = Date.now()): boolean {
  return now - new Date(iso).getTime() > STALE_AFTER_MS;
}

/** Convert ISO to the value format of <input type="datetime-local">. */
export function toDateTimeLocal(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromDateTimeLocal(value: string): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export function formatLitres(litres: number, lang: string): string {
  return `${litres.toLocaleString(lang === 'ny' ? 'en-MW' : 'en-GB')} L`;
}
