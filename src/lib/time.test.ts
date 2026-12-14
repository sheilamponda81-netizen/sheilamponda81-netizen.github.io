import { describe, expect, it } from 'vitest';
import { translate } from '../i18n/translate';
import { fromDateTimeLocal, isStale, relativeTime, STALE_AFTER_MS, toDateTimeLocal } from './time';

const t = (k: Parameters<typeof translate>[1], p?: Parameters<typeof translate>[2]) => translate('en', k, p);
const NOW = Date.UTC(2026, 11, 14, 12, 0, 0);

describe('relativeTime', () => {
  it('formats past and future times', () => {
    expect(relativeTime(new Date(NOW - 20_000).toISOString(), t, NOW)).toBe('just now');
    expect(relativeTime(new Date(NOW - 5 * 60_000).toISOString(), t, NOW)).toBe('5 min ago');
    expect(relativeTime(new Date(NOW - 3 * 3_600_000).toISOString(), t, NOW)).toBe('3 h ago');
    expect(relativeTime(new Date(NOW + 2 * 86_400_000).toISOString(), t, NOW)).toBe('in 2 days');
    expect(relativeTime(new Date(NOW + 30 * 3_600_000).toISOString(), t, NOW)).toBe('in 1 day');
  });

  it('localises to Chichewa', () => {
    const ny = (k: Parameters<typeof translate>[1], p?: Parameters<typeof translate>[2]) => translate('ny', k, p);
    expect(relativeTime(new Date(NOW - 3 * 3_600_000).toISOString(), ny, NOW)).toBe('maola 3 apitawo');
  });
});

describe('isStale', () => {
  it('flags updates older than the threshold', () => {
    expect(isStale(new Date(NOW - STALE_AFTER_MS - 1).toISOString(), NOW)).toBe(true);
    expect(isStale(new Date(NOW - 60_000).toISOString(), NOW)).toBe(false);
  });
});

describe('datetime-local conversion', () => {
  it('round-trips', () => {
    const iso = new Date(2026, 11, 20, 9, 30).toISOString();
    expect(fromDateTimeLocal(toDateTimeLocal(iso))).toBe(iso);
    expect(fromDateTimeLocal('')).toBeNull();
    expect(toDateTimeLocal(null)).toBe('');
  });
});
