import type {
  FuelType,
  FuelUpdateInput,
  NewStaffInput,
  Station,
  StationProfileInput,
  StatusEvent,
  User,
} from '../types/domain';

/**
 * The single seam between the UI and the backend.
 *
 * `LocalRepository` implements this with browser storage for the demo.
 * A `SupabaseRepository` will implement the same interface later; no page
 * or component needs to change when it is swapped in (see src/services/index.ts).
 *
 * Authorisation rules (enforced here in the demo, and by Postgres row-level
 * security in production):
 *  - anyone may read stations and history
 *  - staff may update only their own station
 *  - only admins may create/delete stations and create staff accounts
 */
export interface FuelRepository {
  listStations(): Promise<Station[]>;
  getStation(id: string): Promise<Station | null>;
  listEvents(stationId: string, limit?: number): Promise<StatusEvent[]>;

  updateFuel(stationId: string, fuel: FuelType, input: FuelUpdateInput): Promise<Station>;
  updateProfile(stationId: string, input: StationProfileInput): Promise<Station>;

  createStation(input: StationProfileInput): Promise<Station>;
  deleteStation(id: string): Promise<void>;

  listUsers(): Promise<User[]>;
  createStaff(input: NewStaffInput): Promise<User>;
  deleteUser(id: string): Promise<void>;

  signIn(email: string, password: string): Promise<User>;
  signOut(): Promise<void>;
  currentUser(): Promise<User | null>;

  /** Called whenever stations change (this tab or others). Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
}

export class RepositoryError extends Error {
  readonly code: 'not_found' | 'forbidden' | 'invalid' | 'auth';
  constructor(code: RepositoryError['code'], message: string) {
    super(message);
    this.name = 'RepositoryError';
    this.code = code;
  }
}
