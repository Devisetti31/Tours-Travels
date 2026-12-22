import { northIndiaDestinations } from './northIndia';
import { southIndiaDestinations } from './southIndia';
import { Destination } from '../types/travel';

export const allDestinations: Destination[] = [
  ...northIndiaDestinations,
  ...southIndiaDestinations,
];

export const templesList = allDestinations.filter(
  (d) => d.isTemple || d.category === 'Temples' || d.category === 'Spiritual Tourism'
);

export const beachesList = allDestinations.filter(
  (d) => d.isBeachOrLake || d.category === 'Beaches'
);

export const hillStationsList = allDestinations.filter(
  (d) => d.isHillStation || d.category === 'Hill Stations'
);

export const touristPlacesList = allDestinations.filter((d) => !d.isTemple);

export function getDestinationById(id: string): Destination | undefined {
  return allDestinations.find((d) => d.id === id);
}

export const allStates: string[] = Array.from(
  new Set(allDestinations.map((d) => d.state))
).sort();
