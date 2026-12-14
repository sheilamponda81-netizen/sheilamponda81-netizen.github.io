import { FUEL_TYPES, type StationFuels } from '../types/domain';
import { FuelBadge } from './FuelBadge';

export function FuelBadgeList({ fuels, size }: { fuels: StationFuels; size?: 'sm' | 'md' }) {
  return (
    <ul className="fuel-badge-list">
      {FUEL_TYPES.map((f) => (
        <li key={f}>
          <FuelBadge fuel={f} available={fuels[f].available} size={size} />
        </li>
      ))}
    </ul>
  );
}
