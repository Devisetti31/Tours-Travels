import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  CheckCircle2,
  Download,
  Minus,
  Plus,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { useTripCalculator } from '../hooks/useTripCalculator';
import { pickupCities } from '../data/routeDistances';
import { sightseeingAddons } from '../data/sightseeingExpenses';
import { inferCoordinatesForCustomCity, resolvePickupPoint } from '../utils/distanceCalculator';
import { downloadTripPdf, buildWhatsAppShareUrl } from '../utils/pdfGenerator';
import { formatINR } from '../utils/priceCalculator';
import { DestinationSelector } from '../components/DestinationSelector';
import { VehicleSelector } from '../components/VehicleSelector';
import { HotelSelector } from '../components/HotelSelector';
import { FoodSelector } from '../components/FoodSelector';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { ItineraryCard } from '../components/ItineraryCard';
import { TravelerCounts } from '../types/travel';

export const CustomizeTrip: React.FC = () => {
  const navigate = useNavigate();
  const {
    tripConfig,
    updateTripConfig,
    resetTripConfig,
    addDestination,
    removeDestination,
    moveDestination,
    saveCurrentTrip,
    destinationsCatalog,
  } = useTrip();

  const {
    selectedDestinations,
    dateValidation,
    breakdown,
    itinerary,
    validatedTitle,
    titleWarning,
    feasibilityWarning,
    recommendedDaysNeeded,
    startDateDisplay,
    endDateDisplay,
    selectedVehicle,
    recommendedVehicle,
    selectedHotel,
  } = useTripCalculator();

  const [pickupSearch, setPickupSearch] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const filteredPickupCities = useMemo(() => {
    const q = pickupSearch.trim().toLowerCase();
    return pickupCities.filter((c) =>
      !q
        ? true
        : c.name.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
    );
  }, [pickupSearch]);

  const pickupPoint = resolvePickupPoint(tripConfig);

  const updateTravelerCount = (field: keyof TravelerCounts, delta: number) => {
    const current = tripConfig.travelers[field];
    const minVal = field === 'adults' ? 1 : 0;
    const nextVal = Math.max(minVal, Math.min(30, current + delta));
    updateTripConfig({
      travelers: {
        ...tripConfig.travelers,
        [field]: nextVal,
      },
    });
  };

  const toggleAddon = (addonId: string) => {
    const exists = tripConfig.selectedAddonIds.includes(addonId);
    updateTripConfig({
      selectedAddonIds: exists
        ? tripConfig.selectedAddonIds.filter((id) => id !== addonId)
        : [...tripConfig.selectedAddonIds, addonId],
    });
  };

  const handleSaveTrip = () => {
    const saved = saveCurrentTrip(validatedTitle);
    setSavedNotice(`Saved "${saved.title}" to My Trips.`);
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handleExportPdf = () => {
    if (!dateValidation.isValidDateRange) return;
    downloadTripPdf(tripConfig, selectedDestinations, breakdown, itinerary);
  };

  const extendEndDateToRecommended = () => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tripConfig.startDate);
    if (!match || recommendedDaysNeeded < 1) return;
    const d = new Date(
      Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + recommendedDaysNeeded - 1)
    );
    const nextEnd = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
    updateTripConfig({ endDate: nextEnd });
  };

  const whatsAppUrl = buildWhatsAppShareUrl(
    tripConfig,
    selectedDestinations,
    breakdown
  );

  return (
    <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#D4EAEA]">
        <div>
          <p className="font-script text-xl font-bold text-[#168C45] mb-0.5">
            Interactive Distance-Based Trip Planner
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#004F50]">
            Customize Your India Trip
          </h1>
          <p className="mt-1.5 text-sm text-[#4B6E6F] max-w-2xl">
            Configure pickup location, multiple destinations, dates, travelers, vehicle, accommodation, and meals—your estimated INR price and day-by-day itinerary update automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={resetTripConfig}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D4EAEA] bg-white text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handleSaveTrip}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-xs font-semibold transition-colors"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#F6C445]" />
            <span>Save Trip</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#EAF9FC] border border-[#36B6D5] text-sm text-[#004F50] font-medium">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#168C45]" />
            {savedNotice}
          </span>
          <Link to="/my-trips" className="underline font-semibold text-xs text-[#005B5B]">
            View My Trips →
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6 min-w-0">
          <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <label
              htmlFor="trip-title"
              className="block text-xs font-semibold text-[#4B6E6F] mb-1.5"
            >
              Trip Name (for saving &amp; PDF export)
            </label>
            <input
              id="trip-title"
              type="text"
              value={tripConfig.title}
              onChange={(e) => updateTripConfig({ title: e.target.value })}
              placeholder="e.g., Family South India Temple & Hills Tour"
              className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm font-medium text-[#004F50] focus:outline-none focus:border-[#005B5B]"
            />
            {titleWarning && (
              <p className="mt-1.5 text-xs text-[#b45309]">
                {titleWarning}
              </p>
            )}
          </section>

          <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              01. Select Travel Region
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                ['North India', 'South India', 'Both North and South India'] as const
              ).map((regionOption) => {
                const active = tripConfig.regionFilter === regionOption;
                return (
                  <button
                    key={regionOption}
                    type="button"
                    onClick={() => updateTripConfig({ regionFilter: regionOption })}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      active
                        ? 'border-[#005B5B] bg-[#EAF9FC] ring-2 ring-[#005B5B]/20 shadow-[0_8px_24px_rgba(0,79,80,0.10)]'
                        : 'border-[#D4EAEA] bg-white hover:border-[#36B6D5]'
                    }`}
                  >
                    <span className="block text-sm font-semibold text-[#004F50]">
                      {regionOption}
                    </span>
                    <span className="block text-xs text-[#4B6E6F] mt-0.5">
                      {regionOption === 'North India'
                        ? 'Delhi, Agra, Rajasthan, Kashmir, Himachal'
                        : regionOption === 'South India'
                        ? 'AP, Telangana, Tamil Nadu, Kerala, Karnataka'
                        : 'Combined Pan-India circuits'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-bold text-[#004F50]">
                02. Select Pickup Location
              </h2>
              <span className="text-xs font-semibold text-[#005B5B]">
                Current pickup: {pickupPoint.name}
              </span>
            </div>

            <div className="flex flex-wrap p-1 bg-[#EAF9FC] border border-[#B9E9F4] rounded-xl w-full sm:w-auto sm:inline-flex">
              <button
                type="button"
                onClick={() => updateTripConfig({ useCustomPickup: false })}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  !tripConfig.useCustomPickup
                    ? 'bg-[#005B5B] text-white shadow-sm'
                    : 'text-[#004F50]'
                }`}
              >
                Popular City Hub
              </button>
              <button
                type="button"
                onClick={() => updateTripConfig({ useCustomPickup: true })}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  tripConfig.useCustomPickup
                    ? 'bg-[#005B5B] text-white shadow-sm'
                    : 'text-[#004F50]'
                }`}
              >
                Custom Pickup Town
              </button>
            </div>

            {!tripConfig.useCustomPickup ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                    Filter City Hubs
                  </label>
                  <input
                    type="text"
                    value={pickupSearch}
                    onChange={(e) => setPickupSearch(e.target.value)}
                    placeholder="Type city name (e.g., Hyderabad, Delhi)..."
                    className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                    Pickup City
                  </label>
                  <select
                    value={tripConfig.pickupCityId}
                    onChange={(e) =>
                      updateTripConfig({
                        pickupCityId: e.target.value,
                        useCustomPickup: false,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
                  >
                    {filteredPickupCities.map((city) => (
                      <option key={city.id} value={city.id}>
                        {city.name} ({city.state} · {city.region})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                    Enter Custom Pickup City or Town
                  </label>
                  <input
                    type="text"
                    value={tripConfig.customPickupName}
                    onChange={(e) => {
                      const name = e.target.value;
                      const inferred = inferCoordinatesForCustomCity(name);
                      updateTripConfig({
                        customPickupName: name,
                        customPickupLat: inferred.lat,
                        customPickupLng: inferred.lng,
                      });
                    }}
                    placeholder="e.g., Pune, Kolkata, Coimbatore, Udaipur, Guntur..."
                    className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
                  />
                  <p className="mt-1 text-[11px] text-[#4B6E6F]">
                    For routes not in our curated highway dataset, road distances are estimated using geographic coordinates with a configurable road-distance multiplier ({tripConfig.roadMultiplier}x).
                  </p>
                  {tripConfig.customPickupName.trim().length > 0 && !pickupPoint.hasCoordinates && (
                    <p className="mt-1 text-[11px] font-medium text-[#d64545]">
                      Coordinates for "{tripConfig.customPickupName.trim()}" are not in our dataset; route distance and driving duration will show as unavailable.
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E8F2F2]">
              <label className="inline-flex items-start sm:items-center gap-2 text-sm text-[#004F50] cursor-pointer min-w-0">
                <input
                  type="checkbox"
                  checked={tripConfig.roundTrip}
                  onChange={(e) => updateTripConfig({ roundTrip: e.target.checked })}
                  className="mt-0.5 sm:mt-0 w-4 h-4 accent-[#005B5B] shrink-0"
                />
                <span>Include return journey to {pickupPoint.name} (Round Trip)</span>
              </label>

              <div className="flex flex-wrap items-center gap-3 text-xs w-full sm:w-auto">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[#4B6E6F] shrink-0">Road multiplier:</span>
                  <select
                    value={tripConfig.roadMultiplier}
                    onChange={(e) =>
                      updateTripConfig({ roadMultiplier: Number(e.target.value) })
                    }
                    aria-label="Road distance multiplier"
                    className="px-2 py-1 bg-[#FFF9EC] border border-[#D4EAEA] rounded-lg text-xs text-[#004F50] tabular-nums min-w-0"
                  >
                    <option value={1.2}>1.20x (Expressways)</option>
                    <option value={1.28}>1.28x (Standard)</option>
                    <option value={1.4}>1.40x (Hill / Mountain)</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[#4B6E6F] shrink-0">Max drive/day:</span>
                  <select
                    value={tripConfig.maxDailyDrivingHours ?? 8}
                    onChange={(e) =>
                      updateTripConfig({ maxDailyDrivingHours: Number(e.target.value) })
                    }
                    aria-label="Maximum daily driving duration"
                    className="px-2 py-1 bg-[#FFF9EC] border border-[#D4EAEA] rounded-lg text-xs text-[#004F50] tabular-nums"
                  >
                    <option value={6}>6 hrs (Relaxed)</option>
                    <option value={8}>8 hrs (Standard)</option>
                    <option value={10}>10 hrs (Extended)</option>
                    <option value={12}>12 hrs (Long Haul)</option>
                  </select>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              03. Select &amp; Order Destinations
            </h2>
            <DestinationSelector
              regionFilter={tripConfig.regionFilter}
              catalog={destinationsCatalog}
              selectedDestinations={selectedDestinations}
              legs={breakdown.legs}
              onAdd={addDestination}
              onRemove={removeDestination}
              onMove={moveDestination}
            />
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
              <h2 className="font-display text-xl font-bold text-[#004F50]">
                04. Travel Dates
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                    Journey Start Date
                  </label>
                  <input
                    type="date"
                    value={tripConfig.startDate}
                    onChange={(e) => updateTripConfig({ startDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
                    Journey End Date
                  </label>
                  <input
                    type="date"
                    min={tripConfig.startDate}
                    value={tripConfig.endDate}
                    onChange={(e) => updateTripConfig({ endDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50]"
                  />
                </div>
              </div>

              {!dateValidation.isValidDateRange ? (
                <p className="text-xs font-semibold text-[#d64545]">
                  {dateValidation.errorMessage || 'End date cannot be earlier than start date.'}
                </p>
              ) : (
                <div className="bg-[#EAF9FC] border border-[#B9E9F4] rounded-xl p-3 text-xs font-medium text-[#005B5B] tabular-nums">
                  Trip Duration: <strong>{breakdown.days} Days</strong> /{' '}
                  <strong>{breakdown.nights} Nights</strong>{' '}
                  <span className="text-[#4B6E6F]">
                    ({startDateDisplay} to {endDateDisplay})
                  </span>
                </div>
              )}
            </section>

            <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
              <h2 className="font-display text-xl font-bold text-[#004F50]">
                05. Number of Travelers
              </h2>
              <div className="space-y-2.5">
                {(
                  [
                    { key: 'adults', label: 'Adults (12+ yrs)' },
                    { key: 'children', label: 'Children (3–11 yrs)' },
                    { key: 'seniorCitizens', label: 'Senior Citizens (60+ yrs)' },
                    { key: 'infants', label: 'Infants (0–2 yrs, Free)' },
                  ] as Array<{ key: keyof TravelerCounts; label: string }>
                ).map((row) => (
                  <div
                    key={row.key}
                    className="flex items-center justify-between gap-2 py-1.5 border-b border-[#E8F2F2] last:border-0"
                  >
                    <span className="text-sm text-[#004F50] min-w-0">{row.label}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateTravelerCount(row.key, -1)}
                        aria-label={`Decrease ${row.label}`}
                        className="w-8 h-8 rounded-full border border-[#D4EAEA] bg-white flex items-center justify-center text-[#005B5B] hover:bg-[#EAF9FC]"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-bold text-[#004F50] tabular-nums">
                        {tripConfig.travelers[row.key]}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateTravelerCount(row.key, 1)}
                        aria-label={`Increase ${row.label}`}
                        className="w-8 h-8 rounded-full border border-[#D4EAEA] bg-white flex items-center justify-center text-[#005B5B] hover:bg-[#EAF9FC]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              06. Transportation Selection
            </h2>
            <VehicleSelector
              selectedVehicleId={tripConfig.vehicleId}
              totalPassengers={breakdown.totalPassengers}
              recommendedVehicle={recommendedVehicle}
              onSelect={(vehicleId) => updateTripConfig({ vehicleId })}
            />
          </section>

          <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              07. Accommodation Selection
            </h2>
            <HotelSelector
              selectedHotelId={tripConfig.hotelId}
              roomsRequired={breakdown.roomsRequired}
              nights={breakdown.nights}
              onSelect={(hotelId) => updateTripConfig({ hotelId })}
            />
          </section>

          <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              08. Food &amp; Meal Preferences
            </h2>
            <FoodSelector
              mealPlan={tripConfig.mealPlan}
              dietaryPreference={tripConfig.dietaryPreference}
              customFoodNote={tripConfig.customFoodNote}
              payingTravelers={breakdown.payingTravelers}
              days={breakdown.days}
              onChangeMealPlan={(mealPlan) => updateTripConfig({ mealPlan })}
              onChangeDietary={(dietaryPreference) =>
                updateTripConfig({ dietaryPreference })
              }
              onChangeCustomNote={(customFoodNote) =>
                updateTripConfig({ customFoodNote })
              }
            />
          </section>

          <section className="bg-white border border-[#D4EAEA] rounded-2xl p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              09. Additional Sightseeing &amp; Optional Expenses
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sightseeingAddons.map((addon) => {
                const checked = tripConfig.selectedAddonIds.includes(addon.id);
                const unitLabel =
                  addon.pricingType === 'per_person'
                    ? 'per traveler'
                    : addon.pricingType === 'per_day'
                    ? 'per day'
                    : 'per trip';
                return (
                  <label
                    key={addon.id}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-colors ${
                      checked
                        ? 'border-[#005B5B] bg-[#EAF9FC]'
                        : 'border-[#D4EAEA] bg-white hover:border-[#36B6D5]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddon(addon.id)}
                      className="mt-1 w-4 h-4 accent-[#005B5B]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-1.5">
                        <span className="text-sm font-semibold text-[#004F50]">
                          {addon.name}
                        </span>
                        <span className="text-xs font-bold text-[#005B5B] tabular-nums shrink-0">
                          {formatINR(addon.samplePrice)} {unitLabel}
                        </span>
                      </div>
                      <p className="text-xs text-[#4B6E6F] mt-0.5">
                        {addon.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="space-y-4 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#004F50]">
                  Smart Day-by-Day Itinerary
                </h2>
                <p className="text-xs sm:text-sm text-[#4B6E6F]">
                  Automatically sequenced from {pickupPoint.name}. Reorder destinations in Step 03 to regenerate.
                </p>
              </div>
            </div>

            {feasibilityWarning && (
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FFF9EC] border border-[#F6C445] text-xs text-[#004F50]">
                <span>{feasibilityWarning}</span>
                {recommendedDaysNeeded > breakdown.days && (
                  <button
                    type="button"
                    onClick={extendEndDateToRecommended}
                    className="px-3 py-1.5 rounded-full bg-[#005B5B] text-white font-semibold hover:bg-[#004F50] shrink-0"
                  >
                    Extend to {recommendedDaysNeeded} Days
                  </button>
                )}
              </div>
            )}

            {!dateValidation.isValidDateRange ? (
              <div className="bg-white border border-[#d64545]/40 rounded-2xl p-8 text-center text-sm text-[#d64545] font-medium">
                {dateValidation.errorMessage || 'Please select a valid travel date range to generate your itinerary.'}
              </div>
            ) : itinerary.length === 0 ? (
              <div className="bg-white border border-[#D4EAEA] rounded-2xl p-8 text-center text-sm text-[#4B6E6F]">
                Select at least one destination above to generate your day-by-day itinerary.
              </div>
            ) : (
              <div className="space-y-4">
                {itinerary.map((day) => (
                  <ItineraryCard key={day.dayNumber} day={day} />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4 min-w-0">
          <PriceBreakdown
            breakdown={breakdown}
            contingencyPercent={tripConfig.contingencyPercent}
            taxPercent={tripConfig.taxPercent}
            vehicleName={selectedVehicle.vehicleName}
            hotelCategory={selectedHotel.hotelCategory}
            onChangeContingency={(contingencyPercent) =>
              updateTripConfig({ contingencyPercent })
            }
            onChangeTax={(taxPercent) => updateTripConfig({ taxPercent })}
          />

          <div className="bg-white border border-[#D4EAEA] rounded-2xl p-4 space-y-2.5 shadow-[0_8px_24px_rgba(0,79,80,0.08)]">
            <button
              type="button"
              disabled={selectedDestinations.length === 0 || !dateValidation.isValidDateRange}
              onClick={() => navigate('/booking-enquiry')}
              className="w-full px-5 py-3 rounded-full bg-[#F6C445] hover:bg-[#e5b334] disabled:bg-[#D4EAEA] disabled:text-[#4B6E6F] text-[#004F50] text-sm font-bold transition-all shadow-[0_8px_20px_rgba(246,196,69,0.28)]"
            >
              Proceed to Booking Enquiry →
            </button>

            <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={selectedDestinations.length === 0 || !dateValidation.isValidDateRange}
                onClick={handleExportPdf}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full border border-[#D4EAEA] bg-[#FFF9EC] disabled:opacity-50 text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF Summary</span>
              </button>

              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-full bg-[#005B5B] text-white text-xs font-semibold hover:bg-[#004F50] transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 text-[#F6C445]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
