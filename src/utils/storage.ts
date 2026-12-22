import {
  BookingEnquiry,
  ContactSubmission,
  Destination,
  TourPackage,
  TripConfig,
} from '../types/travel';

const KEYS = {
  ACTIVE_TRIP: 'explore_india_active_trip_v1',
  SAVED_TRIPS: 'explore_india_saved_trips_v1',
  ENQUIRIES: 'explore_india_enquiries_v1',
  CONTACTS: 'explore_india_contacts_v1',
  CUSTOM_DESTINATIONS: 'explore_india_custom_destinations_v1',
  CUSTOM_PACKAGES: 'explore_india_custom_packages_v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function loadActiveTrip(defaultTrip: TripConfig): TripConfig {
  return safeRead<TripConfig>(KEYS.ACTIVE_TRIP, defaultTrip);
}

export function saveActiveTrip(trip: TripConfig): void {
  safeWrite(KEYS.ACTIVE_TRIP, trip);
}

export function loadSavedTrips(): TripConfig[] {
  return safeRead<TripConfig[]>(KEYS.SAVED_TRIPS, []);
}

export function saveSavedTrips(trips: TripConfig[]): void {
  safeWrite(KEYS.SAVED_TRIPS, trips);
}

export function loadEnquiries(): BookingEnquiry[] {
  return safeRead<BookingEnquiry[]>(KEYS.ENQUIRIES, []);
}

export function saveEnquiry(enquiry: BookingEnquiry): BookingEnquiry[] {
  const existing = loadEnquiries();
  const next = [enquiry, ...existing];
  safeWrite(KEYS.ENQUIRIES, next);
  return next;
}

export function loadContactSubmissions(): ContactSubmission[] {
  return safeRead<ContactSubmission[]>(KEYS.CONTACTS, []);
}

export function saveContactSubmission(entry: ContactSubmission): ContactSubmission[] {
  const existing = loadContactSubmissions();
  const next = [entry, ...existing];
  safeWrite(KEYS.CONTACTS, next);
  return next;
}

export function loadCustomDestinations(): Destination[] {
  return safeRead<Destination[]>(KEYS.CUSTOM_DESTINATIONS, []);
}

export function saveCustomDestinations(list: Destination[]): void {
  safeWrite(KEYS.CUSTOM_DESTINATIONS, list);
}

export function loadCustomPackages(): TourPackage[] {
  return safeRead<TourPackage[]>(KEYS.CUSTOM_PACKAGES, []);
}

export function saveCustomPackages(list: TourPackage[]): void {
  safeWrite(KEYS.CUSTOM_PACKAGES, list);
}
