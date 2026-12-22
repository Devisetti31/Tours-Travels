import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  BookingEnquiry,
  ContactSubmission,
  Destination,
  TourPackage,
  TripConfig,
} from '../types/travel';
import { allDestinations } from '../data/destinations';
import { tourPackages } from '../data/packages';
import { recommendVehicleForPassengers, vehicleOptions } from '../data/vehicles';
import { resolvePickupPoint } from '../utils/distanceCalculator';
import {
  generateSuggestedTripTitle,
  isGoldenTriangleItinerary,
} from '../utils/destinationMeta';
import {
  loadActiveTrip,
  loadContactSubmissions,
  loadCustomDestinations,
  loadCustomPackages,
  loadEnquiries,
  loadSavedTrips,
  saveActiveTrip,
  saveContactSubmission,
  saveCustomDestinations,
  saveCustomPackages,
  saveEnquiry,
  saveSavedTrips,
} from '../utils/storage';

function addDaysIso(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultTripConfig(): TripConfig {
  const now = new Date().toISOString();
  return {
    id: `trip-${Date.now()}`,
    title: 'Golden Triangle Discovery',
    regionFilter: 'North India',
    pickupCityId: 'delhi',
    customPickupName: '',
    customPickupLat: 0,
    customPickupLng: 0,
    useCustomPickup: false,
    selectedDestinationIds: ['taj-mahal-agra', 'amer-fort-jaipur'],
    startDate: addDaysIso(14),
    endDate: addDaysIso(17),
    roundTrip: true,
    travelers: {
      adults: 2,
      children: 0,
      seniorCitizens: 0,
      infants: 0,
    },
    vehicleId: 'sedan',
    hotelId: 'standard-hotel',
    mealPlan: 'Breakfast + Lunch',
    dietaryPreference: 'Vegetarian',
    customFoodNote: '',
    selectedAddonIds: ['entry-tickets', 'local-sightseeing'],
    contingencyPercent: 5,
    taxPercent: 5,
    roadMultiplier: 1.28,
    maxDailyDrivingHours: 8,
    createdAt: now,
    updatedAt: now,
  };
}

interface TripContextValue {
  tripConfig: TripConfig;
  updateTripConfig: (patch: Partial<TripConfig>) => void;
  resetTripConfig: () => void;
  addDestination: (destId: string) => void;
  removeDestination: (destId: string) => void;
  moveDestination: (fromIndex: number, toIndex: number) => void;
  loadPackageIntoPlanner: (pkg: TourPackage) => void;
  loadDestinationIntoPlanner: (dest: Destination) => void;
  savedTrips: TripConfig[];
  saveCurrentTrip: (customTitle?: string) => TripConfig;
  deleteSavedTrip: (tripId: string) => void;
  duplicateSavedTrip: (tripId: string) => void;
  loadSavedTripIntoPlanner: (tripId: string) => void;
  enquiries: BookingEnquiry[];
  addBookingEnquiry: (enquiry: BookingEnquiry) => void;
  contacts: ContactSubmission[];
  addContactSubmission: (entry: ContactSubmission) => void;
  destinationsCatalog: Destination[];
  addCustomDestination: (dest: Destination) => void;
  removeCustomDestination: (id: string) => void;
  packagesCatalog: TourPackage[];
  addCustomPackage: (pkg: TourPackage) => void;
  removeCustomPackage: (id: string) => void;
}

const TripContext = createContext<TripContextValue | undefined>(undefined);

export const TripProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tripConfig, setTripConfig] = useState<TripConfig>(() =>
    loadActiveTrip(createDefaultTripConfig())
  );
  const [savedTrips, setSavedTrips] = useState<TripConfig[]>(() => loadSavedTrips());
  const [enquiries, setEnquiries] = useState<BookingEnquiry[]>(() => loadEnquiries());
  const [contacts, setContacts] = useState<ContactSubmission[]>(() =>
    loadContactSubmissions()
  );
  const [customDestinations, setCustomDestinations] = useState<Destination[]>(() =>
    loadCustomDestinations()
  );
  const [customPackages, setCustomPackages] = useState<TourPackage[]>(() =>
    loadCustomPackages()
  );

  useEffect(() => {
    saveActiveTrip(tripConfig);
  }, [tripConfig]);

  useEffect(() => {
    saveSavedTrips(savedTrips);
  }, [savedTrips]);

  const destinationsCatalog = useMemo(
    () => [...customDestinations, ...allDestinations],
    [customDestinations]
  );

  const packagesCatalog = useMemo(
    () => [...customPackages, ...tourPackages],
    [customPackages]
  );

  const syncAutoTitle = useCallback(
    (
      prev: TripConfig,
      nextDestIds: string[],
      nextPickupCityId: string,
      nextUseCustomPickup: boolean,
      nextCustomPickupName: string
    ): string => {
      const nextDests = nextDestIds
        .map((id) => destinationsCatalog.find((d) => d.id === id))
        .filter((d): d is Destination => Boolean(d));
      const nextPickup = resolvePickupPoint({
        ...prev,
        pickupCityId: nextPickupCityId,
        useCustomPickup: nextUseCustomPickup,
        customPickupName: nextCustomPickupName,
      });

      const prevDests = prev.selectedDestinationIds
        .map((id) => destinationsCatalog.find((d) => d.id === id))
        .filter((d): d is Destination => Boolean(d));
      const prevPickup = resolvePickupPoint(prev);
      const prevSuggested = generateSuggestedTripTitle(prevPickup.name, prevDests);
      const isDefaultOrAutoTitle =
        !prev.title.trim() ||
        prev.title.trim() === 'Golden Triangle Discovery' ||
        prev.title.trim() === prevSuggested;

      if (
        isDefaultOrAutoTitle ||
        (/golden\s+triangle/i.test(prev.title) &&
          nextDests.length > 0 &&
          !isGoldenTriangleItinerary(nextPickup.name, nextDests))
      ) {
        return generateSuggestedTripTitle(nextPickup.name, nextDests);
      }
      return prev.title;
    },
    [destinationsCatalog]
  );

  const updateTripConfig = useCallback(
    (patch: Partial<TripConfig>) => {
      setTripConfig((prev) => {
        const merged: TripConfig = {
          ...prev,
          ...patch,
          travelers: patch.travelers ? { ...patch.travelers } : prev.travelers,
          updatedAt: new Date().toISOString(),
        };

        if (
          patch.title === undefined &&
          (patch.pickupCityId !== undefined ||
            patch.useCustomPickup !== undefined ||
            patch.customPickupName !== undefined ||
            patch.selectedDestinationIds !== undefined)
        ) {
          merged.title = syncAutoTitle(
            prev,
            merged.selectedDestinationIds,
            merged.pickupCityId,
            merged.useCustomPickup,
            merged.customPickupName
          );
        }

        // Validate vehicle capacity when travelers change
        if (patch.travelers) {
          const totalPassengers =
            merged.travelers.adults +
            merged.travelers.children +
            merged.travelers.seniorCitizens +
            merged.travelers.infants;
          const currentVehicle = vehicleOptions.find((v) => v.vehicleId === merged.vehicleId);
          if (currentVehicle && totalPassengers > currentVehicle.passengerCapacity) {
            merged.vehicleId = recommendVehicleForPassengers(totalPassengers).vehicleId;
          }
        }

        return merged;
      });
    },
    [syncAutoTitle]
  );

  const resetTripConfig = useCallback(() => {
    setTripConfig(createDefaultTripConfig());
  }, []);

  const addDestination = useCallback(
    (destId: string) => {
      setTripConfig((prev) => {
        if (prev.selectedDestinationIds.includes(destId)) return prev;
        const nextIds = [...prev.selectedDestinationIds, destId];
        return {
          ...prev,
          selectedDestinationIds: nextIds,
          title: syncAutoTitle(
            prev,
            nextIds,
            prev.pickupCityId,
            prev.useCustomPickup,
            prev.customPickupName
          ),
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [syncAutoTitle]
  );

  const removeDestination = useCallback(
    (destId: string) => {
      setTripConfig((prev) => {
        const nextIds = prev.selectedDestinationIds.filter((id) => id !== destId);
        return {
          ...prev,
          selectedDestinationIds: nextIds,
          title: syncAutoTitle(
            prev,
            nextIds,
            prev.pickupCityId,
            prev.useCustomPickup,
            prev.customPickupName
          ),
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [syncAutoTitle]
  );

  const moveDestination = useCallback((fromIndex: number, toIndex: number) => {
    setTripConfig((prev) => {
      const list = [...prev.selectedDestinationIds];
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= list.length ||
        toIndex >= list.length ||
        fromIndex === toIndex
      ) {
        return prev;
      }
      const [item] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, item);
      return {
        ...prev,
        selectedDestinationIds: list,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const loadPackageIntoPlanner = useCallback((pkg: TourPackage) => {
    const now = new Date().toISOString();
    const start = addDaysIso(14);
    const end = addDaysIso(14 + Math.max(0, pkg.nights));
    const recommendedVehicle =
      vehicleOptions.find((v) => v.vehicleId === pkg.vehicleId)?.vehicleId ||
      recommendVehicleForPassengers(pkg.baseAdults).vehicleId;

    setTripConfig({
      id: `trip-${Date.now()}`,
      title: pkg.name,
      regionFilter:
        pkg.region === 'Pan-India' ? 'Both North and South India' : pkg.region,
      pickupCityId: pkg.pickupCityId,
      customPickupName: '',
      customPickupLat: 0,
      customPickupLng: 0,
      useCustomPickup: false,
      selectedDestinationIds: [...pkg.destinationIds],
      startDate: start,
      endDate: end,
      roundTrip: true,
      travelers: {
        adults: pkg.baseAdults,
        children: 0,
        seniorCitizens: 0,
        infants: 0,
      },
      vehicleId: recommendedVehicle,
      hotelId: pkg.hotelId,
      mealPlan: pkg.mealPlan,
      dietaryPreference: pkg.dietaryPreference,
      customFoodNote: '',
      selectedAddonIds: ['entry-tickets', 'local-sightseeing'],
      contingencyPercent: 5,
      taxPercent: 5,
      roadMultiplier: 1.28,
      maxDailyDrivingHours: 8,
      createdAt: now,
      updatedAt: now,
    });
  }, []);

  const loadDestinationIntoPlanner = useCallback((dest: Destination) => {
    const now = new Date().toISOString();
    const defaultPickup = dest.region === 'North India' ? 'delhi' : 'bengaluru';
    const nights = Math.max(1, dest.recommendedDays);
    setTripConfig((prev) => ({
      ...prev,
      id: `trip-${Date.now()}`,
      title: `${dest.name} Discovery`,
      regionFilter: dest.region,
      pickupCityId: defaultPickup,
      useCustomPickup: false,
      selectedDestinationIds: [dest.id],
      startDate: addDaysIso(14),
      endDate: addDaysIso(14 + nights),
      updatedAt: now,
    }));
  }, []);

  const saveCurrentTrip = useCallback(
    (customTitle?: string): TripConfig => {
      const now = new Date().toISOString();
      const snapshot: TripConfig = {
        ...tripConfig,
        id: `saved-${Date.now()}`,
        title: (customTitle || tripConfig.title || 'Untitled India Trip').trim(),
        updatedAt: now,
      };
      setSavedTrips((prev) => [snapshot, ...prev]);
      return snapshot;
    },
    [tripConfig]
  );

  const deleteSavedTrip = useCallback((tripId: string) => {
    setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));
  }, []);

  const duplicateSavedTrip = useCallback((tripId: string) => {
    setSavedTrips((prev) => {
      const target = prev.find((t) => t.id === tripId);
      if (!target) return prev;
      const now = new Date().toISOString();
      const copy: TripConfig = {
        ...target,
        id: `saved-${Date.now()}`,
        title: `${target.title} (Copy)`,
        createdAt: now,
        updatedAt: now,
      };
      return [copy, ...prev];
    });
  }, []);

  const loadSavedTripIntoPlanner = useCallback(
    (tripId: string) => {
      const found = savedTrips.find((t) => t.id === tripId);
      if (found) {
        setTripConfig({ ...found, updatedAt: new Date().toISOString() });
      }
    },
    [savedTrips]
  );

  const addBookingEnquiry = useCallback((enquiry: BookingEnquiry) => {
    const next = saveEnquiry(enquiry);
    setEnquiries(next);
  }, []);

  const addContactSubmission = useCallback((entry: ContactSubmission) => {
    const next = saveContactSubmission(entry);
    setContacts(next);
  }, []);

  const addCustomDestination = useCallback((dest: Destination) => {
    setCustomDestinations((prev) => {
      const next = [dest, ...prev];
      saveCustomDestinations(next);
      return next;
    });
  }, []);

  const removeCustomDestination = useCallback((id: string) => {
    setCustomDestinations((prev) => {
      const next = prev.filter((d) => d.id !== id);
      saveCustomDestinations(next);
      return next;
    });
  }, []);

  const addCustomPackage = useCallback((pkg: TourPackage) => {
    setCustomPackages((prev) => {
      const next = [pkg, ...prev];
      saveCustomPackages(next);
      return next;
    });
  }, []);

  const removeCustomPackage = useCallback((id: string) => {
    setCustomPackages((prev) => {
      const next = prev.filter((p) => p.id !== id);
      saveCustomPackages(next);
      return next;
    });
  }, []);

  return (
    <TripContext.Provider
      value={{
        tripConfig,
        updateTripConfig,
        resetTripConfig,
        addDestination,
        removeDestination,
        moveDestination,
        loadPackageIntoPlanner,
        loadDestinationIntoPlanner,
        savedTrips,
        saveCurrentTrip,
        deleteSavedTrip,
        duplicateSavedTrip,
        loadSavedTripIntoPlanner,
        enquiries,
        addBookingEnquiry,
        contacts,
        addContactSubmission,
        destinationsCatalog,
        addCustomDestination,
        removeCustomDestination,
        packagesCatalog,
        addCustomPackage,
        removeCustomPackage,
      }}
    >
      {children}
    </TripContext.Provider>
  );
};

export function useTrip(): TripContextValue {
  const ctx = useContext(TripContext);
  if (!ctx) {
    throw new Error('useTrip must be used within TripProvider');
  }
  return ctx;
}
