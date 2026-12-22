import {
  Destination,
  ItineraryDay,
  PriceBreakdownResult,
  TripConfig,
} from '../types/travel';
import { resolvePickupPoint } from './distanceCalculator';
import { calculateTripPriceBreakdown, computeDaysAndNights } from './priceCalculator';
import {
  generateItineraryWithReport,
  ItineraryGenerationReport,
} from './itineraryGenerator';
import { formatDisplayDate, resolveValidatedTripTitle } from './destinationMeta';
import { ItineraryValidationResult } from './itineraryValidator';

export interface ValidatedTripSummary {
  validatedTitle: string;
  titleAdjusted: boolean;
  titleWarning?: string;
  pickup: ReturnType<typeof resolvePickupPoint>;
  dateValidation: ReturnType<typeof computeDaysAndNights>;
  breakdown: PriceBreakdownResult;
  itinerary: ItineraryDay[];
  recommendedDaysNeeded: number;
  feasibilityWarning?: string;
  isFeasible: boolean;
  validation: ItineraryValidationResult;
  startDateDisplay: string;
  endDateDisplay: string;
  accommodationNights: number;
}

export function buildValidatedTripSummary(
  config: TripConfig,
  selectedDestinations: Destination[]
): ValidatedTripSummary {
  const pickup = resolvePickupPoint(config);
  const titleCheck = resolveValidatedTripTitle(
    config,
    pickup.name,
    selectedDestinations
  );
  const dateValidation = computeDaysAndNights(config.startDate, config.endDate);
  const breakdown = calculateTripPriceBreakdown(config, selectedDestinations);
  const report: ItineraryGenerationReport = generateItineraryWithReport(
    config,
    selectedDestinations
  );

  const accommodationNights = report.itinerary.filter(
    (day) => day.hotelLocation && day.hotelLocation !== 'None'
  ).length;

  return {
    validatedTitle: titleCheck.title,
    titleAdjusted: titleCheck.titleAdjusted,
    titleWarning: titleCheck.warning,
    pickup,
    dateValidation,
    breakdown,
    itinerary: report.itinerary,
    recommendedDaysNeeded: report.recommendedDaysNeeded,
    feasibilityWarning: report.feasibilityWarning,
    isFeasible: report.isFeasible,
    validation: report.validation,
    startDateDisplay: formatDisplayDate(config.startDate),
    endDateDisplay: formatDisplayDate(config.endDate),
    accommodationNights,
  };
}
