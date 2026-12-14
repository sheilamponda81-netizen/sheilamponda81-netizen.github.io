import type { FuelStock, Station, StationFuels, StatusEvent, User } from '../types/domain';

/**
 * SAMPLE DATA ONLY. Station names are fictional placeholders for the demo,
 * not real stations, and are labelled "Sample" in the UI.
 */

const HOUR = 3_600_000;

function iso(offsetHours: number, now: number): string {
  return new Date(now + offsetHours * HOUR).toISOString();
}

type FuelSpec = [available: boolean, litres: number | null, updatedHoursAgo: number, deliveryInHours?: number];

function fuel([available, litres, updatedHoursAgo, deliveryInHours]: FuelSpec, now: number): FuelStock {
  return {
    available,
    litres: available ? litres : 0,
    nextDelivery: deliveryInHours === undefined ? null : iso(deliveryInHours, now),
    lastRanOut: available ? iso(-72 - updatedHoursAgo, now) : iso(-updatedHoursAgo - 1, now),
    updatedAt: iso(-updatedHoursAgo, now),
  };
}

interface StationSpec {
  id: string;
  name: string;
  districtId: string;
  area: string;
  landmark: string;
  lat: number;
  lng: number;
  petrol: FuelSpec;
  diesel: FuelSpec;
  paraffin: FuelSpec;
}

const SPECS: StationSpec[] = [
  { id: 'llw-area47', name: 'Area 47 Filling Station', districtId: 'lilongwe', area: 'Area 47', landmark: 'Near the main roundabout', lat: -13.94, lng: 33.79,
    petrol: [true, 12_400, 1], diesel: [true, 8_900, 1], paraffin: [false, 0, 1, 30] },
  { id: 'llw-kanengo', name: 'Kanengo Road Service Station', districtId: 'lilongwe', area: 'Kanengo', landmark: 'Opposite the industrial area gate', lat: -13.91, lng: 33.8,
    petrol: [false, 0, 3, 18], diesel: [true, 5_200, 3], paraffin: [false, 0, 3] },
  { id: 'llw-oldtown', name: 'Old Town Fuel Point', districtId: 'lilongwe', area: 'Old Town', landmark: 'Behind the market', lat: -13.99, lng: 33.77,
    petrol: [true, 3_100, 20], diesel: [false, 0, 20, 48], paraffin: [true, 900, 20] },
  { id: 'bt-ginnery', name: 'Ginnery Corner Fuels', districtId: 'blantyre', area: 'Ginnery Corner', landmark: 'Along Masauko Chipembere Highway', lat: -15.8, lng: 35.02,
    petrol: [true, 15_000, 0.5], diesel: [true, 11_200, 0.5], paraffin: [true, 2_400, 0.5] },
  { id: 'bt-limbe', name: 'Limbe Central Station', districtId: 'blantyre', area: 'Limbe', landmark: 'Near Limbe bus depot', lat: -15.81, lng: 35.06,
    petrol: [false, 0, 2, 6], diesel: [false, 0, 2, 6], paraffin: [false, 0, 2] },
  { id: 'mz-katoto', name: 'Katoto Service Station', districtId: 'mzimba', area: 'Katoto, Mzuzu', landmark: 'On the M1 into Mzuzu', lat: -11.45, lng: 34.02,
    petrol: [true, 6_700, 4], diesel: [true, 4_100, 4], paraffin: [false, 0, 4, 72] },
  { id: 'za-town', name: 'Zomba Town Fuels', districtId: 'zomba', area: 'Zomba Central', landmark: 'Next to the post office', lat: -15.38, lng: 35.32,
    petrol: [false, 0, 30, 24], diesel: [true, 2_000, 30], paraffin: [true, 600, 30] },
  { id: 'mg-lakeshore', name: 'Lakeshore Filling Station', districtId: 'mangochi', area: 'Mangochi Boma', landmark: 'Near the Shire river bridge', lat: -14.48, lng: 35.26,
    petrol: [true, 4_500, 6], diesel: [false, 0, 6, 12], paraffin: [true, 1_100, 6] },
  { id: 'ks-boma', name: 'Kasungu Boma Station', districtId: 'kasungu', area: 'Kasungu Boma', landmark: 'On the M1 junction', lat: -13.03, lng: 33.48,
    petrol: [true, 7_800, 2], diesel: [true, 6_000, 2], paraffin: [true, 1_500, 2] },
  { id: 'kr-lakeview', name: 'Karonga Lakeview Fuels', districtId: 'karonga', area: 'Karonga Boma', landmark: 'Near the bus stage', lat: -9.93, lng: 33.93,
    petrol: [false, 0, 8, 36], diesel: [false, 0, 8, 36], paraffin: [true, 400, 8] },
  { id: 'sl-senga', name: 'Senga Bay Road Station', districtId: 'salima', area: 'Salima Boma', landmark: 'Turn-off to Senga Bay', lat: -13.78, lng: 34.45,
    petrol: [true, 2_900, 1.5], diesel: [true, 3_300, 1.5], paraffin: [false, 0, 1.5] },
  { id: 'dz-mountain', name: 'Dedza Mountain Fuels', districtId: 'dedza', area: 'Dedza Boma', landmark: 'Along the M1', lat: -14.37, lng: 34.33,
    petrol: [true, 5_100, 14], diesel: [false, 0, 14, 20], paraffin: [false, 0, 14] },
];

export function createSeedStations(now = Date.now()): Station[] {
  return SPECS.map((s) => {
    const fuels: StationFuels = {
      petrol: fuel(s.petrol, now),
      diesel: fuel(s.diesel, now),
      paraffin: fuel(s.paraffin, now),
    };
    return {
      id: s.id,
      name: s.name,
      brand: 'Independent',
      districtId: s.districtId,
      area: s.area,
      landmark: s.landmark,
      phone: '+265 999 000 000',
      openingHours: '06:00 – 21:00',
      latitude: s.lat,
      longitude: s.lng,
      fuels,
      isSample: true,
      createdAt: iso(-24 * 30, now),
    };
  });
}

export function createSeedEvents(stations: Station[]): StatusEvent[] {
  return stations.flatMap((st) =>
    (Object.keys(st.fuels) as (keyof StationFuels)[]).map((f) => ({
      id: `${st.id}-${f}-seed`,
      stationId: st.id,
      fuel: f,
      available: st.fuels[f].available,
      litres: st.fuels[f].litres,
      at: st.fuels[f].updatedAt,
      byUserName: 'Station staff',
    })),
  );
}

/** Demo accounts. In demo mode all accounts sign in with DEMO_PASSWORD. */
export const DEMO_PASSWORD = 'demo1234';

export const SEED_USERS: User[] = [
  { id: 'u-admin', name: 'System Admin', email: 'admin@fuelwatch.mw', role: 'admin', stationId: null },
  { id: 'u-area47', name: 'Chikondi Banda', email: 'area47@fuelwatch.mw', role: 'staff', stationId: 'llw-area47' },
  { id: 'u-limbe', name: 'Thoko Phiri', email: 'limbe@fuelwatch.mw', role: 'staff', stationId: 'bt-limbe' },
];
