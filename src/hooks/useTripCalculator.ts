import { useMemo } from 'react';
import { useTrip } from '../context/TripContext';
import { Destination } from '../types/travel';
import { buildValidatedTripSummary } from '../utils/tripSummary';
import { recommendVehicleForPassengers, vehicleOptions } from '../data/vehicles';
import { hotelOptions } from '../data/hotels';

export function useTripCalculator() {
  const { tripConfig, destinationsCatalog } = useTrip();

  const selectedDestinations = useMemo(() => {
    return tripConfig.selectedDestinationIds
      .map((id) => destinationsCatalog.find((d) => d.id === id))
      .filter((d): d is Destination => Boolean(d));
  }, [tripConfig.selectedDestinationIds, destinationsCatalog]);

  const summary = useMemo(
    () => buildValidatedTripSummary(tripConfig, selectedDestinations),
    [tripConfig, selectedDestinations]
  );

  const selectedVehicle = useMemo(
    () => vehicleOptions.find((v) => v.vehicleId === tripConfig.vehicleId) || vehicleOptions[1],
    [tripConfig.vehicleId]
  );

  const recommendedVehicle = useMemo(
    () => recommendVehicleForPassengers(summary.breakdown.totalPassengers),
    [summary.breakdown.totalPassengers]
  );

  const selectedHotel = useMemo(
    () => hotelOptions.find((h) => h.id === tripConfig.hotelId) || hotelOptions[1],
    [tripConfig.hotelId]
  );

  const isVehicleCapacityExceeded =
    summary.breakdown.totalPassengers > selectedVehicle.passengerCapacity;

  return {
    selectedDestinations,
    dateValidation: summary.dateValidation,
    breakdown: summary.breakdown,
    itinerary: summary.itinerary,
    validatedTitle: summary.validatedTitle,
    titleWarning: summary.titleWarning,
    feasibilityWarning: summary.feasibilityWarning,
    recommendedDaysNeeded: summary.recommendedDaysNeeded,
    isFeasible: summary.isFeasible,
    startDateDisplay: summary.startDateDisplay,
    endDateDisplay: summary.endDateDisplay,
    accommodationNights: summary.accommodationNights,
    selectedVehicle,
    recommendedVehicle,
    selectedHotel,
    isVehicleCapacityExceeded,
  };
}
