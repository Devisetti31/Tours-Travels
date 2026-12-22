import { Destination, ItineraryDay, LegDistance, TripConfig } from '../types/travel';
import { hotelOptions } from '../data/hotels';
import { allDestinations } from '../data/destinations';
import {
  calculateTripLegs,
  findIntermediateTransitStops,
  haversineDistanceKm,
  resolvePickupPoint,
} from './distanceCalculator';
import { computeDaysAndNights } from './priceCalculator';
import { formatDisplayDate, getDestinationCity } from './destinationMeta';
import {
  ItineraryValidationResult,
  isAttractionFromDifferentCity,
  validateItinerary,
} from './itineraryValidator';

export const DEFAULT_MAX_DAILY_DRIVING_HOURS = 8;

export interface GenerateItineraryOptions {
  maxDailyDrivingHours?: number;
}

export interface ItineraryGenerationReport {
  itinerary: ItineraryDay[];
  recommendedDaysNeeded: number;
  feasibilityWarning?: string;
  isFeasible: boolean;
  validation: ItineraryValidationResult;
}

interface PointRef {
  name: string;
  lat: number;
  lng: number;
}

interface DayPlanSlot {
  departureLocation: string;
  arrivalLocation: string;
  waypoints: string[];
  distanceKm: number;
  estimatedHours: number;
  isRouteAvailable: boolean;
  routeUnavailableReason?: string;
  sightseeingDestinations: Destination[];
  isTransitOnly: boolean;
  isReturnLeg: boolean;
  stayDestination?: Destination;
}

function norm(s: string): string {
  return s.trim().toLowerCase();
}

function formatDayDateInfo(
  startDateStr: string,
  offsetDays: number
): { dateLabel: string; dateIso?: string } {
  if (!startDateStr) return { dateLabel: `Day ${offsetDays + 1}` };
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(startDateStr.trim());
  if (!match) return { dateLabel: `Day ${offsetDays + 1}` };

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day + offsetDays));
  if (Number.isNaN(utcDate.getTime())) {
    return { dateLabel: `Day ${offsetDays + 1}` };
  }

  const y = utcDate.getUTCFullYear();
  const m = String(utcDate.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utcDate.getUTCDate()).padStart(2, '0');
  const dateIso = `${y}-${m}-${d}`;

  const dateLabel = utcDate.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return { dateLabel, dateIso };
}

function splitLegAcrossPoints(
  leg: LegDistance,
  points: PointRef[],
  maxDailyDrivingHours: number
): Array<{ distanceKm: number; estimatedHours: number }> {
  const count = points.length - 1;
  if (count <= 1) {
    return [{ distanceKm: leg.distanceKm, estimatedHours: leg.estimatedHours }];
  }

  const weights: number[] = [];
  for (let i = 0; i < count; i++) {
    const d = haversineDistanceKm(
      points[i].lat,
      points[i].lng,
      points[i + 1].lat,
      points[i + 1].lng
    );
    weights.push(Math.max(1, d));
  }
  const weightSum = weights.reduce((s, w) => s + w, 0) || count;

  const rawHours = weights.map((w) => (leg.estimatedHours * w) / weightSum);
  const totalHoursTarget = Math.round(leg.estimatedHours * 10) / 10;
  const canFitWithinMax = totalHoursTarget <= count * maxDailyDrivingHours + 0.05;

  if (canFitWithinMax) {
    let iterations = 0;
    while (iterations < count * 2) {
      iterations++;
      let excess = 0;
      let underCount = 0;
      for (let i = 0; i < count; i++) {
        if (rawHours[i] > maxDailyDrivingHours) {
          excess += rawHours[i] - maxDailyDrivingHours;
          rawHours[i] = maxDailyDrivingHours;
        } else if (rawHours[i] < maxDailyDrivingHours - 0.1) {
          underCount++;
        }
      }
      if (excess <= 0.01 || underCount === 0) break;
      const share = excess / underCount;
      for (let i = 0; i < count; i++) {
        if (rawHours[i] < maxDailyDrivingHours - 0.1) {
          rawHours[i] = Math.min(maxDailyDrivingHours, rawHours[i] + share);
        }
      }
    }
  }

  const result: Array<{ distanceKm: number; estimatedHours: number }> = [];
  let assignedDist = 0;

  for (let i = 0; i < count; i++) {
    const isLast = i === count - 1;
    const km = isLast
      ? Math.max(0, leg.distanceKm - assignedDist)
      : Math.round((leg.distanceKm * rawHours[i]) / (leg.estimatedHours || 1));
    assignedDist += km;

    const hrs = canFitWithinMax
      ? Math.min(maxDailyDrivingHours, Math.round(rawHours[i] * 10) / 10)
      : Math.round(rawHours[i] * 10) / 10;
    result.push({ distanceKm: km, estimatedHours: hrs });
  }

  const sumHrs = Math.round(result.reduce((s, r) => s + r.estimatedHours, 0) * 10) / 10;
  const diffHrs = Math.round((totalHoursTarget - sumHrs) * 10) / 10;
  if (Math.abs(diffHrs) > 0 && Math.abs(diffHrs) <= 0.4) {
    for (let i = count - 1; i >= 0; i--) {
      const candidate = Math.round((result[i].estimatedHours + diffHrs) * 10) / 10;
      if (candidate >= 0 && (!canFitWithinMax || candidate <= maxDailyDrivingHours)) {
        result[i].estimatedHours = candidate;
        break;
      }
    }
  }

  return result;
}

function cleanWaypoints(
  departure: string,
  arrival: string,
  rawWaypoints: string[]
): string[] {
  const result: string[] = [];
  const depNorm = norm(departure);
  const arrNorm = norm(arrival);
  let lastNorm = depNorm;

  for (const w of rawWaypoints) {
    const wn = norm(w);
    if (!wn || wn === lastNorm) continue;
    if (wn === arrNorm && result.length === 0 && depNorm !== arrNorm) continue;
    if (wn === depNorm && result.length === 0) continue;
    result.push(w);
    lastNorm = wn;
  }

  while (result.length > 0 && norm(result[result.length - 1]) === arrNorm) {
    result.pop();
  }
  return result;
}

function buildRouteTitle(slot: DayPlanSlot): string {
  const cleanedWaypoints = cleanWaypoints(
    slot.departureLocation,
    slot.arrivalLocation,
    slot.waypoints
  );
  if (norm(slot.departureLocation) === norm(slot.arrivalLocation)) {
    if (cleanedWaypoints.length > 0) {
      return `${slot.departureLocation} → ${cleanedWaypoints.join(' → ')} → ${slot.arrivalLocation}`;
    }
    return `${slot.departureLocation} Local Sightseeing`;
  }
  if (cleanedWaypoints.length > 0) {
    return `${slot.departureLocation} → ${cleanedWaypoints.join(' → ')} → ${slot.arrivalLocation}`;
  }
  return `${slot.departureLocation} → ${slot.arrivalLocation}`;
}

function buildIdealSlots(
  legs: LegDistance[],
  selectedDestinations: Destination[],
  pickup: PointRef,
  roundTrip: boolean,
  maxDailyDrivingHours: number,
  sightseeingMaxHours: number
): DayPlanSlot[] {
  const slots: DayPlanSlot[] = [];
  let currentPoint: PointRef = { ...pickup };

  for (let legIdx = 0; legIdx < legs.length; legIdx++) {
    const leg = legs[legIdx];
    const isReturn = roundTrip && legIdx === legs.length - 1;
    const targetDest = isReturn ? undefined : selectedDestinations[legIdx];
    const targetCity = isReturn ? pickup.name : getDestinationCity(targetDest!);
    const targetPoint: PointRef = isReturn
      ? { ...pickup }
      : {
          name: targetCity,
          lat: targetDest!.latitude,
          lng: targetDest!.longitude,
        };

    if (leg.isRouteAvailable === false) {
      slots.push({
        departureLocation: currentPoint.name,
        arrivalLocation: targetPoint.name,
        waypoints: [],
        distanceKm: 0,
        estimatedHours: 0,
        isRouteAvailable: false,
        routeUnavailableReason: leg.unavailableReason,
        sightseeingDestinations: targetDest ? [targetDest] : [],
        isTransitOnly: false,
        isReturnLeg: isReturn,
        stayDestination: targetDest,
      });
      currentPoint = targetPoint;
      continue;
    }

    if (leg.estimatedHours > maxDailyDrivingHours) {
      const numSegments = Math.ceil(leg.estimatedHours / maxDailyDrivingHours);
      const stops = findIntermediateTransitStops(currentPoint, targetPoint, numSegments);
      const chain: PointRef[] = [
        currentPoint,
        ...stops.map((s) => ({ name: s.name, lat: s.lat, lng: s.lng })),
        targetPoint,
      ];
      const splitStats = splitLegAcrossPoints(leg, chain, maxDailyDrivingHours);

      for (let s = 0; s < splitStats.length; s++) {
        const subFrom = chain[s].name;
        const subTo = chain[s + 1].name;
        const { distanceKm, estimatedHours } = splitStats[s];
        const isFinalSub = s === splitStats.length - 1;

        if (!isFinalSub) {
          slots.push({
            departureLocation: subFrom,
            arrivalLocation: subTo,
            waypoints: [],
            distanceKm,
            estimatedHours,
            isRouteAvailable: true,
            sightseeingDestinations: [],
            isTransitOnly: true,
            isReturnLeg: false,
            stayDestination: undefined,
          });
        } else if (isReturn) {
          slots.push({
            departureLocation: subFrom,
            arrivalLocation: subTo,
            waypoints: [],
            distanceKm,
            estimatedHours,
            isRouteAvailable: true,
            sightseeingDestinations: [],
            isTransitOnly: true,
            isReturnLeg: true,
            stayDestination: undefined,
          });
        } else if (estimatedHours > sightseeingMaxHours) {
          slots.push({
            departureLocation: subFrom,
            arrivalLocation: subTo,
            waypoints: [],
            distanceKm,
            estimatedHours,
            isRouteAvailable: true,
            sightseeingDestinations: [],
            isTransitOnly: true,
            isReturnLeg: false,
            stayDestination: targetDest,
          });
          slots.push({
            departureLocation: targetCity,
            arrivalLocation: targetCity,
            waypoints: [],
            distanceKm: 0,
            estimatedHours: 0,
            isRouteAvailable: true,
            sightseeingDestinations: [targetDest!],
            isTransitOnly: false,
            isReturnLeg: false,
            stayDestination: targetDest,
          });
        } else {
          slots.push({
            departureLocation: subFrom,
            arrivalLocation: subTo,
            waypoints: [],
            distanceKm,
            estimatedHours,
            isRouteAvailable: true,
            sightseeingDestinations: [targetDest!],
            isTransitOnly: false,
            isReturnLeg: false,
            stayDestination: targetDest,
          });
        }
      }
      currentPoint = targetPoint;
      continue;
    }

    if (isReturn) {
      slots.push({
        departureLocation: currentPoint.name,
        arrivalLocation: targetPoint.name,
        waypoints: [],
        distanceKm: leg.distanceKm,
        estimatedHours: leg.estimatedHours,
        isRouteAvailable: true,
        sightseeingDestinations: [],
        isTransitOnly: true,
        isReturnLeg: true,
        stayDestination: undefined,
      });
    } else if (leg.estimatedHours > sightseeingMaxHours) {
      slots.push({
        departureLocation: currentPoint.name,
        arrivalLocation: targetPoint.name,
        waypoints: [],
        distanceKm: leg.distanceKm,
        estimatedHours: leg.estimatedHours,
        isRouteAvailable: true,
        sightseeingDestinations: [],
        isTransitOnly: true,
        isReturnLeg: false,
        stayDestination: targetDest,
      });
      slots.push({
        departureLocation: targetCity,
        arrivalLocation: targetCity,
        waypoints: [],
        distanceKm: 0,
        estimatedHours: 0,
        isRouteAvailable: true,
        sightseeingDestinations: [targetDest!],
        isTransitOnly: false,
        isReturnLeg: false,
        stayDestination: targetDest,
      });
    } else {
      slots.push({
        departureLocation: currentPoint.name,
        arrivalLocation: targetPoint.name,
        waypoints: [],
        distanceKm: leg.distanceKm,
        estimatedHours: leg.estimatedHours,
        isRouteAvailable: true,
        sightseeingDestinations: [targetDest!],
        isTransitOnly: false,
        isReturnLeg: false,
        stayDestination: targetDest,
      });
    }

    currentPoint = targetPoint;
  }

  return slots;
}

function tryMergeSlotsToFit(
  inputSlots: DayPlanSlot[],
  targetDays: number,
  maxHoursLimit: number,
  allowMergingReturn = false
): DayPlanSlot[] {
  const slots = inputSlots.map((s) => ({
    ...s,
    waypoints: [...s.waypoints],
    sightseeingDestinations: [...s.sightseeingDestinations],
  }));

  while (slots.length > targetDays) {
    let bestMergeIdx = -1;
    let bestCombinedHours = Infinity;

    for (let i = 0; i < slots.length - 1; i++) {
      const a = slots[i];
      const b = slots[i + 1];
      if (!allowMergingReturn && (a.isReturnLeg || b.isReturnLeg)) continue;
      if (a.isTransitOnly && !a.stayDestination && b.isTransitOnly && !b.stayDestination) {
        // Intermediate stopovers for the same long leg should not collapse into >maxHoursLimit
      }
      if (!a.isRouteAvailable || !b.isRouteAvailable) continue;
      if (a.sightseeingDestinations.length + b.sightseeingDestinations.length > 3) continue;

      const combinedHours = Math.round((a.estimatedHours + b.estimatedHours) * 10) / 10;
      if (combinedHours <= maxHoursLimit && combinedHours < bestCombinedHours) {
        bestCombinedHours = combinedHours;
        bestMergeIdx = i;
      }
    }

    if (bestMergeIdx === -1) break;

    const a = slots[bestMergeIdx];
    const b = slots[bestMergeIdx + 1];
    const midWaypoints = cleanWaypoints(a.departureLocation, b.arrivalLocation, [
      ...a.waypoints,
      a.arrivalLocation,
      ...b.waypoints,
    ]);

    const merged: DayPlanSlot = {
      departureLocation: a.departureLocation,
      arrivalLocation: b.arrivalLocation,
      waypoints: midWaypoints,
      distanceKm: a.distanceKm + b.distanceKm,
      estimatedHours: Math.round((a.estimatedHours + b.estimatedHours) * 10) / 10,
      isRouteAvailable: true,
      sightseeingDestinations: [...a.sightseeingDestinations, ...b.sightseeingDestinations],
      isTransitOnly:
        a.sightseeingDestinations.length + b.sightseeingDestinations.length === 0 &&
        (a.isTransitOnly || b.isTransitOnly),
      isReturnLeg: b.isReturnLeg,
      stayDestination: b.stayDestination || a.stayDestination,
    };

    slots.splice(bestMergeIdx, 2, merged);
  }

  return slots;
}

/**
 * Guaranteed exact-length partition of all legs into `requestedDays` (>= 2) slots
 * when ideal feasible scheduling exceeds the user's selected calendar days.
 * Keeps every destination in order and preserves exact total distance.
 */
function buildExactCountSlots(
  legs: LegDistance[],
  selectedDestinations: Destination[],
  pickup: PointRef,
  requestedDays: number,
  roundTrip: boolean,
  maxDailyDrivingHours: number
): DayPlanSlot[] {
  const L = legs.length;
  const slots: DayPlanSlot[] = [];

  if (L <= requestedDays) {
    // Give each leg >= 1 day; allocate extra days to longest driving legs first
    const dayAlloc = new Array<number>(L).fill(1);
    let extra = requestedDays - L;

    while (extra > 0) {
      let bestIdx = 0;
      let bestScore = -1;
      for (let i = 0; i < L; i++) {
        const leg = legs[i];
        const avgHours = leg.estimatedHours / dayAlloc[i];
        const isReturn = roundTrip && i === L - 1;
        const destRec = !isReturn ? selectedDestinations[i].recommendedDays : 0;
        const score =
          avgHours > maxDailyDrivingHours * 0.75
            ? avgHours * 10
            : avgHours + Math.max(0, destRec - dayAlloc[i]) * 2;
        if (score > bestScore) {
          bestScore = score;
          bestIdx = i;
        }
      }
      dayAlloc[bestIdx]++;
      extra--;
    }

    let currentPoint: PointRef = { ...pickup };
    for (let legIdx = 0; legIdx < L; legIdx++) {
      const leg = legs[legIdx];
      const isReturn = roundTrip && legIdx === L - 1;
      const targetDest = isReturn ? undefined : selectedDestinations[legIdx];
      const targetCity = isReturn ? pickup.name : getDestinationCity(targetDest!);
      const targetPoint: PointRef = isReturn
        ? { ...pickup }
        : {
            name: targetCity,
            lat: targetDest!.latitude,
            lng: targetDest!.longitude,
          };

      const alloc = dayAlloc[legIdx];
      if (alloc === 1 || leg.isRouteAvailable === false) {
        slots.push({
          departureLocation: currentPoint.name,
          arrivalLocation: targetPoint.name,
          waypoints: [],
          distanceKm: leg.distanceKm,
          estimatedHours: leg.estimatedHours,
          isRouteAvailable: leg.isRouteAvailable !== false,
          routeUnavailableReason: leg.unavailableReason,
          sightseeingDestinations: targetDest ? [targetDest] : [],
          isTransitOnly: isReturn,
          isReturnLeg: isReturn,
          stayDestination: targetDest,
        });
      } else if (leg.estimatedHours > maxDailyDrivingHours) {
        const stops = findIntermediateTransitStops(currentPoint, targetPoint, alloc);
        const chain: PointRef[] = [
          currentPoint,
          ...stops.map((s) => ({ name: s.name, lat: s.lat, lng: s.lng })),
          targetPoint,
        ];
        const splitStats = splitLegAcrossPoints(leg, chain, maxDailyDrivingHours);
        for (let s = 0; s < splitStats.length; s++) {
          const isFinalSub = s === splitStats.length - 1;
          slots.push({
            departureLocation: chain[s].name,
            arrivalLocation: chain[s + 1].name,
            waypoints: [],
            distanceKm: splitStats[s].distanceKm,
            estimatedHours: splitStats[s].estimatedHours,
            isRouteAvailable: true,
            sightseeingDestinations: isFinalSub && targetDest ? [targetDest] : [],
            isTransitOnly: !isFinalSub || isReturn,
            isReturnLeg: isFinalSub && isReturn,
            stayDestination: targetDest,
          });
        }
      } else {
        // 1 driving day + (alloc - 1) local sightseeing days
        slots.push({
          departureLocation: currentPoint.name,
          arrivalLocation: targetPoint.name,
          waypoints: [],
          distanceKm: leg.distanceKm,
          estimatedHours: leg.estimatedHours,
          isRouteAvailable: true,
          sightseeingDestinations: targetDest ? [targetDest] : [],
          isTransitOnly: isReturn,
          isReturnLeg: isReturn,
          stayDestination: targetDest,
        });
        for (let extraDay = 1; extraDay < alloc; extraDay++) {
          slots.push({
            departureLocation: targetPoint.name,
            arrivalLocation: targetPoint.name,
            waypoints: [],
            distanceKm: 0,
            estimatedHours: 0,
            isRouteAvailable: true,
            sightseeingDestinations: targetDest ? [targetDest] : [],
            isTransitOnly: isReturn,
            isReturnLeg: isReturn && extraDay === alloc - 1,
            stayDestination: targetDest,
          });
        }
      }
      currentPoint = targetPoint;
    }

    return slots;
  }

  // L > requestedDays: balanced DP partitioning of L consecutive legs into requestedDays buckets
  const N = requestedDays;
  const prefixHrs = new Array<number>(L + 1).fill(0);
  for (let i = 0; i < L; i++) {
    prefixHrs[i + 1] = prefixHrs[i] + legs[i].estimatedHours + (i < selectedDestinations.length ? 1.5 : 0);
  }

  const dp: number[][] = Array.from({ length: N + 1 }, () =>
    new Array<number>(L + 1).fill(Infinity)
  );
  const splitIdx: number[][] = Array.from({ length: N + 1 }, () =>
    new Array<number>(L + 1).fill(0)
  );
  dp[0][0] = 0;

  for (let d = 1; d <= N; d++) {
    for (let i = d; i <= L - (N - d); i++) {
      for (let p = d - 1; p < i; p++) {
        const segCost = prefixHrs[i] - prefixHrs[p];
        const candidate = Math.max(dp[d - 1][p], segCost);
        if (candidate < dp[d][i]) {
          dp[d][i] = candidate;
          splitIdx[d][i] = p;
        }
      }
    }
  }

  const ranges: Array<[number, number]> = new Array(N);
  let cur = L;
  for (let d = N; d >= 1; d--) {
    const prev = splitIdx[d][cur];
    ranges[d - 1] = [prev, cur - 1];
    cur = prev;
  }

  let prevCity = pickup.name;
  for (let d = 0; d < N; d++) {
    const [startLeg, endLeg] = ranges[d];
    const isFinalBucket = d === N - 1;
    const isReturnBucket = roundTrip && endLeg === L - 1;

    const destsInBucket: Destination[] = [];
    const midCities: string[] = [];
    let sumDist = 0;
    let sumHours = 0;
    let allAvail = true;
    let unavailReason: string | undefined;

    for (let k = startLeg; k <= endLeg; k++) {
      const leg = legs[k];
      if (leg.isRouteAvailable === false) {
        allAvail = false;
        unavailReason = unavailReason || leg.unavailableReason;
      } else {
        sumDist += leg.distanceKm;
        sumHours += leg.estimatedHours;
      }

      const isLegReturn = roundTrip && k === L - 1;
      if (!isLegReturn) {
        const dest = selectedDestinations[k];
        destsInBucket.push(dest);
        if (k < endLeg) {
          midCities.push(getDestinationCity(dest));
        }
      }
    }

    const arrivalCity = isReturnBucket
      ? pickup.name
      : getDestinationCity(selectedDestinations[endLeg]);

    slots.push({
      departureLocation: prevCity,
      arrivalLocation: arrivalCity,
      waypoints: cleanWaypoints(prevCity, arrivalCity, midCities),
      distanceKm: sumDist,
      estimatedHours: Math.round(sumHours * 10) / 10,
      isRouteAvailable: allAvail,
      routeUnavailableReason: unavailReason,
      sightseeingDestinations: destsInBucket,
      isTransitOnly: isFinalBucket && isReturnBucket && destsInBucket.length === 0,
      isReturnLeg: isFinalBucket && isReturnBucket,
      stayDestination: destsInBucket[destsInBucket.length - 1],
    });

    prevCity = arrivalCity;
  }

  return slots;
}

export function generateItineraryWithReport(
  config: TripConfig,
  selectedDestinations: Destination[],
  options: GenerateItineraryOptions = {}
): ItineraryGenerationReport {
  const dateInfo = computeDaysAndNights(config.startDate, config.endDate);

  if (selectedDestinations.length === 0 || !dateInfo.isValidDateRange || dateInfo.days <= 0) {
    const emptyValidation = validateItinerary([], selectedDestinations, {
      expectedDays: dateInfo.isValidDateRange ? dateInfo.days : 0,
    });
    return {
      itinerary: [],
      recommendedDaysNeeded: 0,
      isFeasible: true,
      validation: emptyValidation,
    };
  }

  const maxDailyDrivingHours = Math.max(
    4,
    Math.min(
      14,
      options.maxDailyDrivingHours ??
        config.maxDailyDrivingHours ??
        DEFAULT_MAX_DAILY_DRIVING_HOURS
    )
  );
  const sightseeingMaxHours = Math.min(6, maxDailyDrivingHours * 0.75);

  const requestedDays = dateInfo.days;
  const pickup = resolvePickupPoint(config);
  const hotel = hotelOptions.find((h) => h.id === config.hotelId) || hotelOptions[1];
  const { legs, totalDistanceKm } = calculateTripLegs(config, selectedDestinations);
  const mealsText = `${config.mealPlan} (${config.dietaryPreference})`;

  const pickupPoint: PointRef = {
    name: pickup.name,
    lat: pickup.lat,
    lng: pickup.lng,
  };

  const idealSlots = buildIdealSlots(
    legs,
    selectedDestinations,
    pickupPoint,
    config.roundTrip,
    maxDailyDrivingHours,
    sightseeingMaxHours
  );
  const recommendedDaysNeeded = Math.max(1, idealSlots.length);

  let slots: DayPlanSlot[];
  let feasibilityWarning: string | undefined;

  if (requestedDays === 1) {
    const allAvail = legs.every((l) => l.isRouteAvailable !== false);
    const totalHours = Math.round(legs.reduce((s, l) => s + l.estimatedHours, 0) * 10) / 10;
    const lastCity = getDestinationCity(selectedDestinations[selectedDestinations.length - 1]);
    const arrivalCity = config.roundTrip ? pickup.name : lastCity;
    const waypointCities = config.roundTrip
      ? selectedDestinations.map((d) => getDestinationCity(d))
      : selectedDestinations.slice(0, -1).map((d) => getDestinationCity(d));

    slots = [
      {
        departureLocation: pickup.name,
        arrivalLocation: arrivalCity,
        waypoints: cleanWaypoints(pickup.name, arrivalCity, waypointCities),
        distanceKm: totalDistanceKm,
        estimatedHours: totalHours,
        isRouteAvailable: allAvail,
        routeUnavailableReason: !allAvail
          ? legs.find((l) => l.isRouteAvailable === false)?.unavailableReason
          : undefined,
        sightseeingDestinations: [...selectedDestinations],
        isTransitOnly: false,
        isReturnLeg: false,
        stayDestination: selectedDestinations[selectedDestinations.length - 1],
      },
    ];

    if (allAvail && (totalHours > maxDailyDrivingHours || (totalHours > sightseeingMaxHours && selectedDestinations.length > 1))) {
      feasibilityWarning = `Selected route (~${totalDistanceKm} km, ~${totalHours} hrs driving) is tight for a 1-day trip (recommended: ~${recommendedDaysNeeded} days at ${maxDailyDrivingHours} hrs/day). Consider extending your end date or reducing stops.`;
    }
  } else if (idealSlots.length === requestedDays) {
    slots = idealSlots;
  } else if (idealSlots.length < requestedDays) {
    slots = idealSlots.map((s) => ({
      ...s,
      waypoints: [...s.waypoints],
      sightseeingDestinations: [...s.sightseeingDestinations],
    }));

    while (slots.length < requestedDays) {
      const dayCounts = new Map<string, number>();
      for (const s of slots) {
        for (const d of s.sightseeingDestinations) {
          dayCounts.set(d.id, (dayCounts.get(d.id) || 0) + 1);
        }
      }

      let bestDest: Destination | null = null;
      let bestScore = -Infinity;
      for (const d of selectedDestinations) {
        const city = getDestinationCity(d);
        const hasAnchorSlot = slots.some(
          (s) => s.stayDestination?.id === d.id && norm(s.arrivalLocation) === norm(city)
        );
        if (!hasAnchorSlot) continue;

        const assigned = dayCounts.get(d.id) || 0;
        const score = (d.recommendedDays - assigned) * 10 + d.nearbyPlaces.length * 0.1;
        if (score > bestScore) {
          bestScore = score;
          bestDest = d;
        }
      }
      if (!bestDest) {
        bestDest = selectedDestinations[selectedDestinations.length - 1];
      }

      const bestCity = getDestinationCity(bestDest);
      let insertAfterIdx = -1;
      for (let i = slots.length - 1; i >= 0; i--) {
        if (
          slots[i].stayDestination?.id === bestDest.id &&
          norm(slots[i].arrivalLocation) === norm(bestCity)
        ) {
          insertAfterIdx = i;
          break;
        }
      }
      if (insertAfterIdx === -1) {
        insertAfterIdx = Math.max(0, slots.length - (config.roundTrip ? 2 : 1));
      }

      slots.splice(insertAfterIdx + 1, 0, {
        departureLocation: bestCity,
        arrivalLocation: bestCity,
        waypoints: [],
        distanceKm: 0,
        estimatedHours: 0,
        isRouteAvailable: true,
        sightseeingDestinations: [bestDest],
        isTransitOnly: false,
        isReturnLeg: false,
        stayDestination: bestDest,
      });
    }
  } else {
    // idealSlots.length > requestedDays
    let compacted = tryMergeSlotsToFit(idealSlots, requestedDays, sightseeingMaxHours, false);
    if (compacted.length > requestedDays) {
      compacted = tryMergeSlotsToFit(compacted, requestedDays, maxDailyDrivingHours, false);
    }

    if (compacted.length === requestedDays) {
      slots = compacted;
    } else {
      slots = buildExactCountSlots(
        legs,
        selectedDestinations,
        pickupPoint,
        requestedDays,
        config.roundTrip,
        maxDailyDrivingHours
      );

      const totalHours = Math.round(legs.reduce((s, l) => s + l.estimatedHours, 0) * 10) / 10;
      feasibilityWarning = `Selected destinations (~${totalDistanceKm.toLocaleString('en-IN')} km, ~${totalHours} hrs total driving) ideally require ~${recommendedDaysNeeded} days at ${maxDailyDrivingHours} hrs/day, which exceeds your ${requestedDays}-day window (${formatDisplayDate(config.startDate)} to ${formatDisplayDate(config.endDate)}). Please extend your end date, reduce destinations, or adjust daily driving hours.`;
    }
  }

  // Phase 3: Populate attractions & schedule without duplication or city-mixing
  const explicitSelectionCounts = new Map<string, number>();
  for (const d of selectedDestinations) {
    const key = norm(d.name);
    explicitSelectionCounts.set(key, (explicitSelectionCounts.get(key) || 0) + 1);
  }

  const usedAttractions = new Map<string, number>();
  const destTotalSightDays = new Map<string, number>();
  for (const s of slots) {
    for (const d of s.sightseeingDestinations) {
      destTotalSightDays.set(d.id, (destTotalSightDays.get(d.id) || 0) + 1);
    }
  }
  const destCurrentSightDay = new Map<string, number>();

  const canUseAttraction = (name: string): boolean => {
    const key = norm(name);
    const used = usedAttractions.get(key) || 0;
    const allowed = explicitSelectionCounts.get(key) || 1;
    return used < allowed;
  };

  const markAttractionUsed = (name: string): void => {
    const key = norm(name);
    usedAttractions.set(key, (usedAttractions.get(key) || 0) + 1);
  };

  const itinerary: ItineraryDay[] = [];

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    const dayNumber = i + 1;
    const isFirstDay = i === 0;
    const isLastDay = i === slots.length - 1;
    const isDayTrip = slots.length === 1;
    const { dateLabel, dateIso } = formatDayDateInfo(config.startDate, i);

    const placesToVisit: string[] = [];
    const sightseeingActivities: string[] = [];

    if (isFirstDay) {
      placesToVisit.push(`Pickup from ${pickup.name} and begin road journey`);
    }

    if (!slot.isRouteAvailable) {
      placesToVisit.push(
        slot.routeUnavailableReason ||
          `Route distance unavailable between ${slot.departureLocation} and ${slot.arrivalLocation}`
      );
    }

    if (slot.isReturnLeg && slot.sightseeingDestinations.length === 0) {
      placesToVisit.push(`Morning checkout from ${slot.departureLocation}`);
      if (slot.isRouteAvailable) {
        placesToVisit.push(
          `Return drive to ${slot.arrivalLocation} (~${slot.distanceKm} km, ~${slot.estimatedHours} hrs)`
        );
      }
      placesToVisit.push(`Tour concludes at ${slot.arrivalLocation}`);
    } else if (slot.isTransitOnly) {
      placesToVisit.push(
        `Highway transit from ${slot.departureLocation} to ${slot.arrivalLocation} (~${slot.distanceKm} km, ~${slot.estimatedHours} hrs)`
      );
      placesToVisit.push(
        `Arrive in ${slot.arrivalLocation} and check in at ${hotel.hotelCategory} for overnight rest`
      );
    } else {
      const isHeavyDrivingDay =
        slot.isRouteAvailable && slot.estimatedHours > sightseeingMaxHours && slots.length > 1;

      for (const dest of slot.sightseeingDestinations) {
        const curIdx = destCurrentSightDay.get(dest.id) || 0;
        const totalForDest = destTotalSightDays.get(dest.id) || 1;
        destCurrentSightDay.set(dest.id, curIdx + 1);
        const destCity = getDestinationCity(dest);

        if (canUseAttraction(dest.name)) {
          sightseeingActivities.push(dest.name);
          markAttractionUsed(dest.name);
          placesToVisit.push(
            `Explore ${dest.name} (${destCity}, ${dest.state} · ${dest.category})`
          );
        } else if (curIdx > 0) {
          placesToVisit.push(`Continue exploring ${destCity} (${dest.state})`);
        }

        // Skip extra optional nearby stops on tight/heavy driving days
        if (!isHeavyDrivingDay && !isDayTrip) {
          const seenCandidate = new Set<string>();
          const candidatePool = [
            ...dest.nearbyPlaces,
            ...(dest.category !== 'Temples' ? dest.nearbyTemples : []),
          ].filter((item) => {
            const itemNorm = norm(item);
            if (seenCandidate.has(itemNorm)) return false;
            seenCandidate.add(itemNorm);
            if (!canUseAttraction(item)) return false;
            const isOtherSelectedDest = selectedDestinations.some(
              (other) => other.id !== dest.id && norm(other.name) === itemNorm
            );
            if (isOtherSelectedDest) return false;
            return !isAttractionFromDifferentCity(item, dest, allDestinations);
          });

          const remainingDaysAfterToday = Math.max(1, totalForDest - curIdx);
          const takeCount = Math.min(
            2,
            Math.max(1, Math.ceil(candidatePool.length / remainingDaysAfterToday))
          );
          const picked = candidatePool.slice(0, takeCount);

          if (picked.length > 0) {
            for (const p of picked) {
              sightseeingActivities.push(p);
              markAttractionUsed(p);
            }
            placesToVisit.push(`Local sightseeing in ${destCity}: ${picked.join(', ')}`);
          } else if (curIdx > 0) {
            placesToVisit.push(
              `Leisure cultural walk & local market exploration in ${destCity}`
            );
            if (dest.foodSpecialties.length > 0) {
              placesToVisit.push(
                `Sample regional cuisine: ${dest.foodSpecialties.slice(0, 2).join(' & ')}`
              );
            }
          }
        }

        if (curIdx === 0 && dest.isTemple && dest.darshanInfo) {
          placesToVisit.push(`Darshan guidance: ${dest.darshanInfo}`);
        }
      }

      if (slot.isReturnLeg) {
        if (slot.isRouteAvailable) {
          placesToVisit.push(
            `Return drive to ${slot.arrivalLocation} (${slot.distanceKm} km, ~${slot.estimatedHours} hrs)`
          );
        }
        placesToVisit.push(`Tour concludes at ${slot.arrivalLocation}`);
      } else if (!isLastDay) {
        placesToVisit.push(
          `Check-in / Overnight stay at ${hotel.hotelCategory} in ${slot.arrivalLocation}`
        );
      } else if (!isDayTrip) {
        placesToVisit.push(`Final sightseeing and departure from ${slot.arrivalLocation}`);
      } else {
        placesToVisit.push(
          config.roundTrip
            ? `Evening return to ${pickup.name}`
            : `Conclude tour at ${slot.arrivalLocation}`
        );
      }
    }

    const hotelCategory = isDayTrip
      ? 'Day Trip (No overnight stay)'
      : isLastDay
      ? 'Checkout / Tour Concludes'
      : hotel.hotelCategory;

    const overnightLocation = isDayTrip
      ? config.roundTrip
        ? `${slot.arrivalLocation} (Same-Day Return)`
        : `${slot.arrivalLocation} (Departure)`
      : isLastDay
      ? config.roundTrip
        ? `${slot.arrivalLocation} (Home)`
        : `${slot.arrivalLocation} (Departure)`
      : slot.arrivalLocation;

    const hotelLocation = isDayTrip || isLastDay ? 'None' : slot.arrivalLocation;

    let paceWarning: string | undefined;
    if (!slot.isRouteAvailable) {
      paceWarning =
        slot.routeUnavailableReason ||
        'Route distance and driving duration are unavailable for this segment.';
    } else if (slot.estimatedHours > maxDailyDrivingHours + 0.05) {
      paceWarning = `Exceeds ${maxDailyDrivingHours} hrs/day driving limit (~${slot.distanceKm} km / ~${slot.estimatedHours} hrs) due to selected dates. Extend trip dates or reduce destinations for comfortable pacing.`;
    } else if (slot.isTransitOnly && !slot.isReturnLeg) {
      paceWarning = `Transit day (~${slot.distanceKm} km / ~${slot.estimatedHours} hrs) with overnight stay in ${slot.arrivalLocation} to keep daily driving within ${maxDailyDrivingHours} hrs.`;
    }

    itinerary.push({
      dayNumber,
      dateLabel,
      dateIso,
      departureLocation: slot.departureLocation,
      arrivalLocation: slot.arrivalLocation,
      routeTitle: buildRouteTitle(slot),
      travelDistanceKm: slot.distanceKm,
      estimatedHours: slot.estimatedHours,
      placesToVisit,
      sightseeingActivities,
      destinationIds: slot.sightseeingDestinations.map((d) => d.id),
      meals: mealsText,
      hotelCategory,
      hotelLocation,
      overnightLocation,
      isTransitOnlyDay: slot.isTransitOnly,
      isRouteAvailable: slot.isRouteAvailable,
      routeUnavailableReason: slot.routeUnavailableReason,
      paceWarning,
    });
  }

  const validation = validateItinerary(itinerary, selectedDestinations, {
    maxDailyDrivingHours,
    sightseeingMaxHours,
    expectedDays: requestedDays,
    startDate: config.startDate,
    endDate: config.endDate,
  });

  if (!feasibilityWarning && !validation.isFeasible && validation.feasibilityIssues.length > 0) {
    feasibilityWarning = validation.feasibilityIssues[0].message;
  }

  return {
    itinerary,
    recommendedDaysNeeded,
    feasibilityWarning,
    isFeasible: !feasibilityWarning && validation.isFeasible,
    validation,
  };
}

export function generateSmartItinerary(
  config: TripConfig,
  selectedDestinations: Destination[],
  options: GenerateItineraryOptions = {}
): ItineraryDay[] {
  return generateItineraryWithReport(config, selectedDestinations, options).itinerary;
}
