import { Destination, LegDistance, PickupCity, TripConfig } from '../types/travel';
import { knownRouteDistances, pickupCities } from '../data/routeDistances';
import { allDestinations } from '../data/destinations';

export interface TransitHub {
  name: string;
  state: string;
  lat: number;
  lng: number;
}

const EXTRA_CITY_HUBS: TransitHub[] = [
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { name: 'Nashik', state: 'Maharashtra', lat: 19.9975, lng: 73.7898 },
  { name: 'Aurangabad', state: 'Maharashtra', lat: 19.8762, lng: 75.3433 },
  { name: 'Solapur', state: 'Maharashtra', lat: 17.6599, lng: 75.9064 },
  { name: 'Kolhapur', state: 'Maharashtra', lat: 16.705, lng: 74.2433 },
  { name: 'Satara', state: 'Maharashtra', lat: 17.6805, lng: 74.0183 },
  { name: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lng: 79.0882 },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { name: 'Siliguri', state: 'West Bengal', lat: 26.7271, lng: 88.3953 },
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { name: 'Vadodara', state: 'Gujarat', lat: 22.3072, lng: 73.1812 },
  { name: 'Surat', state: 'Gujarat', lat: 21.1702, lng: 72.8311 },
  { name: 'Rajkot', state: 'Gujarat', lat: 22.3039, lng: 70.8022 },
  { name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126 },
  { name: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577 },
  { name: 'Jabalpur', state: 'Madhya Pradesh', lat: 23.1815, lng: 79.9864 },
  { name: 'Gwalior', state: 'Madhya Pradesh', lat: 26.2183, lng: 78.1828 },
  { name: 'Sagar', state: 'Madhya Pradesh', lat: 23.8388, lng: 78.7378 },
  { name: 'Jhansi', state: 'Uttar Pradesh', lat: 25.4484, lng: 78.5685 },
  { name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4499, lng: 80.3319 },
  { name: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.4358, lng: 81.8463 },
  { name: 'Ayodhya', state: 'Uttar Pradesh', lat: 26.7922, lng: 82.1998 },
  { name: 'Gorakhpur', state: 'Uttar Pradesh', lat: 26.7606, lng: 83.3732 },
  { name: 'Patna', state: 'Bihar', lat: 25.5941, lng: 85.1376 },
  { name: 'Gaya', state: 'Bihar', lat: 24.7914, lng: 85.0002 },
  { name: 'Raipur', state: 'Chhattisgarh', lat: 21.2514, lng: 81.6296 },
  { name: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lng: 85.8245 },
  { name: 'Udaipur', state: 'Rajasthan', lat: 24.5854, lng: 73.7125 },
  { name: 'Jodhpur', state: 'Rajasthan', lat: 26.2389, lng: 73.0243 },
  { name: 'Ajmer', state: 'Rajasthan', lat: 26.4499, lng: 74.6399 },
  { name: 'Kota', state: 'Rajasthan', lat: 25.2138, lng: 75.8648 },
  { name: 'Bikaner', state: 'Rajasthan', lat: 28.0229, lng: 73.3119 },
  { name: 'Ambala', state: 'Haryana', lat: 30.3782, lng: 76.7767 },
  { name: 'Mandi', state: 'Himachal Pradesh', lat: 31.7087, lng: 76.932 },
  { name: 'Pathankot', state: 'Punjab', lat: 32.2643, lng: 75.6421 },
  { name: 'Jammu', state: 'Jammu & Kashmir', lat: 32.7266, lng: 74.857 },
  { name: 'Patnitop', state: 'Jammu & Kashmir', lat: 33.0815, lng: 75.3358 },
  { name: 'Kargil', state: 'Ladakh', lat: 34.5539, lng: 76.1349 },
  { name: 'Leh', state: 'Ladakh', lat: 34.1526, lng: 77.5771 },
  { name: 'Rudraprayag', state: 'Uttarakhand', lat: 30.2844, lng: 78.9811 },
  { name: 'Joshimath', state: 'Uttarakhand', lat: 30.5506, lng: 79.566 },
  { name: 'Belagavi', state: 'Karnataka', lat: 15.8497, lng: 74.4977 },
  { name: 'Hubballi', state: 'Karnataka', lat: 15.3647, lng: 75.124 },
  { name: 'Chitradurga', state: 'Karnataka', lat: 14.2251, lng: 76.398 },
  { name: 'Shivamogga', state: 'Karnataka', lat: 13.9299, lng: 75.5681 },
  { name: 'Mangaluru', state: 'Karnataka', lat: 12.9141, lng: 74.856 },
  { name: 'Mangalore', state: 'Karnataka', lat: 12.9141, lng: 74.856 },
  { name: 'Goa', state: 'Goa', lat: 15.2993, lng: 74.124 },
  { name: 'Panaji', state: 'Goa', lat: 15.4909, lng: 73.8278 },
  { name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0168, lng: 76.9558 },
  { name: 'Salem', state: 'Tamil Nadu', lat: 11.6643, lng: 78.146 },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu', lat: 10.7905, lng: 78.7047 },
  { name: 'Tirunelveli', state: 'Tamil Nadu', lat: 8.7139, lng: 77.7567 },
  { name: 'Thrissur', state: 'Kerala', lat: 10.5276, lng: 76.2144 },
  { name: 'Kozhikode', state: 'Kerala', lat: 11.2588, lng: 75.7804 },
  { name: 'Kollam', state: 'Kerala', lat: 8.8932, lng: 76.6141 },
  { name: 'Kurnool', state: 'Andhra Pradesh', lat: 15.8281, lng: 78.0373 },
  { name: 'Anantapur', state: 'Andhra Pradesh', lat: 14.6819, lng: 77.6006 },
  { name: 'Nellore', state: 'Andhra Pradesh', lat: 14.4426, lng: 79.9865 },
  { name: 'Ongole', state: 'Andhra Pradesh', lat: 15.5057, lng: 80.0499 },
  { name: 'Guntur', state: 'Andhra Pradesh', lat: 16.3067, lng: 80.4365 },
  { name: 'Rajahmundry', state: 'Andhra Pradesh', lat: 17.0005, lng: 81.804 },
  { name: 'Warangal', state: 'Telangana', lat: 17.9689, lng: 79.5941 },
  { name: 'Nizamabad', state: 'Telangana', lat: 18.6725, lng: 78.0941 },
  { name: 'Adilabad', state: 'Telangana', lat: 19.6641, lng: 78.532 },
];

export const ALL_TRANSIT_HUBS: TransitHub[] = [
  ...pickupCities.map((c) => ({
    name: c.name,
    state: c.state,
    lat: c.latitude,
    lng: c.longitude,
  })),
  ...EXTRA_CITY_HUBS,
];

function normalizeLabel(label: string): string {
  return label.trim().toLowerCase();
}

export function hasValidCoordinates(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    !(lat === 0 && lng === 0) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function estimateDrivingHours(
  roadDistanceKm: number,
  isMountainRoute = false
): number {
  if (roadDistanceKm <= 0) return 0;
  let avgSpeedKmh = 50;
  if (isMountainRoute) {
    avgSpeedKmh = 34;
  } else if (roadDistanceKm <= 60) {
    avgSpeedKmh = 38;
  } else if (roadDistanceKm <= 200) {
    avgSpeedKmh = 46;
  } else if (roadDistanceKm <= 450) {
    avgSpeedKmh = 52;
  } else {
    avgSpeedKmh = 55;
  }
  return Math.max(0.1, Math.round((roadDistanceKm / avgSpeedKmh) * 10) / 10);
}

export function inferCoordinatesForCustomCity(cityName: string): {
  lat: number;
  lng: number;
  isFound: boolean;
} {
  const normalized = normalizeLabel(cityName);
  if (!normalized) {
    return { lat: 0, lng: 0, isFound: false };
  }

  const exactHub = ALL_TRANSIT_HUBS.find((h) => normalizeLabel(h.name) === normalized);
  if (exactHub) {
    return { lat: exactHub.lat, lng: exactHub.lng, isFound: true };
  }

  const partialHub = ALL_TRANSIT_HUBS.find((h) =>
    normalized.includes(normalizeLabel(h.name))
  );
  if (partialHub) {
    return { lat: partialHub.lat, lng: partialHub.lng, isFound: true };
  }

  const matchedDest = allDestinations.find(
    (d) =>
      normalizeLabel(d.name) === normalized ||
      normalized.includes(normalizeLabel(d.name))
  );
  if (matchedDest && hasValidCoordinates(matchedDest.latitude, matchedDest.longitude)) {
    return { lat: matchedDest.latitude, lng: matchedDest.longitude, isFound: true };
  }

  // Never invent fallback coordinates for unknown custom cities
  return { lat: 0, lng: 0, isFound: false };
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

interface GraphEdge {
  to: string;
  distanceKm: number;
  hours: number;
}

let cachedGraph: Map<string, GraphEdge[]> | null = null;

function addBidirectionalEdge(
  graph: Map<string, GraphEdge[]>,
  a: string,
  b: string,
  distanceKm: number,
  hours: number
): void {
  const aNorm = normalizeLabel(a);
  const bNorm = normalizeLabel(b);
  if (!aNorm || !bNorm || aNorm === bNorm || distanceKm <= 0) return;

  const listA = graph.get(aNorm) || [];
  if (!listA.some((e) => e.to === bNorm)) {
    listA.push({ to: bNorm, distanceKm, hours });
    graph.set(aNorm, listA);
  }

  const listB = graph.get(bNorm) || [];
  if (!listB.some((e) => e.to === aNorm)) {
    listB.push({ to: aNorm, distanceKm, hours });
    graph.set(bNorm, listB);
  }
}

function getRoadGraph(): Map<string, GraphEdge[]> {
  if (cachedGraph) return cachedGraph;
  const graph = new Map<string, GraphEdge[]>();

  for (const r of knownRouteDistances) {
    addBidirectionalEdge(graph, r.source, r.destination, r.roadDistanceKm, r.estimatedTravelHours);
  }

  for (const dest of allDestinations) {
    for (const cd of dest.popularCityDistances) {
      addBidirectionalEdge(
        graph,
        dest.name,
        cd.city,
        cd.distanceKm,
        estimateDrivingHours(cd.distanceKm, Boolean(dest.isHillStation))
      );
    }
  }

  cachedGraph = graph;
  return graph;
}

function findShortestGraphPath(
  fromNorm: string,
  toNorm: string,
  maxAllowedDistanceKm: number
): { distanceKm: number; hours: number } | null {
  const graph = getRoadGraph();
  if (!graph.has(fromNorm) || !graph.has(toNorm)) return null;

  const dist = new Map<string, number>();
  const hoursMap = new Map<string, number>();
  const visited = new Set<string>();
  dist.set(fromNorm, 0);
  hoursMap.set(fromNorm, 0);

  while (true) {
    let current: string | null = null;
    let bestDist = Infinity;
    for (const [node, d] of dist.entries()) {
      if (!visited.has(node) && d < bestDist) {
        bestDist = d;
        current = node;
      }
    }

    if (!current || bestDist > maxAllowedDistanceKm) break;
    if (current === toNorm) {
      return {
        distanceKm: Math.round(bestDist),
        hours: Math.round((hoursMap.get(toNorm) || 0) * 10) / 10,
      };
    }

    visited.add(current);
    const curHours = hoursMap.get(current) || 0;
    for (const edge of graph.get(current) || []) {
      if (visited.has(edge.to)) continue;
      const alt = bestDist + edge.distanceKm;
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt);
        hoursMap.set(edge.to, curHours + edge.hours);
      }
    }
  }

  return null;
}

export function getSegmentDistance(
  fromName: string,
  fromLat: number,
  fromLng: number,
  toName: string,
  toLat: number,
  toLng: number,
  roadMultiplier = 1.28
): LegDistance {
  const fromNorm = normalizeLabel(fromName);
  const toNorm = normalizeLabel(toName);

  if (fromNorm === toNorm) {
    return {
      fromName,
      toName,
      distanceKm: 0,
      estimatedHours: 0,
      isDatasetMatch: true,
      isRouteAvailable: true,
    };
  }

  const matched = knownRouteDistances.find(
    (r) =>
      (normalizeLabel(r.source) === fromNorm && normalizeLabel(r.destination) === toNorm) ||
      (normalizeLabel(r.source) === toNorm && normalizeLabel(r.destination) === fromNorm)
  );

  if (matched) {
    return {
      fromName,
      toName,
      distanceKm: matched.roadDistanceKm,
      estimatedHours: matched.estimatedTravelHours,
      isDatasetMatch: true,
      isRouteAvailable: true,
    };
  }

  // Check direct edge from destination popularCityDistances
  const graph = getRoadGraph();
  const directEdge = (graph.get(fromNorm) || []).find((e) => e.to === toNorm);
  if (directEdge) {
    return {
      fromName,
      toName,
      distanceKm: directEdge.distanceKm,
      estimatedHours: directEdge.hours,
      isDatasetMatch: true,
      isRouteAvailable: true,
    };
  }

  const coordsValid = hasValidCoordinates(fromLat, fromLng) && hasValidCoordinates(toLat, toLng);
  if (!coordsValid) {
    // Allow multi-hop curated graph resolution even if custom point lacked coordinates, if it's in the graph
    const graphOnly = findShortestGraphPath(fromNorm, toNorm, 4000);
    if (graphOnly) {
      return {
        fromName,
        toName,
        distanceKm: graphOnly.distanceKm,
        estimatedHours: graphOnly.hours,
        isDatasetMatch: true,
        isRouteAvailable: true,
      };
    }

    return {
      fromName,
      toName,
      distanceKm: 0,
      estimatedHours: 0,
      isDatasetMatch: false,
      isRouteAvailable: false,
      unavailableReason: `Route coordinates unavailable for "${!hasValidCoordinates(fromLat, fromLng) ? fromName : toName}".`,
    };
  }

  const straightKm = haversineDistanceKm(fromLat, fromLng, toLat, toLng);
  const maxReasonableGraphKm = Math.max(30, straightKm * 1.65);
  const graphPath = findShortestGraphPath(fromNorm, toNorm, maxReasonableGraphKm);
  if (graphPath && graphPath.distanceKm >= straightKm * 0.95) {
    return {
      fromName,
      toName,
      distanceKm: graphPath.distanceKm,
      estimatedHours: graphPath.hours,
      isDatasetMatch: true,
      isRouteAvailable: true,
    };
  }

  // Never use straight-line distance (1.0x) as road distance
  const effectiveMultiplier = Math.max(1.2, roadMultiplier);
  const estimatedRoadKm =
    straightKm < 1 ? 0 : Math.max(5, Math.round(straightKm * effectiveMultiplier));
  const estimatedHours = estimateDrivingHours(estimatedRoadKm, effectiveMultiplier >= 1.38);

  return {
    fromName,
    toName,
    distanceKm: estimatedRoadKm,
    estimatedHours,
    isDatasetMatch: false,
    isRouteAvailable: true,
  };
}

export function resolvePickupPoint(config: TripConfig): {
  name: string;
  lat: number;
  lng: number;
  hasCoordinates: boolean;
  hub?: PickupCity;
} {
  if (config.useCustomPickup && config.customPickupName.trim().length > 0) {
    const trimmed = config.customPickupName.trim();
    const inferred = inferCoordinatesForCustomCity(trimmed);
    const lat = hasValidCoordinates(config.customPickupLat, config.customPickupLng)
      ? config.customPickupLat
      : inferred.lat;
    const lng = hasValidCoordinates(config.customPickupLat, config.customPickupLng)
      ? config.customPickupLng
      : inferred.lng;
    return {
      name: trimmed,
      lat,
      lng,
      hasCoordinates: hasValidCoordinates(lat, lng),
    };
  }

  const hub = pickupCities.find((c) => c.id === config.pickupCityId) || pickupCities[0];
  return {
    name: hub.name,
    lat: hub.latitude,
    lng: hub.longitude,
    hasCoordinates: true,
    hub,
  };
}

export function findIntermediateTransitStops(
  from: { name: string; lat: number; lng: number },
  to: { name: string; lat: number; lng: number },
  numSegments: number
): TransitHub[] {
  if (
    numSegments <= 1 ||
    !hasValidCoordinates(from.lat, from.lng) ||
    !hasValidCoordinates(to.lat, to.lng)
  ) {
    return [];
  }

  const totalStraight = haversineDistanceKm(from.lat, from.lng, to.lat, to.lng);
  if (totalStraight < 60) return [];

  const fromNorm = normalizeLabel(from.name);
  const toNorm = normalizeLabel(to.name);
  const chosen: TransitHub[] = [];
  const usedNames = new Set<string>([fromNorm, toNorm]);

  // Deduplicate hubs by normalized name
  const uniqueHubs: TransitHub[] = [];
  const seenHubNames = new Set<string>();
  for (const h of ALL_TRANSIT_HUBS) {
    const n = normalizeLabel(h.name);
    if (!seenHubNames.has(n) && n !== 'mangalore') {
      seenHubNames.add(n);
      uniqueHubs.push(h);
    }
  }

  for (let i = 1; i < numSegments; i++) {
    const targetFraction = i / numSegments;
    const targetLat = from.lat + (to.lat - from.lat) * targetFraction;
    const targetLng = from.lng + (to.lng - from.lng) * targetFraction;

    let bestHub: TransitHub | null = null;
    let bestScore = Infinity;

    for (const hub of uniqueHubs) {
      const hNorm = normalizeLabel(hub.name);
      if (usedNames.has(hNorm)) continue;

      const dFrom = haversineDistanceKm(from.lat, from.lng, hub.lat, hub.lng);
      const dTo = haversineDistanceKm(hub.lat, hub.lng, to.lat, to.lng);
      if (dFrom < 25 || dTo < 25) continue;

      // Ensure hub lies reasonably along the corridor without a huge detour
      const detourRatio = (dFrom + dTo) / totalStraight;
      if (detourRatio > 1.38) continue;

      // Ensure forward progress after previous chosen stop
      if (chosen.length > 0) {
        const prev = chosen[chosen.length - 1];
        const prevToDest = haversineDistanceKm(prev.lat, prev.lng, to.lat, to.lng);
        if (dTo >= prevToDest - 20) continue;
      }

      const distToTarget = haversineDistanceKm(targetLat, targetLng, hub.lat, hub.lng);
      const score = distToTarget + (detourRatio - 1) * 180;
      if (score < bestScore) {
        bestScore = score;
        bestHub = hub;
      }
    }

    if (bestHub) {
      usedNames.add(normalizeLabel(bestHub.name));
      chosen.push(bestHub);
    } else {
      chosen.push({
        name: `Highway Stopover ${i} (en route to ${to.name})`,
        state: '',
        lat: targetLat,
        lng: targetLng,
      });
    }
  }

  return chosen;
}

export function calculateTripLegs(
  config: TripConfig,
  destinations: Destination[]
): { legs: LegDistance[]; totalDistanceKm: number } {
  if (destinations.length === 0) {
    return { legs: [], totalDistanceKm: 0 };
  }

  const pickup = resolvePickupPoint(config);
  const legs: LegDistance[] = [];
  let prevName = pickup.name;
  let prevLat = pickup.lat;
  let prevLng = pickup.lng;

  for (const dest of destinations) {
    const leg = getSegmentDistance(
      prevName,
      prevLat,
      prevLng,
      dest.name,
      dest.latitude,
      dest.longitude,
      config.roadMultiplier
    );
    legs.push(leg);
    prevName = dest.name;
    prevLat = dest.latitude;
    prevLng = dest.longitude;
  }

  if (config.roundTrip) {
    const returnLeg = getSegmentDistance(
      prevName,
      prevLat,
      prevLng,
      pickup.name,
      pickup.lat,
      pickup.lng,
      config.roadMultiplier
    );
    legs.push(returnLeg);
  }

  const totalDistanceKm = legs.reduce((sum, l) => sum + l.distanceKm, 0);
  return { legs, totalDistanceKm };
}
