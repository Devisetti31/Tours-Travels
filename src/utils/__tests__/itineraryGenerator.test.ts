import test from 'node:test';
import assert from 'node:assert/strict';
import { allDestinations } from '../../data/destinations';
import { tourPackages } from '../../data/packages';
import { Destination, TripConfig } from '../../types/travel';
import {
  calculateTripLegs,
  getSegmentDistance,
  haversineDistanceKm,
  inferCoordinatesForCustomCity,
} from '../distanceCalculator';
import {
  generateItineraryWithReport,
  generateSmartItinerary,
} from '../itineraryGenerator';
import { validateItinerary } from '../itineraryValidator';
import { computeDaysAndNights } from '../priceCalculator';
import { buildValidatedTripSummary } from '../tripSummary';
import { buildTripPdfDocument } from '../pdfGenerator';
import {
  formatDisplayDate,
  getDestinationCity,
  resolveValidatedTripTitle,
} from '../destinationMeta';

function byIds(ids: string[]): Destination[] {
  return ids.map((id) => {
    const found = allDestinations.find((d) => d.id === id);
    assert.ok(found, `Missing destination ${id}`);
    return found;
  });
}

function makeConfig(overrides: Partial<TripConfig> = {}): TripConfig {
  return {
    id: 'test-trip',
    title: 'Test Trip',
    regionFilter: 'Both North and South India',
    pickupCityId: 'delhi',
    customPickupName: '',
    customPickupLat: 0,
    customPickupLng: 0,
    useCustomPickup: false,
    selectedDestinationIds: ['taj-mahal-agra', 'amer-fort-jaipur'],
    startDate: '2026-11-01',
    endDate: '2026-11-04',
    roundTrip: true,
    travelers: { adults: 2, children: 0, seniorCitizens: 0, infants: 0 },
    vehicleId: 'sedan',
    hotelId: 'standard-hotel',
    mealPlan: 'Breakfast + Lunch',
    dietaryPreference: 'Vegetarian',
    customFoodNote: '',
    selectedAddonIds: [],
    contingencyPercent: 5,
    taxPercent: 5,
    roadMultiplier: 1.28,
    maxDailyDrivingHours: 8,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

// =========================================================================
// Section 9 Scenarios 1-6: Date Validation & Calculations
// =========================================================================

test('Scenario 1: 2026-12-31 to 2027-01-09 yields 10 Days / 9 Nights and exact 10 consecutive dates', () => {
  const { days, nights, isValidDateRange } = computeDaysAndNights('2026-12-31', '2027-01-09');
  assert.equal(isValidDateRange, true);
  assert.equal(days, 10);
  assert.equal(nights, 9);

  const dests = byIds(['taj-mahal-agra', 'amer-fort-jaipur', 'mehrangarh-fort-jodhpur']);
  const config = makeConfig({
    startDate: '2026-12-31',
    endDate: '2027-01-09',
    selectedDestinationIds: dests.map((d) => d.id),
  });
  const itinerary = generateSmartItinerary(config, dests);
  assert.equal(itinerary.length, 10);
  assert.deepEqual(
    itinerary.map((d) => d.dateIso),
    [
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
      '2027-01-04',
      '2027-01-05',
      '2027-01-06',
      '2027-01-07',
      '2027-01-08',
      '2027-01-09',
    ]
  );
  assert.equal(itinerary[0].dateLabel, 'Thu, 31 December 2026');
  assert.equal(itinerary[1].dateLabel, 'Fri, 1 January 2027');
  assert.equal(itinerary[9].dateLabel, 'Sat, 9 January 2027');
});

test('Scenario 2: 2027-01-01 to 2027-01-05 yields 5 Days / 4 Nights', () => {
  const { days, nights, isValidDateRange } = computeDaysAndNights('2027-01-01', '2027-01-05');
  assert.equal(isValidDateRange, true);
  assert.equal(days, 5);
  assert.equal(nights, 4);
});

test('Scenario 3: Leap year 2028-02-28 to 2028-03-02 yields 4 Days / 3 Nights including 29 Feb', () => {
  const { days, nights, isValidDateRange } = computeDaysAndNights('2028-02-28', '2028-03-02');
  assert.equal(isValidDateRange, true);
  assert.equal(days, 4);
  assert.equal(nights, 3);

  const dests = byIds(['taj-mahal-agra', 'amer-fort-jaipur']);
  const config = makeConfig({ startDate: '2028-02-28', endDate: '2028-03-02' });
  const itinerary = generateSmartItinerary(config, dests);
  assert.equal(itinerary.length, 4);
  assert.deepEqual(
    itinerary.map((d) => d.dateIso),
    ['2028-02-28', '2028-02-29', '2028-03-01', '2028-03-02']
  );
});

test('Scenario 4: 2026-12-30 to 2027-01-02 yields 4 Days / 3 Nights', () => {
  const { days, nights, isValidDateRange } = computeDaysAndNights('2026-12-30', '2027-01-02');
  assert.equal(isValidDateRange, true);
  assert.equal(days, 4);
  assert.equal(nights, 3);
});

test('Scenario 5: Identical start and end date yields 1 Day / 0 Nights', () => {
  const { days, nights, isValidDateRange } = computeDaysAndNights('2026-12-01', '2026-12-01');
  assert.equal(isValidDateRange, true);
  assert.equal(days, 1);
  assert.equal(nights, 0);

  const dests = byIds(['yadadri-temple-telangana']);
  const config = makeConfig({
    pickupCityId: 'hyderabad',
    selectedDestinationIds: ['yadadri-temple-telangana'],
    startDate: '2026-12-01',
    endDate: '2026-12-01',
  });
  const summary = buildValidatedTripSummary(config, dests);
  assert.equal(summary.itinerary.length, 1);
  assert.equal(summary.accommodationNights, 0);
  assert.equal(summary.breakdown.roomsRequired, 0);
  assert.equal(summary.breakdown.accommodationCost, 0);
});

test('Scenario 6: End date earlier than start date returns validation error and no itinerary', () => {
  const { isValidDateRange, errorMessage } = computeDaysAndNights('2027-01-09', '2026-12-31');
  assert.equal(isValidDateRange, false);
  assert.ok(errorMessage);

  const dests = byIds(['taj-mahal-agra']);
  const config = makeConfig({ startDate: '2027-01-09', endDate: '2026-12-31' });
  const summary = buildValidatedTripSummary(config, dests);
  assert.equal(summary.itinerary.length, 0);
});

// =========================================================================
// Section 2, 3, 4, 5, 6, 7, 8 & Scenario 7-10: Itinerary, City Names, PDF
// =========================================================================

test('Large Pan-India 8,000+ km route across 10 selected days NEVER expands to 28 days, keeps exact 10 days, city overnight names, and emits feasibility warning', () => {
  const destIds = [
    'agra-fort-agra',
    'city-palace-jaipur',
    'mehrangarh-fort-jodhpur',
    'jaisalmer-fort-rajasthan',
    'hampi-karnataka',
    'mysore-palace-karnataka',
    'munnar-kerala',
    'alleppey-backwaters-kerala',
    'kashi-vishwanath-varanasi',
  ];
  const dests = byIds(destIds);
  const config = makeConfig({
    title: 'Golden Triangle Discovery', // Intentionally mismatched default title!
    pickupCityId: 'delhi',
    selectedDestinationIds: destIds,
    startDate: '2026-12-31',
    endDate: '2027-01-09',
    roundTrip: true,
    travelers: { adults: 20, children: 0, seniorCitizens: 0, infants: 0 },
    maxDailyDrivingHours: 8,
  });

  const summary = buildValidatedTripSummary(config, dests);

  // Exact 10 days / 9 nights
  assert.equal(summary.itinerary.length, 10);
  assert.equal(summary.breakdown.days, 10);
  assert.equal(summary.breakdown.nights, 9);
  assert.equal(summary.accommodationNights, 9);
  assert.equal(summary.itinerary[0].dateIso, '2026-12-31');
  assert.equal(summary.itinerary[9].dateIso, '2027-01-09');

  // Tour title validated: NOT Golden Triangle!
  assert.ok(!/golden\s+triangle/i.test(summary.validatedTitle));
  assert.ok(summary.titleAdjusted);

  // Structural validation passes (dates, routes, city names, no duplicate attractions)
  assert.equal(
    summary.validation.isValid,
    true,
    JSON.stringify(summary.validation.issues)
  );
  // Feasibility warning must be emitted because 10 days is too short for 8,000+ km
  assert.equal(summary.isFeasible, false);
  assert.ok(summary.feasibilityWarning);
  assert.ok(summary.recommendedDaysNeeded > 10);

  // Sum of daily distances equals breakdown.totalDistanceKm exactly
  const dailySum = summary.itinerary.reduce((s, d) => s + d.travelDistanceKm, 0);
  assert.equal(dailySum, summary.breakdown.totalDistanceKm);

  // No monument names used as hotelLocation or overnightLocation
  const forbiddenMonuments = ['Agra Fort', 'City Palace', 'Jaisalmer Fort', 'Mehrangarh Fort'];
  for (const day of summary.itinerary) {
    assert.ok(!forbiddenMonuments.includes(day.hotelLocation), `Monument used as hotelLocation: ${day.hotelLocation}`);
    assert.ok(!forbiddenMonuments.includes(day.overnightLocation), `Monument used as overnightLocation: ${day.overnightLocation}`);
  }

  // Verify generated PDF matches summary 100%
  const pdfDoc = buildTripPdfDocument(config, dests);
  const rawPdf = pdfDoc.output();
  assert.equal(rawPdf.includes('31-12-2026 to 09-01-2027 \\(10 Days / 9 Nights\\)'), true);
  assert.equal(rawPdf.includes(`${summary.breakdown.roomsRequired} room\\(s\\) x 9 night\\(s\\)`), true);
  assert.equal(rawPdf.includes(`INR ${summary.breakdown.totalEstimatedPrice.toLocaleString('en-IN')}`), true);
  assert.equal(rawPdf.includes('Day 1 \\(Thu, 31 December 2026\\)'), true);
  assert.equal(rawPdf.includes('Day 10 \\(Sat, 9 January 2027\\)'), true);
  assert.equal(rawPdf.includes('Day 11'), false);
  assert.equal(rawPdf.includes('Day 28'), false);
  assert.equal(rawPdf.includes('( D a y'), false);
  assert.equal(rawPdf.includes('!’'), false);
  assert.equal(rawPdf.includes('/F14'), true);
});

test('Destination city mapping translates monument names to actual city names', () => {
  const [agraFort, cityPalace, jaisalmerFort, mehrangarhFort] = byIds([
    'agra-fort-agra',
    'city-palace-jaipur',
    'jaisalmer-fort-rajasthan',
    'mehrangarh-fort-jodhpur',
  ]);
  assert.equal(getDestinationCity(agraFort), 'Agra');
  assert.equal(getDestinationCity(cityPalace), 'Jaipur');
  assert.equal(getDestinationCity(jaisalmerFort), 'Jaisalmer');
  assert.equal(getDestinationCity(mehrangarhFort), 'Jodhpur');
});

test('Title validation keeps Golden Triangle for Delhi/Agra/Jaipur and rejects it for multi-region trips', () => {
  const gtDests = byIds(['taj-mahal-agra', 'amer-fort-jaipur']);
  const gtConfig = makeConfig({ title: 'Golden Triangle Discovery', pickupCityId: 'delhi' });
  const gtRes = resolveValidatedTripTitle(gtConfig, 'Delhi', gtDests);
  assert.equal(gtRes.titleAdjusted, false);
  assert.equal(gtRes.title, 'Golden Triangle Discovery');

  const southDests = byIds(['munnar-kerala', 'alleppey-backwaters-kerala']);
  const badRes = resolveValidatedTripTitle(gtConfig, 'Kochi', southDests);
  assert.equal(badRes.titleAdjusted, true);
  assert.ok(!/golden\s+triangle/i.test(badRes.title));
});

test('Scenario 7 & 8: Changing dates updates itinerary, accommodation, pricing, and generated PDF cleanly with zero stale data', () => {
  const dests = byIds(['taj-mahal-agra', 'amer-fort-jaipur']);
  const config1 = makeConfig({
    title: 'Golden Triangle Discovery',
    startDate: '2026-12-31',
    endDate: '2027-01-03', // 4D/3N
  });
  const summary1 = buildValidatedTripSummary(config1, dests);
  assert.equal(summary1.itinerary.length, 4);
  assert.equal(summary1.breakdown.nights, 3);

  const config2 = makeConfig({
    title: 'Golden Triangle Discovery',
    startDate: '2027-01-10',
    endDate: '2027-01-15', // 6D/5N
  });
  const summary2 = buildValidatedTripSummary(config2, dests);
  assert.equal(summary2.itinerary.length, 6);
  assert.equal(summary2.breakdown.nights, 5);
  assert.ok(summary2.breakdown.totalEstimatedPrice > summary1.breakdown.totalEstimatedPrice);

  // Build PDF for config2 and verify stream contents
  const pdfDoc = buildTripPdfDocument(config2, dests);
  const rawPdf = pdfDoc.output();

  // Verify zero UTF-16BE spaced/corrupted text and zero corrupted arrow sequence '!’'
  assert.equal(rawPdf.includes('( D a y'), false, 'PDF contains UTF-16BE wide letter spacing');
  assert.equal(rawPdf.includes('!’'), false, 'PDF contains corrupted arrow bytes');
  assert.equal(rawPdf.includes('10-01-2027 to 15-01-2027 \\(6 Days / 5 Nights\\)'), true);
  assert.equal(rawPdf.includes('31-12-2026'), false, 'PDF retained stale previous dates');
  assert.equal(rawPdf.includes('Day 6 \\(Fri, 15 January 2027\\)'), true);
  assert.equal(rawPdf.includes('Day 7'), false);
});

test('Scenario 9 & 10: Changing destinations recalculates distance/pricing and multiple PDFs stay isolated', () => {
  const destsA = byIds(['taj-mahal-agra']);
  const configA = makeConfig({
    selectedDestinationIds: ['taj-mahal-agra'],
    startDate: '2026-12-31',
    endDate: '2027-01-01',
  });
  const destsB = byIds(['munnar-kerala', 'alleppey-backwaters-kerala']);
  const configB = makeConfig({
    title: 'Golden Triangle Discovery',
    pickupCityId: 'kochi',
    selectedDestinationIds: ['munnar-kerala', 'alleppey-backwaters-kerala'],
    startDate: '2027-02-01',
    endDate: '2027-02-04',
  });

  const pdfA = buildTripPdfDocument(configA, destsA).output();
  const pdfB = buildTripPdfDocument(configB, destsB).output();

  assert.equal(pdfA.includes('Agra'), true);
  assert.equal(pdfA.includes('Munnar'), false);
  assert.equal(pdfB.includes('Munnar'), true);
  assert.equal(pdfB.includes('Alleppey'), true);
  assert.equal(pdfB.includes('Taj Mahal'), false);
  assert.equal(pdfB.includes('Golden Triangle'), false);
  assert.equal(pdfB.includes('01-02-2027 to 04-02-2027 \\(4 Days / 3 Nights\\)'), true);
});

test('Golden Triangle 5D/4N keeps strict route continuity, city hotel names, and zero city mixing', () => {
  const destIds = [
    'red-fort-delhi',
    'taj-mahal-agra',
    'fatehpur-sikri-up',
    'amer-fort-jaipur',
    'hawa-mahal-jaipur',
  ];
  const dests = byIds(destIds);
  const config = makeConfig({
    pickupCityId: 'delhi',
    selectedDestinationIds: destIds,
    startDate: '2026-11-01',
    endDate: '2026-11-05',
    roundTrip: true,
  });

  const itinerary = generateSmartItinerary(config, dests);
  assert.equal(itinerary.length, 5);

  const validation = validateItinerary(itinerary, dests, {
    maxDailyDrivingHours: 8,
    expectedDays: 5,
    startDate: '2026-11-01',
    endDate: '2026-11-05',
  });
  assert.equal(validation.isValid, true, JSON.stringify(validation.issues));

  for (let i = 1; i < itinerary.length; i++) {
    assert.equal(itinerary[i].departureLocation, itinerary[i - 1].arrivalLocation);
  }
  assert.equal(itinerary[0].departureLocation, 'Delhi');
  assert.equal(itinerary[itinerary.length - 1].arrivalLocation, 'Delhi');
});

test('Long-distance trip with sufficient calendar days schedules intermediate city stopovers', () => {
  const dests = byIds(['pangong-lake-ladakh']);
  const config = makeConfig({
    pickupCityId: 'srinagar',
    selectedDestinationIds: ['pangong-lake-ladakh'],
    startDate: '2026-06-10',
    endDate: '2026-06-14', // 5 days: enough for 2-day outbound + sightseeing + 2-day return
    roundTrip: true,
    maxDailyDrivingHours: 8,
  });

  const report = generateItineraryWithReport(config, dests);
  assert.equal(report.itinerary.length, 5);
  assert.equal(report.validation.isValid, true, JSON.stringify(report.validation.issues));
  assert.equal(report.isFeasible, true);

  const transitStopDays = report.itinerary.filter((d) => d.isTransitOnlyDay);
  assert.ok(transitStopDays.length >= 2);
  for (const td of transitStopDays) {
    assert.equal(td.sightseeingActivities.length, 0);
    assert.ok(td.estimatedHours <= 8);
  }
});

test('Explicit duplicate destination selected by user is permitted without failing validation', () => {
  const dests = byIds(['taj-mahal-agra', 'amer-fort-jaipur', 'taj-mahal-agra']);
  const config = makeConfig({
    pickupCityId: 'delhi',
    selectedDestinationIds: ['taj-mahal-agra', 'amer-fort-jaipur', 'taj-mahal-agra'],
    startDate: '2026-11-01',
    endDate: '2026-11-04',
    roundTrip: true,
  });

  const itinerary = generateSmartItinerary(config, dests);
  assert.equal(itinerary.length, 4);
  const validation = validateItinerary(itinerary, dests, {
    maxDailyDrivingHours: 8,
    expectedDays: 4,
  });
  assert.equal(validation.isValid, true, JSON.stringify(validation.issues));
  const tajVisits = itinerary.filter((d) => d.sightseeingActivities.includes('Taj Mahal'));
  assert.equal(tajVisits.length, 2);
});

test('Geographical validation: never uses straight-line distance and handles unknown custom city gracefully', () => {
  const hawa = byIds(['hawa-mahal-jaipur'])[0];
  const seg = getSegmentDistance('Hawa Mahal', hawa.latitude, hawa.longitude, 'Delhi', 28.6139, 77.209);
  assert.equal(seg.isDatasetMatch, true);
  assert.equal(seg.distanceKm, 280);
  assert.equal(seg.isRouteAvailable, true);

  const hampi = byIds(['hampi-karnataka'])[0];
  const munnar = byIds(['munnar-kerala'])[0];
  const straight = haversineDistanceKm(hampi.latitude, hampi.longitude, munnar.latitude, munnar.longitude);
  const roadSeg = getSegmentDistance(hampi.name, hampi.latitude, hampi.longitude, munnar.name, munnar.latitude, munnar.longitude, 1.0);
  assert.ok(roadSeg.distanceKm >= Math.round(straight * 1.2));

  const unknown = inferCoordinatesForCustomCity('AtlantisNonExistentTown');
  assert.equal(unknown.isFound, false);

  const badConfig = makeConfig({
    useCustomPickup: true,
    customPickupName: 'AtlantisNonExistentTown',
    customPickupLat: 0,
    customPickupLng: 0,
    selectedDestinationIds: ['taj-mahal-agra'],
    startDate: '2026-11-01',
    endDate: '2026-11-02',
  });
  const legs = calculateTripLegs(badConfig, byIds(['taj-mahal-agra']));
  assert.equal(legs.legs[0].isRouteAvailable, false);
});

test('All curated tourPackages generate structurally valid itineraries matching their exact days/nights', () => {
  for (const pkg of tourPackages) {
    const dests = byIds(pkg.destinationIds);
    const start = '2026-11-01';
    const endDateObj = new Date(Date.UTC(2026, 10, 1 + Math.max(0, pkg.nights)));
    const end = `${endDateObj.getUTCFullYear()}-${String(endDateObj.getUTCMonth() + 1).padStart(2, '0')}-${String(endDateObj.getUTCDate()).padStart(2, '0')}`;

    const config = makeConfig({
      id: pkg.id,
      title: pkg.name,
      pickupCityId: pkg.pickupCityId,
      selectedDestinationIds: pkg.destinationIds,
      startDate: start,
      endDate: end,
      roundTrip: true,
      maxDailyDrivingHours: 8,
    });

    const summary = buildValidatedTripSummary(config, dests);
    assert.equal(
      summary.itinerary.length,
      pkg.days,
      `Package ${pkg.id} itinerary length ${summary.itinerary.length} !== pkg.days ${pkg.days}`
    );
    assert.equal(
      summary.validation.isValid,
      true,
      `Package ${pkg.id} failed structural validation: ${JSON.stringify(summary.validation.issues)}`
    );
    assert.equal(formatDisplayDate(start), '01-11-2026');
  }
});

test('validateItinerary detects monument hotel names, date mismatches, route discontinuities, and duplicates', () => {
  const dests = byIds(['agra-fort-agra', 'city-palace-jaipur']);
  const config = makeConfig({
    selectedDestinationIds: ['agra-fort-agra', 'city-palace-jaipur'],
    startDate: '2026-11-01',
    endDate: '2026-11-03',
  });
  const itinerary = generateSmartItinerary(config, dests);

  const tampered = itinerary.map((d) => ({ ...d, sightseeingActivities: [...d.sightseeingActivities] }));
  tampered[0].routeTitle = 'Delhi → Jaipur';
  tampered[0].hotelLocation = 'Agra Fort'; // Monument instead of city!
  tampered[1].departureLocation = 'Jaipur'; // Discontinuity from Agra
  tampered[1].sightseeingActivities.push('Agra Fort'); // Wrong city
  tampered[1].dateIso = '2026-11-05';
  tampered[2].dateIso = '2026-11-06'; // Ends past endDate -> DATE_RANGE_MISMATCH

  const result = validateItinerary(tampered, dests, {
    maxDailyDrivingHours: 8,
    expectedDays: 3,
    startDate: '2026-11-01',
    endDate: '2026-11-03',
  });
  assert.equal(result.isValid, false);
  const codes = new Set(result.issues.map((i) => i.code));
  assert.ok(codes.has('ROUTE_HEADING_MISMATCH'));
  assert.ok(codes.has('MONUMENT_AS_HOTEL_LOCATION'));
  assert.ok(codes.has('ROUTE_DISCONTINUITY'));
  assert.ok(codes.has('INVALID_ATTRACTION_DESTINATION'));
  assert.ok(codes.has('INVALID_DATE_SEQUENCE'));
  assert.ok(codes.has('DATE_RANGE_MISMATCH'));
});
