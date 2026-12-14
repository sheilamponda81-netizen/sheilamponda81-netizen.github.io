import type { District, RegionId } from '../types/domain';

/** All 28 districts of Malawi, grouped by region. */
export const DISTRICTS: readonly District[] = [
  // Northern Region
  { id: 'chitipa', name: 'Chitipa', region: 'northern' },
  { id: 'karonga', name: 'Karonga', region: 'northern' },
  { id: 'likoma', name: 'Likoma', region: 'northern' },
  { id: 'mzimba', name: 'Mzimba', region: 'northern' },
  { id: 'nkhata-bay', name: 'Nkhata Bay', region: 'northern' },
  { id: 'rumphi', name: 'Rumphi', region: 'northern' },
  // Central Region
  { id: 'dedza', name: 'Dedza', region: 'central' },
  { id: 'dowa', name: 'Dowa', region: 'central' },
  { id: 'kasungu', name: 'Kasungu', region: 'central' },
  { id: 'lilongwe', name: 'Lilongwe', region: 'central' },
  { id: 'mchinji', name: 'Mchinji', region: 'central' },
  { id: 'nkhotakota', name: 'Nkhotakota', region: 'central' },
  { id: 'ntcheu', name: 'Ntcheu', region: 'central' },
  { id: 'ntchisi', name: 'Ntchisi', region: 'central' },
  { id: 'salima', name: 'Salima', region: 'central' },
  // Southern Region
  { id: 'balaka', name: 'Balaka', region: 'southern' },
  { id: 'blantyre', name: 'Blantyre', region: 'southern' },
  { id: 'chikwawa', name: 'Chikwawa', region: 'southern' },
  { id: 'chiradzulu', name: 'Chiradzulu', region: 'southern' },
  { id: 'machinga', name: 'Machinga', region: 'southern' },
  { id: 'mangochi', name: 'Mangochi', region: 'southern' },
  { id: 'mulanje', name: 'Mulanje', region: 'southern' },
  { id: 'mwanza', name: 'Mwanza', region: 'southern' },
  { id: 'neno', name: 'Neno', region: 'southern' },
  { id: 'nsanje', name: 'Nsanje', region: 'southern' },
  { id: 'phalombe', name: 'Phalombe', region: 'southern' },
  { id: 'thyolo', name: 'Thyolo', region: 'southern' },
  { id: 'zomba', name: 'Zomba', region: 'southern' },
];

export const REGIONS: readonly RegionId[] = ['northern', 'central', 'southern'];

const byId = new Map(DISTRICTS.map((d) => [d.id, d]));

export function getDistrict(id: string): District | undefined {
  return byId.get(id);
}

export function isRegion(value: unknown): value is RegionId {
  return typeof value === 'string' && (REGIONS as readonly string[]).includes(value);
}
