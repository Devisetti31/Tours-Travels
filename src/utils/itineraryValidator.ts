import { Destination, ItineraryDay } from '../types/travel';
import { allDestinations } from '../data/destinations';
import { haversineDistanceKm } from './distanceCalculator';
import { getDestinationCity } from './destinationMeta';

export interface ItineraryValidationIssue {
  dayNumber?: number;
  code:
    | 'ROUTE_HEADING_MISMATCH'
    | 'ROUTE_DISCONTINUITY'
    | 'INVALID_ATTRACTION_DESTINATION'
    | 'SIGHTSEEING_ON_LONG_DRIVE'
    | 'INFEASIBLE_DRIVING_DURATION'
    | 'HOTEL_LOCATION_MISMATCH'
    | 'MONUMENT_AS_HOTEL_LOCATION'
    | 'DUPLICATE_ATTRACTION'
    | 'INVALID_DATE_SEQUENCE'
    | 'DATE_RANGE_MISMATCH';
  message: string;
}

export interface ItineraryValidationResult {
  isValid: boolean;
  isFeasible: boolean;
  issues: ItineraryValidationIssue[];
  feasibilityIssues: ItineraryValidationIssue[];
}

export interface ValidateItineraryOptions {
  maxDailyDrivingHours?: number;
  sightseeingMaxHours?: number;
  expectedDays?: number;
  startDate?: string;
  endDate?: string;
}

function norm(s: string): string {
  return s.trim().toLowerCase();
}

function parseIsoUtc(dateIso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso.trim());
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function isAttractionFromDifferentCity(
  attractionName: string,
  hostDest: Destination,
  catalog: Destination[] = allDestinations
): boolean {
  const attrNorm = norm(attractionName);
  const hostNorm = norm(hostDest.name);
  if (attrNorm === hostNorm) return false;

  for (const other of catalog) {
    if (other.id === hostDest.id) continue;
    const otherNorm = norm(other.name);
    const matchesOther =
      attrNorm === otherNorm ||
      attrNorm === `${otherNorm} ${norm(other.state)}` ||
      (otherNorm.length >= 6 && attrNorm.startsWith(otherNorm));

    if (matchesOther) {
      const distKm = haversineDistanceKm(
        hostDest.latitude,
        hostDest.longitude,
        other.latitude,
        other.longitude
      );
      if (distKm > 30) {
        return true;
      }
    }
  }
  return false;
}

export function validateItinerary(
  itinerary: ItineraryDay[],
  selectedDestinations: Destination[],
  options: ValidateItineraryOptions = {}
): ItineraryValidationResult {
  const maxDailyDrivingHours = options.maxDailyDrivingHours ?? 8;
  const sightseeingMaxHours =
    options.sightseeingMaxHours ?? Math.min(6, maxDailyDrivingHours * 0.75);
  const issues: ItineraryValidationIssue[] = [];
  const feasibilityIssues: ItineraryValidationIssue[] = [];

  if (itinerary.length === 0) {
    if (options.expectedDays && options.expectedDays > 0 && selectedDestinations.length > 0) {
      issues.push({
        code: 'DATE_RANGE_MISMATCH',
        message: `Expected ${options.expectedDays} itinerary days, got 0.`,
      });
    }
    return {
      isValid: issues.length === 0,
      isFeasible: true,
      issues,
      feasibilityIssues,
    };
  }

  if (options.expectedDays !== undefined && itinerary.length !== options.expectedDays) {
    issues.push({
      code: 'DATE_RANGE_MISMATCH',
      message: `Itinerary has ${itinerary.length} days, but selected travel dates span ${options.expectedDays} days.`,
    });
  }

  if (options.startDate && itinerary[0].dateIso && itinerary[0].dateIso !== options.startDate) {
    issues.push({
      dayNumber: 1,
      code: 'DATE_RANGE_MISMATCH',
      message: `Itinerary starts on ${itinerary[0].dateIso}, expected ${options.startDate}.`,
    });
  }

  if (
    options.endDate &&
    itinerary[itinerary.length - 1].dateIso &&
    itinerary[itinerary.length - 1].dateIso !== options.endDate
  ) {
    issues.push({
      dayNumber: itinerary.length,
      code: 'DATE_RANGE_MISMATCH',
      message: `Itinerary ends on ${itinerary[itinerary.length - 1].dateIso}, expected ${options.endDate}.`,
    });
  }

  const destById = new Map<string, Destination>();
  for (const d of selectedDestinations) {
    destById.set(d.id, d);
  }

  // Build set of monument/attraction names whose city name differs from the attraction name
  const nonCityAttractionNames = new Set<string>();
  for (const d of allDestinations) {
    const city = getDestinationCity(d);
    if (norm(city) !== norm(d.name)) {
      nonCityAttractionNames.add(norm(d.name));
    }
  }

  const explicitSelectionCounts = new Map<string, number>();
  for (const d of selectedDestinations) {
    const key = norm(d.name);
    explicitSelectionCounts.set(key, (explicitSelectionCounts.get(key) || 0) + 1);
  }

  const seenAttractions = new Map<string, number>();
  const seenDateLabels = new Set<string>();

  for (let i = 0; i < itinerary.length; i++) {
    const day = itinerary[i];

    // 1. Sequential day numbers
    if (day.dayNumber !== i + 1) {
      issues.push({
        dayNumber: day.dayNumber,
        code: 'INVALID_DATE_SEQUENCE',
        message: `Expected dayNumber ${i + 1}, got ${day.dayNumber}.`,
      });
    }

    // 2. Date continuity
    if (seenDateLabels.has(day.dateLabel)) {
      issues.push({
        dayNumber: day.dayNumber,
        code: 'INVALID_DATE_SEQUENCE',
        message: `Duplicate date label "${day.dateLabel}" on Day ${day.dayNumber}.`,
      });
    }
    seenDateLabels.add(day.dateLabel);

    if (i > 0 && day.dateIso && itinerary[i - 1].dateIso) {
      const prevMs = parseIsoUtc(itinerary[i - 1].dateIso!);
      const curMs = parseIsoUtc(day.dateIso);
      if (prevMs === null || curMs === null || curMs - prevMs !== 86400000) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'INVALID_DATE_SEQUENCE',
          message: `Non-consecutive date on Day ${day.dayNumber}: ${itinerary[i - 1].dateIso} -> ${day.dateIso}.`,
        });
      }
    }

    // 3. Route heading matches departure & arrival locations
    const depNorm = norm(day.departureLocation);
    const arrNorm = norm(day.arrivalLocation);
    const titleNorm = norm(day.routeTitle);

    if (!depNorm || !arrNorm) {
      issues.push({
        dayNumber: day.dayNumber,
        code: 'ROUTE_HEADING_MISMATCH',
        message: `Day ${day.dayNumber} is missing departure or arrival location.`,
      });
    } else if (depNorm === arrNorm) {
      if (!titleNorm.startsWith(depNorm)) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'ROUTE_HEADING_MISMATCH',
          message: `Day ${day.dayNumber} routeTitle "${day.routeTitle}" does not match local stay at "${day.departureLocation}".`,
        });
      }
    } else {
      const parts = day.routeTitle.split('→').map((p) => norm(p));
      if (parts.length < 2 || parts[0] !== depNorm || parts[parts.length - 1] !== arrNorm) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'ROUTE_HEADING_MISMATCH',
          message: `Day ${day.dayNumber} routeTitle "${day.routeTitle}" does not match "${day.departureLocation} → ${day.arrivalLocation}".`,
        });
      }
    }

    // 4. Previous day's arrival === next day's departure
    if (i > 0) {
      const prevArr = norm(itinerary[i - 1].arrivalLocation);
      if (prevArr !== depNorm) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'ROUTE_DISCONTINUITY',
          message: `Day ${day.dayNumber} departs from "${day.departureLocation}", but Day ${i} arrived at "${itinerary[i - 1].arrivalLocation}".`,
        });
      }
    }

    // 5. Driving duration feasibility (tracked as feasibility issue)
    if (day.isRouteAvailable !== false && day.estimatedHours > maxDailyDrivingHours + 0.05) {
      feasibilityIssues.push({
        dayNumber: day.dayNumber,
        code: 'INFEASIBLE_DRIVING_DURATION',
        message: `Day ${day.dayNumber} driving duration (${day.estimatedHours} hrs) exceeds max daily limit (${maxDailyDrivingHours} hrs).`,
      });
    }

    // 6. Transit-only hub days should not schedule sightseeing
    if (Boolean(day.isTransitOnlyDay) && day.sightseeingActivities.length > 0 && itinerary.length > 1) {
      issues.push({
        dayNumber: day.dayNumber,
        code: 'SIGHTSEEING_ON_LONG_DRIVE',
        message: `Day ${day.dayNumber} has sightseeing scheduled on an intermediate transit-only day (${day.estimatedHours} hrs).`,
      });
    } else if (
      day.isRouteAvailable !== false &&
      day.estimatedHours > sightseeingMaxHours + 0.05 &&
      day.sightseeingActivities.length > 0 &&
      itinerary.length > 1
    ) {
      feasibilityIssues.push({
        dayNumber: day.dayNumber,
        code: 'SIGHTSEEING_ON_LONG_DRIVE',
        message: `Day ${day.dayNumber} combines long driving (${day.estimatedHours} hrs) with sightseeing because of the selected trip duration.`,
      });
    }

    // 7. Attractions belong to the day's destinations & no unintended duplicates
    const dayDests = (day.destinationIds || [])
      .map((id) => destById.get(id))
      .filter((d): d is Destination => Boolean(d));

    for (const attraction of day.sightseeingActivities) {
      const attrNorm = norm(attraction);
      const belongsToDayDest = dayDests.some((dest) => {
        const allowed = new Set<string>([
          norm(dest.name),
          ...dest.nearbyPlaces.map(norm),
          ...dest.nearbyTemples.map(norm),
        ]);
        return (
          allowed.has(attrNorm) && !isAttractionFromDifferentCity(attraction, dest)
        );
      });

      if (!belongsToDayDest) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'INVALID_ATTRACTION_DESTINATION',
          message: `Attraction "${attraction}" on Day ${day.dayNumber} does not belong to the day's destination(s).`,
        });
      }

      const prevCount = seenAttractions.get(attrNorm) || 0;
      const nextCount = prevCount + 1;
      seenAttractions.set(attrNorm, nextCount);
      const allowedRepeats = explicitSelectionCounts.get(attrNorm) || 1;
      if (nextCount > allowedRepeats) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'DUPLICATE_ATTRACTION',
          message: `Attraction "${attraction}" is duplicated on Day ${day.dayNumber} without explicit user selection.`,
        });
      }
    }

    // 8. Hotel & overnight location must be city names and match arrivalLocation
    const isOvernightStay =
      day.hotelCategory !== 'Day Trip (No overnight stay)' &&
      day.hotelCategory !== 'Checkout / Tour Concludes';

    if (isOvernightStay) {
      if (nonCityAttractionNames.has(norm(day.hotelLocation))) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'MONUMENT_AS_HOTEL_LOCATION',
          message: `Day ${day.dayNumber} hotel location "${day.hotelLocation}" is a monument/attraction rather than a city name.`,
        });
      }
      if (norm(day.hotelLocation) !== norm(day.overnightLocation)) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'HOTEL_LOCATION_MISMATCH',
          message: `Day ${day.dayNumber} hotel location "${day.hotelLocation}" does not match overnight destination "${day.overnightLocation}".`,
        });
      }
      if (norm(day.overnightLocation) !== arrNorm) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'HOTEL_LOCATION_MISMATCH',
          message: `Day ${day.dayNumber} overnight destination "${day.overnightLocation}" does not match arrival location "${day.arrivalLocation}".`,
        });
      }
    } else {
      if (!norm(day.overnightLocation).startsWith(arrNorm)) {
        issues.push({
          dayNumber: day.dayNumber,
          code: 'HOTEL_LOCATION_MISMATCH',
          message: `Day ${day.dayNumber} final/day-trip location "${day.overnightLocation}" does not match arrival "${day.arrivalLocation}".`,
        });
      }
    }
  }

  return {
    isValid: issues.length === 0,
    isFeasible: feasibilityIssues.length === 0,
    issues,
    feasibilityIssues,
  };
}
