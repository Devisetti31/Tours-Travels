import React, { useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { TravelImage } from '../components/TravelImage';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { ItineraryCard } from '../components/ItineraryCard';
import { buildValidatedTripSummary } from '../utils/tripSummary';
import { vehicleOptions } from '../data/vehicles';
import { hotelOptions } from '../data/hotels';
import { TripConfig } from '../types/travel';

export const PackageDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { packagesCatalog, destinationsCatalog, loadPackageIntoPlanner } = useTrip();

  const pkg = packagesCatalog.find((p) => p.id === id);

  const packageDestinations = useMemo(
    () =>
      (pkg?.destinationIds || [])
        .map((destId) => destinationsCatalog.find((d) => d.id === destId))
        .filter((d): d is NonNullable<typeof d> => Boolean(d)),
    [pkg, destinationsCatalog]
  );

  const syntheticConfig: TripConfig | null = useMemo(() => {
    if (!pkg) return null;
    const formatLocalIso = (d: Date): string => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };
    const start = new Date();
    start.setDate(start.getDate() + 14);
    const end = new Date(start);
    end.setDate(end.getDate() + Math.max(0, pkg.nights));
    return {
      id: pkg.id,
      title: pkg.name,
      regionFilter:
        pkg.region === 'Pan-India' ? 'Both North and South India' : pkg.region,
      pickupCityId: pkg.pickupCityId,
      customPickupName: '',
      customPickupLat: 0,
      customPickupLng: 0,
      useCustomPickup: false,
      selectedDestinationIds: pkg.destinationIds,
      startDate: formatLocalIso(start),
      endDate: formatLocalIso(end),
      roundTrip: true,
      travelers: {
        adults: pkg.baseAdults,
        children: 0,
        seniorCitizens: 0,
        infants: 0,
      },
      vehicleId: pkg.vehicleId,
      hotelId: pkg.hotelId,
      mealPlan: pkg.mealPlan,
      dietaryPreference: pkg.dietaryPreference,
      customFoodNote: '',
      selectedAddonIds: ['entry-tickets', 'local-sightseeing'],
      contingencyPercent: 5,
      taxPercent: 5,
      roadMultiplier: 1.28,
      maxDailyDrivingHours: 8,
      createdAt: '',
      updatedAt: '',
    };
  }, [pkg]);

  const summary = useMemo(() => {
    if (!syntheticConfig) return null;
    return buildValidatedTripSummary(syntheticConfig, packageDestinations);
  }, [syntheticConfig, packageDestinations]);

  const breakdown = summary?.breakdown || null;
  const itinerary = summary?.itinerary || [];

  if (!pkg || !syntheticConfig || !breakdown) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#004F50]">
          Tour Package Not Found
        </h1>
        <Link
          to="/packages"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#005B5B] text-white text-sm font-semibold hover:bg-[#004F50]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>View All Packages</span>
        </Link>
      </div>
    );
  }

  const vehicle = vehicleOptions.find((v) => v.vehicleId === pkg.vehicleId);
  const hotel = hotelOptions.find((h) => h.id === pkg.hotelId);

  const handleCustomize = () => {
    loadPackageIntoPlanner(pkg);
    navigate('/customize-trip');
  };

  const handleProceedEnquiry = () => {
    loadPackageIntoPlanner(pkg);
    navigate('/booking-enquiry');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      <div>
        <Link
          to="/packages"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005B5B] hover:text-[#168C45] hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tour Packages</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-[22px] overflow-hidden aspect-[16/9] bg-[#EAF9FC] border border-[#D4EAEA] shadow-[0_8px_24px_rgba(0,79,80,0.10)]">
              <TravelImage
                src={pkg.image}
                alt={pkg.name}
                eager
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
              <div className="text-xs font-semibold text-[#168C45]">
                {pkg.region} · {pkg.category} · {pkg.days} Days / {pkg.nights} Nights
              </div>

              <h1 className="font-display text-3xl font-bold text-[#004F50]">
                {pkg.name}
              </h1>

              <p className="text-sm text-[#184243] leading-relaxed">
                {pkg.sightseeingSummary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-[#E8F2F2] text-xs">
                <div>
                  <span className="text-[#4B6E6F] block">Pickup Hub</span>
                  <strong className="text-[#004F50]">{pkg.pickupLocationName}</strong>
                </div>
                <div>
                  <span className="text-[#4B6E6F] block">Vehicle &amp; Stay</span>
                  <strong className="text-[#004F50]">
                    {vehicle?.vehicleName} · {hotel?.hotelCategory}
                  </strong>
                </div>
              </div>

              <div className="pt-2 border-t border-[#E8F2F2]">
                <h2 className="font-display text-base font-semibold text-[#004F50] mb-2">
                  Package Highlights
                </h2>
                <ul className="space-y-1.5 text-sm text-[#184243]">
                  {pkg.highlights.map((h) => (
                    <li key={h} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#168C45] shrink-0" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#004F50]">
                Day-by-Day Sample Itinerary
              </h2>
              <div className="space-y-4">
                {itinerary.map((day) => (
                  <ItineraryCard key={day.dayNumber} day={day} />
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <PriceBreakdown
              breakdown={breakdown}
              contingencyPercent={syntheticConfig.contingencyPercent}
              taxPercent={syntheticConfig.taxPercent}
              vehicleName={vehicle?.vehicleName || pkg.vehicleId}
              hotelCategory={hotel?.hotelCategory || pkg.hotelId}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleCustomize}
                className="px-5 py-3 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-sm font-semibold transition-colors"
              >
                Customize Package
              </button>
              <button
                type="button"
                onClick={handleProceedEnquiry}
                className="px-5 py-3 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-sm font-bold transition-colors"
              >
                Enquire Now →
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
