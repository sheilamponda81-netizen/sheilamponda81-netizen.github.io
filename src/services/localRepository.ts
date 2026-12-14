import { createSeedEvents, createSeedStations, DEMO_PASSWORD, SEED_USERS } from '../data/seed';
import { getDistrict } from '../data/districts';
import { FUEL_TYPES } from '../types/domain';
import type {
  FuelStock,
  FuelType,
  FuelUpdateInput,
  NewStaffInput,
  Station,
  StationProfileInput,
  StatusEvent,
  User,
} from '../types/domain';
import { RepositoryError, type FuelRepository } from './repository';
import { readJSON, removeKey, writeJSON } from './storage';

const KEYS = {
  version: 'fw.version',
  stations: 'fw.stations',
  events: 'fw.events',
  users: 'fw.users',
  session: 'fw.session',
} as const;

/** Bump to reset everyone's demo data after a breaking change to the seed. */
const DATA_VERSION = 1;
const MAX_EVENTS = 500;
const CHANNEL = 'fuelwatch-sync';

function uid(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2);
  return `${prefix}-${rand}`;
}

function clean(s: string): string {
  return s.trim().replace(/\s+/g, ' ');
}

function validateProfile(input: StationProfileInput): StationProfileInput {
  const name = clean(input.name);
  if (name.length < 2) throw new RepositoryError('invalid', 'Station name is required.');
  if (!getDistrict(input.districtId)) throw new RepositoryError('invalid', 'Choose a valid district.');
  const coord = (v: number | null, min: number, max: number) =>
    v === null || Number.isNaN(v) ? null : Math.min(max, Math.max(min, v));
  return {
    name,
    brand: clean(input.brand),
    districtId: input.districtId,
    area: clean(input.area),
    landmark: clean(input.landmark),
    phone: clean(input.phone),
    openingHours: clean(input.openingHours),
    latitude: coord(input.latitude, -90, 90),
    longitude: coord(input.longitude, -180, 180),
  };
}

function emptyFuel(now: string): FuelStock {
  return { available: false, litres: null, nextDelivery: null, lastRanOut: null, updatedAt: now };
}

/**
 * Browser-storage implementation of FuelRepository for the demo.
 * Not secure: data lives in the visitor's own browser. Real security comes
 * with the Supabase implementation and row-level security policies.
 */
export class LocalRepository implements FuelRepository {
  private listeners = new Set<() => void>();
  private channel: BroadcastChannel | null = null;
  /** Small artificial latency so loading states behave like a real network. */
  private readonly latencyMs: number;

  constructor(options: { latencyMs?: number } = {}) {
    this.latencyMs = options.latencyMs ?? 120;
    this.ensureSeeded();
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.channel = new BroadcastChannel(CHANNEL);
        this.channel.onmessage = () => this.notify(false);
      } catch {
        this.channel = null;
      }
    }
  }

  // ---------- reads ----------

  async listStations(): Promise<Station[]> {
    await this.delay();
    return this.stations().sort((a, b) => a.name.localeCompare(b.name));
  }

  async getStation(id: string): Promise<Station | null> {
    await this.delay();
    return this.stations().find((s) => s.id === id) ?? null;
  }

  async listEvents(stationId: string, limit = 10): Promise<StatusEvent[]> {
    await this.delay();
    return readJSON<StatusEvent[]>(KEYS.events, [])
      .filter((e) => e.stationId === stationId)
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, limit);
  }

  // ---------- station writes ----------

  async updateFuel(stationId: string, fuel: FuelType, input: FuelUpdateInput): Promise<Station> {
    await this.delay();
    const user = this.requireUser();
    this.assertCanEdit(user, stationId);
    if (!FUEL_TYPES.includes(fuel)) throw new RepositoryError('invalid', 'Unknown fuel type.');
    if (input.litres !== null && (!Number.isFinite(input.litres) || input.litres < 0)) {
      throw new RepositoryError('invalid', 'Litres must be zero or more.');
    }

    const now = new Date().toISOString();
    const updated = this.mutateStation(stationId, (station) => {
      const prev = station.fuels[fuel];
      const next: FuelStock = {
        available: input.available,
        litres: input.available ? input.litres : 0,
        nextDelivery: input.nextDelivery,
        // Record the moment fuel runs out, automatically.
        lastRanOut: prev.available && !input.available ? now : prev.lastRanOut,
        updatedAt: now,
      };
      return { ...station, fuels: { ...station.fuels, [fuel]: next } };
    });

    const events = readJSON<StatusEvent[]>(KEYS.events, []);
    events.push({
      id: uid('ev'),
      stationId,
      fuel,
      available: input.available,
      litres: updated.fuels[fuel].litres,
      at: now,
      byUserName: user.name,
    });
    writeJSON(KEYS.events, events.slice(-MAX_EVENTS));
    this.notify();
    return updated;
  }

  async updateProfile(stationId: string, input: StationProfileInput): Promise<Station> {
    await this.delay();
    const user = this.requireUser();
    this.assertCanEdit(user, stationId);
    const profile = validateProfile(input);
    // Only admins may move a station to another district.
    if (user.role !== 'admin') profile.districtId = this.findStation(stationId).districtId;
    const updated = this.mutateStation(stationId, (s) => ({ ...s, ...profile }));
    this.notify();
    return updated;
  }

  async createStation(input: StationProfileInput): Promise<Station> {
    await this.delay();
    this.requireAdmin();
    const profile = validateProfile(input);
    const now = new Date().toISOString();
    const station: Station = {
      id: uid('st'),
      ...profile,
      fuels: { petrol: emptyFuel(now), diesel: emptyFuel(now), paraffin: emptyFuel(now) },
      isSample: false,
      createdAt: now,
    };
    writeJSON(KEYS.stations, [...this.stations(), station]);
    this.notify();
    return station;
  }

  async deleteStation(id: string): Promise<void> {
    await this.delay();
    this.requireAdmin();
    this.findStation(id);
    writeJSON(
      KEYS.stations,
      this.stations().filter((s) => s.id !== id),
    );
    writeJSON(
      KEYS.events,
      readJSON<StatusEvent[]>(KEYS.events, []).filter((e) => e.stationId !== id),
    );
    // Staff of a deleted station lose their assignment.
    writeJSON(
      KEYS.users,
      this.users().map((u) => (u.stationId === id ? { ...u, stationId: null } : u)),
    );
    this.notify();
  }

  // ---------- users ----------

  async listUsers(): Promise<User[]> {
    await this.delay();
    this.requireAdmin();
    return this.users();
  }

  async createStaff(input: NewStaffInput): Promise<User> {
    await this.delay();
    this.requireAdmin();
    const email = input.email.trim().toLowerCase();
    const name = clean(input.name);
    if (name.length < 2) throw new RepositoryError('invalid', 'Name is required.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new RepositoryError('invalid', 'Enter a valid email.');
    if (this.users().some((u) => u.email === email)) {
      throw new RepositoryError('invalid', 'An account with this email already exists.');
    }
    this.findStation(input.stationId);
    const user: User = { id: uid('u'), name, email, role: 'staff', stationId: input.stationId };
    writeJSON(KEYS.users, [...this.users(), user]);
    this.notify();
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await this.delay();
    const admin = this.requireAdmin();
    if (admin.id === id) throw new RepositoryError('invalid', 'You cannot delete your own account.');
    writeJSON(
      KEYS.users,
      this.users().filter((u) => u.id !== id),
    );
    this.notify();
  }

  // ---------- auth ----------

  async signIn(email: string, password: string): Promise<User> {
    await this.delay();
    const user = this.users().find((u) => u.email === email.trim().toLowerCase());
    if (!user || password !== DEMO_PASSWORD) {
      throw new RepositoryError('auth', 'Incorrect email or password.');
    }
    writeJSON(KEYS.session, user.id);
    return user;
  }

  async signOut(): Promise<void> {
    removeKey(KEYS.session);
  }

  async currentUser(): Promise<User | null> {
    return this.sessionUser();
  }

  // ---------- realtime ----------

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Restore the demo to its original sample data. */
  reset(): void {
    writeJSON(KEYS.stations, createSeedStations());
    writeJSON(KEYS.events, createSeedEvents(this.stations()));
    writeJSON(KEYS.users, SEED_USERS);
    this.notify();
  }

  // ---------- internals ----------

  private ensureSeeded(): void {
    if (readJSON<number>(KEYS.version, 0) !== DATA_VERSION) {
      writeJSON(KEYS.version, DATA_VERSION);
      removeKey(KEYS.session);
      this.reset();
    }
  }

  private notify(broadcast = true): void {
    if (broadcast) this.channel?.postMessage('changed');
    this.listeners.forEach((l) => l());
  }

  private delay(): Promise<void> {
    // Storage can be cleared while the app is open; re-seed if so.
    this.ensureSeeded();
    return this.latencyMs > 0 ? new Promise((r) => setTimeout(r, this.latencyMs)) : Promise.resolve();
  }

  private stations(): Station[] {
    return readJSON<Station[]>(KEYS.stations, []);
  }

  private users(): User[] {
    return readJSON<User[]>(KEYS.users, []);
  }

  private findStation(id: string): Station {
    const s = this.stations().find((x) => x.id === id);
    if (!s) throw new RepositoryError('not_found', 'Station not found.');
    return s;
  }

  private mutateStation(id: string, fn: (s: Station) => Station): Station {
    let result: Station | undefined;
    const next = this.stations().map((s) => {
      if (s.id !== id) return s;
      result = fn(s);
      return result;
    });
    if (!result) throw new RepositoryError('not_found', 'Station not found.');
    writeJSON(KEYS.stations, next);
    return result;
  }

  private sessionUser(): User | null {
    const id = readJSON<string | null>(KEYS.session, null);
    return id ? (this.users().find((u) => u.id === id) ?? null) : null;
  }

  private requireUser(): User {
    const u = this.sessionUser();
    if (!u) throw new RepositoryError('auth', 'Please sign in.');
    return u;
  }

  private requireAdmin(): User {
    const u = this.requireUser();
    if (u.role !== 'admin') throw new RepositoryError('forbidden', 'Admins only.');
    return u;
  }

  private assertCanEdit(user: User, stationId: string): void {
    if (user.role === 'admin') return;
    if (user.stationId !== stationId) {
      throw new RepositoryError('forbidden', 'You can only update your own station.');
    }
  }
}
