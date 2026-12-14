import { repository } from '../services';
import { useRepositoryQuery } from './useRepositoryQuery';

export function useStations() {
  return useRepositoryQuery(() => repository.listStations(), []);
}

export function useStation(id: string) {
  return useRepositoryQuery(() => repository.getStation(id), [id]);
}

export function useStationEvents(id: string, limit = 10) {
  return useRepositoryQuery(() => repository.listEvents(id, limit), [id, limit]);
}

export function useUsers() {
  return useRepositoryQuery(() => repository.listUsers(), []);
}
