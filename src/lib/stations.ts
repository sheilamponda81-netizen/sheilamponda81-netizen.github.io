import { getDistrict } from '../data/districts';
import { FUEL_TYPES, type FuelType, type Station } from '../types/domain';

export function hasAnyFuel(station: Station): boolean {
  return FUEL_TYPES.some((f) => station.fuels[f].available);
}

export type FuelFilter = 'all' | 'any' | FuelType;

export function matchesFilter(station: Station, filter: FuelFilter): boolean {
  if (filter === 'all') return true;
  if (filter === 'any') return hasAnyFuel(station);
  return station.fuels[filter].available;
}

/** Stations with fuel first, then alphabetical. */
export function sortByAvailability(stations: Station[]): Station[] {
  return [...stations].sort((a, b) => {
    const diff = Number(hasAnyFuel(b)) - Number(hasAnyFuel(a));
    return diff !== 0 ? diff : a.name.localeCompare(b.name);
  });
}

export function searchStations(stations: Station[], query: string): Station[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return stations.filter((s) => {
    const district = getDistrict(s.districtId)?.name ?? '';
    return [s.name, s.area, s.landmark, s.brand, district].some((v) => v.toLowerCase().includes(q));
  });
}

export function mapsUrl(station: Station): string | null {
  if (station.latitude === null || station.longitude === null) return null;
  return `https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`;
}
