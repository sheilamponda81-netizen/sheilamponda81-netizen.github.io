import { LocalRepository } from './localRepository';
import type { FuelRepository } from './repository';

/**
 * The app-wide repository instance.
 * To go live, implement SupabaseRepository and return it here when
 * VITE_SUPABASE_URL is set. Nothing else in the app needs to change.
 */
const local = new LocalRepository();
export const repository: FuelRepository = local;

/** Demo-only: restore sample data. */
export function resetDemoData(): void {
  local.reset();
}

export { RepositoryError } from './repository';
export type { FuelRepository } from './repository';
