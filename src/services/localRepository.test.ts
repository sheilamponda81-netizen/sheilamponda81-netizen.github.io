import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_PASSWORD } from '../data/seed';
import { LocalRepository } from './localRepository';

let repo: LocalRepository;

beforeEach(() => {
  localStorage.clear();
  repo = new LocalRepository({ latencyMs: 0 });
});

describe('LocalRepository', () => {
  it('seeds sample stations', async () => {
    const stations = await repo.listStations();
    expect(stations.length).toBeGreaterThan(5);
    expect(stations.every((s) => s.isSample)).toBe(true);
  });

  it('rejects a wrong password', async () => {
    await expect(repo.signIn('admin@fuelwatch.mw', 'nope')).rejects.toThrow(/Incorrect/);
  });

  it('lets staff update their own station and records when fuel ran out', async () => {
    await repo.signIn('area47@fuelwatch.mw', DEMO_PASSWORD);
    let notified = 0;
    repo.subscribe(() => notified++);

    const updated = await repo.updateFuel('llw-area47', 'petrol', { available: false, litres: 500, nextDelivery: null });
    expect(updated.fuels.petrol.available).toBe(false);
    expect(updated.fuels.petrol.litres).toBe(0);
    expect(updated.fuels.petrol.lastRanOut).toBe(updated.fuels.petrol.updatedAt);
    expect(notified).toBe(1);

    const events = await repo.listEvents('llw-area47');
    expect(events[0]).toMatchObject({ fuel: 'petrol', available: false, byUserName: 'Chikondi Banda' });
  });

  it('forbids staff from updating another station', async () => {
    await repo.signIn('area47@fuelwatch.mw', DEMO_PASSWORD);
    await expect(
      repo.updateFuel('bt-limbe', 'diesel', { available: true, litres: 10, nextDelivery: null }),
    ).rejects.toThrow(/own station/);
  });

  it('forbids staff from moving their station to another district', async () => {
    await repo.signIn('area47@fuelwatch.mw', DEMO_PASSWORD);
    const st = (await repo.getStation('llw-area47'))!;
    const updated = await repo.updateProfile(st.id, { ...st, districtId: 'zomba', phone: '+265 888 111 222' });
    expect(updated.districtId).toBe('lilongwe');
    expect(updated.phone).toBe('+265 888 111 222');
  });

  it('requires sign-in to update', async () => {
    await expect(
      repo.updateFuel('llw-area47', 'petrol', { available: true, litres: 1, nextDelivery: null }),
    ).rejects.toThrow(/sign in/);
  });

  it('lets only admins create stations and staff accounts', async () => {
    await repo.signIn('area47@fuelwatch.mw', DEMO_PASSWORD);
    await expect(repo.listUsers()).rejects.toThrow(/Admins only/);
    await repo.signOut();

    await repo.signIn('admin@fuelwatch.mw', DEMO_PASSWORD);
    const st = await repo.createStation({
      name: 'New Station', brand: '', districtId: 'nsanje', area: 'Boma', landmark: '', phone: '',
      openingHours: '', latitude: null, longitude: null,
    });
    expect(st.isSample).toBe(false);
    expect(st.fuels.diesel.available).toBe(false);

    const staff = await repo.createStaff({ name: 'Mercy', email: 'MERCY@example.com ', stationId: st.id });
    expect(staff.email).toBe('mercy@example.com');
    await expect(repo.createStaff({ name: 'Dup', email: 'mercy@example.com', stationId: st.id })).rejects.toThrow(/exists/);

    await repo.signOut();
    const signedIn = await repo.signIn('mercy@example.com', DEMO_PASSWORD);
    expect(signedIn.stationId).toBe(st.id);
  });

  it('validates input', async () => {
    await repo.signIn('admin@fuelwatch.mw', DEMO_PASSWORD);
    await expect(
      repo.createStation({ name: ' ', brand: '', districtId: 'lilongwe', area: '', landmark: '', phone: '', openingHours: '', latitude: null, longitude: null }),
    ).rejects.toThrow(/name/);
    await expect(
      repo.updateFuel('llw-area47', 'diesel', { available: true, litres: -5, nextDelivery: null }),
    ).rejects.toThrow(/Litres/);
  });
});
