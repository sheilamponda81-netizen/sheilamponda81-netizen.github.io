import { describe, expect, it } from 'vitest';
import { createSeedStations } from '../data/seed';
import { hasAnyFuel, matchesFilter, searchStations, sortByAvailability } from './stations';

const stations = createSeedStations(Date.UTC(2026, 0, 1));

describe('station helpers', () => {
  it('detects stations with no fuel at all', () => {
    const limbe = stations.find((s) => s.id === 'bt-limbe')!;
    expect(hasAnyFuel(limbe)).toBe(false);
    expect(matchesFilter(limbe, 'any')).toBe(false);
    expect(matchesFilter(limbe, 'all')).toBe(true);
  });

  it('filters by fuel type', () => {
    const kanengo = stations.find((s) => s.id === 'llw-kanengo')!;
    expect(matchesFilter(kanengo, 'diesel')).toBe(true);
    expect(matchesFilter(kanengo, 'petrol')).toBe(false);
  });

  it('sorts stations with fuel first', () => {
    const sorted = sortByAvailability(stations);
    const firstEmpty = sorted.findIndex((s) => !hasAnyFuel(s));
    expect(sorted.slice(firstEmpty).every((s) => !hasAnyFuel(s))).toBe(true);
  });

  it('searches by name and district', () => {
    expect(searchStations(stations, 'zomba').map((s) => s.id)).toContain('za-town');
    expect(searchStations(stations, '   ')).toEqual([]);
  });
});
