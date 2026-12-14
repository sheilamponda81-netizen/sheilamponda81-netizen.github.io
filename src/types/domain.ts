/**
 * Core domain model. These types mirror the planned Supabase schema
 * (see supabase/schema.sql) so the mock and real data layers are interchangeable.
 */

export const FUEL_TYPES = ['petrol', 'diesel', 'paraffin'] as const;
export type FuelType = (typeof FUEL_TYPES)[number];

export type RegionId = 'northern' | 'central' | 'southern';

export interface District {
  id: string;
  name: string;
  region: RegionId;
}

/** Stock and status for one fuel type at one station. */
export interface FuelStock {
  available: boolean;
  /** Litres currently in stock; null when the station hasn't reported it. */
  litres: number | null;
  /** ISO timestamp of the next expected delivery, if known. */
  nextDelivery: string | null;
  /** ISO timestamp of when this fuel last ran out. Set automatically on available -> unavailable. */
  lastRanOut: string | null;
  /** ISO timestamp of the last update to this fuel's record. */
  updatedAt: string;
}

export type StationFuels = Record<FuelType, FuelStock>;

export interface Station {
  id: string;
  name: string;
  brand: string;
  districtId: string;
  /** Area / township, e.g. "Area 47". */
  area: string;
  landmark: string;
  phone: string;
  openingHours: string;
  latitude: number | null;
  longitude: number | null;
  fuels: StationFuels;
  /** True for demo data, shown with a "Sample" label. */
  isSample: boolean;
  createdAt: string;
}

export type Role = 'admin' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** The station a staff member manages. Always null for admins. */
  stationId: string | null;
}

/** One entry in a station's update history. */
export interface StatusEvent {
  id: string;
  stationId: string;
  fuel: FuelType;
  available: boolean;
  litres: number | null;
  at: string;
  byUserName: string;
}

/** Editable station profile fields (excludes fuel status). */
export type StationProfileInput = Pick<
  Station,
  'name' | 'brand' | 'districtId' | 'area' | 'landmark' | 'phone' | 'openingHours' | 'latitude' | 'longitude'
>;

export interface FuelUpdateInput {
  available: boolean;
  litres: number | null;
  nextDelivery: string | null;
}

export interface NewStaffInput {
  name: string;
  email: string;
  stationId: string;
}
