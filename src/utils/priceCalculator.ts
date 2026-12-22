import {
  Destination,
  PriceBreakdownResult,
  TripConfig,
} from '../types/travel';
import { vehicleOptions } from '../data/vehicles';
import { hotelOptions } from '../data/hotels';
import { foodPricingOptions } from '../data/foodPricing';
import { sightseeingAddons } from '../data/sightseeingExpenses';
import { calculateTripLegs } from './distanceCalculator';

function parseIsoDateUtcMs(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }
  return utc;
}

export function computeDaysAndNights(startDateStr: string, endDateStr: string): {
  days: number;
  nights: number;
  isValidDateRange: boolean;
  errorMessage?: string;
} {
  if (!startDateStr || !endDateStr) {
    return {
      days: 0,
      nights: 0,
      isValidDateRange: false,
      errorMessage: 'Please select both journey start and end dates.',
    };
  }

  const startMs = parseIsoDateUtcMs(startDateStr);
  const endMs = parseIsoDateUtcMs(endDateStr);

  if (startMs === null || endMs === null) {
    return {
      days: 0,
      nights: 0,
      isValidDateRange: false,
      errorMessage: 'Please enter valid travel dates.',
    };
  }

  const diffMs = endMs - startMs;
  if (diffMs < 0) {
    return {
      days: 0,
      nights: 0,
      isValidDateRange: false,
      errorMessage: 'End date cannot be earlier than start date.',
    };
  }

  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const days = nights + 1;
  return { days, nights, isValidDateRange: true };
}

export function calculateTripPriceBreakdown(
  config: TripConfig,
  selectedDestinations: Destination[]
): PriceBreakdownResult {
  const { legs, totalDistanceKm } = calculateTripLegs(config, selectedDestinations);
  const { days, nights, isValidDateRange } = computeDaysAndNights(
    config.startDate,
    config.endDate
  );

  const verifiedDistanceKm = legs
    .filter((l) => l.isRouteAvailable !== false && l.isDatasetMatch)
    .reduce((sum, l) => sum + l.distanceKm, 0);
  const estimatedDistanceKm = legs
    .filter((l) => l.isRouteAvailable !== false && !l.isDatasetMatch)
    .reduce((sum, l) => sum + l.distanceKm, 0);
  const hasEstimatedDistance = estimatedDistanceKm > 0;

  const adults = Math.max(0, config.travelers.adults);
  const children = Math.max(0, config.travelers.children);
  const seniors = Math.max(0, config.travelers.seniorCitizens);
  const infants = Math.max(0, config.travelers.infants);

  const totalPassengers = Math.max(1, adults + children + seniors + infants);
  // Infants (0-2 yrs) do not incur separate meal/ticket charges
  const payingTravelers = Math.max(1, adults + seniors + children);

  const vehicle =
    vehicleOptions.find((v) => v.vehicleId === config.vehicleId) || vehicleOptions[1];
  const hotel =
    hotelOptions.find((h) => h.id === config.hotelId) || hotelOptions[1];
  const foodPlan =
    foodPricingOptions.find((f) => f.mealPlan === config.mealPlan) || foodPricingOptions[0];

  // Room occupancy: children share or count as 0.5 bed space
  const bedUnits = Math.max(1, adults + seniors + children * 0.5);
  const roomsRequired =
    !isValidDateRange || nights === 0
      ? 0
      : Math.max(1, Math.ceil(bedUnits / hotel.maximumOccupancy));

  // Transportation base distance cost
  const transportationBaseCost = Math.round(totalDistanceKm * vehicle.pricePerKm);

  // Operational transport charges (classified into Other Expenses so nothing is double-counted)
  const driverAllowanceTotal =
    !isValidDateRange || selectedDestinations.length === 0
      ? 0
      : days * vehicle.driverAllowancePerDay;
  const tollEstimateTotal = Math.round(
    (totalDistanceKm / 100) * vehicle.estimatedTollPer100Km
  );
  const parkingEstimateTotal =
    !isValidDateRange || selectedDestinations.length === 0
      ? 0
      : days * vehicle.estimatedParkingPerDay;

  // Accommodation cost
  const accommodationCost = roomsRequired * nights * hotel.pricePerRoomPerNight;

  // Food cost per paying traveler per day
  let mealRate = foodPlan.vegPricePerPersonPerDay;
  if (config.dietaryPreference === 'Non-Vegetarian') {
    mealRate = foodPlan.nonVegPricePerPersonPerDay;
  } else if (config.dietaryPreference === 'Custom') {
    mealRate = foodPlan.customPricePerPersonPerDay;
  }
  const foodCost = payingTravelers * days * mealRate;

  // Sightseeing & Additional Addons (split cleanly without double counting)
  let sightseeingCost = 0;
  let extraOtherAddons = 0;

  for (const addonId of config.selectedAddonIds) {
    const addon = sightseeingAddons.find((a) => a.id === addonId);
    if (!addon) continue;

    let amount = 0;
    if (addon.pricingType === 'per_person') {
      amount = addon.samplePrice * payingTravelers;
    } else if (addon.pricingType === 'per_day') {
      amount = addon.samplePrice * days;
    } else {
      amount = addon.samplePrice;
    }

    if (
      addon.category === 'Guide' ||
      addon.category === 'Insurance' ||
      addon.category === 'Miscellaneous'
    ) {
      extraOtherAddons += amount;
    } else {
      sightseeingCost += amount;
    }
  }

  const otherExpensesCost =
    driverAllowanceTotal + tollEstimateTotal + parkingEstimateTotal + extraOtherAddons;

  const subtotal =
    transportationBaseCost +
    accommodationCost +
    foodCost +
    sightseeingCost +
    otherExpensesCost;

  const contingencyAmount = Math.round(
    subtotal * (Math.max(0, config.contingencyPercent) / 100)
  );
  const taxAmount = Math.round(
    (subtotal + contingencyAmount) * (Math.max(0, config.taxPercent) / 100)
  );

  const totalEstimatedPrice = subtotal + contingencyAmount + taxAmount;
  const costPerPerson = Math.round(totalEstimatedPrice / payingTravelers);

  return {
    totalDistanceKm,
    verifiedDistanceKm,
    estimatedDistanceKm,
    hasEstimatedDistance,
    legs,
    days,
    nights,
    payingTravelers,
    totalPassengers,
    roomsRequired,
    transportationBaseCost,
    driverAllowanceTotal,
    tollEstimateTotal,
    parkingEstimateTotal,
    accommodationCost,
    foodCost,
    sightseeingCost,
    otherExpensesCost,
    subtotal,
    contingencyAmount,
    taxAmount,
    totalEstimatedPrice,
    costPerPerson,
  };
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}
