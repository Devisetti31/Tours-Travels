import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TourPackage } from '../types/travel';
import { TravelImage } from './TravelImage';
import { useTrip } from '../context/TripContext';
import { calculateTripPriceBreakdown, formatINR } from '../utils/priceCalculator';
import { vehicleOptions } from '../data/vehicles';
import { hotelOptions } from '../data/hotels';

interface PackageCardProps {
  pkg: TourPackage;
}

export const PackageCard: React.FC<PackageCardProps> = ({ pkg }) => {
  const navigate = useNavigate();
  const { destinationsCatalog, loadPackageIntoPlanner } = useTrip();

  const packageDestinations = useMemo(
    () =>
      pkg.destinationIds
        .map((id) => destinationsCatalog.find((d) => d.id === id))
        .filter((d): d is NonNullable<typeof d> => Boolean(d)),
    [pkg.destinationIds, destinationsCatalog]
  );

  const estimatedPricing = useMemo(() => {
    const start = '2026-10-10';
    const endDate = new Date('2026-10-10T00:00:00');
    endDate.setDate(endDate.getDate() + Math.max(0, pkg.nights));
    const end = endDate.toISOString().slice(0, 10);

    return calculateTripPriceBreakdown(
      {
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
        startDate: start,
        endDate: end,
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
        createdAt: '',
        updatedAt: '',
      },
      packageDestinations
    );
  }, [pkg, packageDestinations]);

  const vehicle = vehicleOptions.find((v) => v.vehicleId === pkg.vehicleId);
  const hotel = hotelOptions.find((h) => h.id === pkg.hotelId);

  const handleCustomize = () => {
    loadPackageIntoPlanner(pkg);
    navigate('/customize-trip');
  };

  return (
    <article className="group bg-[#FFF9EC] rounded-[18px] border border-[#D4EAEA] overflow-hidden flex flex-col min-w-0 w-full transition-all duration-200 hover:-translate-y-0.5 shadow-[0_8px_24px_rgba(0,79,80,0.08)] hover:shadow-[0_14px_30px_rgba(0,79,80,0.16)]">
      <Link
        to={`/packages/${pkg.id}`}
        className="block relative aspect-[4/3] overflow-hidden bg-[#EAF9FC]"
      >
        <TravelImage
          src={pkg.image}
          alt={pkg.name}
          fallbackTitle={pkg.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 bottom-0 h-22 bg-gradient-to-t from-[#004F50]/90 via-[#004F50]/35 to-transparent pointer-events-none" />
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs font-medium text-white">
          <span className="truncate">Pickup: {pkg.pickupLocationName}</span>
          <span className="tabular-nums px-2.5 py-0.5 rounded-full bg-[#F6C445] text-[#004F50] font-bold shrink-0 shadow-xs">
            {pkg.days}D / {pkg.nights}N
          </span>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col bg-white min-w-0">
        <div className="text-[11px] font-semibold text-[#005B5B] flex items-center gap-1.5 mb-1">
          <span>{pkg.region}</span>
          <span aria-hidden="true" className="text-[#4B6E6F]">·</span>
          <span className="text-[#168C45] truncate">{pkg.category}</span>
        </div>

        <h3 className="font-display text-base sm:text-[17px] font-semibold text-[#004F50] leading-snug">
          <Link to={`/packages/${pkg.id}`} className="hover:text-[#005B5B] transition-colors">
            {pkg.name}
          </Link>
        </h3>

        <p className="mt-1.5 text-xs text-[#184243] leading-relaxed">
          <span className="font-semibold text-[#004F50]">Covers:</span>{' '}
          {packageDestinations.map((d) => d.name).join(' · ')}
        </p>

        <p className="mt-1.5 text-xs text-[#4B6E6F] leading-relaxed line-clamp-2">
          {pkg.sightseeingSummary}
        </p>

        <div className="mt-3 text-xs text-[#4B6E6F] space-y-1 border-t border-[#E8F2F2] pt-2.5">
          <div className="flex justify-between gap-2 min-w-0">
            <span className="shrink-0">Transport</span>
            <span className="font-medium text-[#004F50] text-right truncate min-w-0">
              {vehicle?.vehicleName}
            </span>
          </div>
          <div className="flex justify-between gap-2 min-w-0">
            <span className="shrink-0">Stay</span>
            <span className="font-medium text-[#004F50] text-right truncate min-w-0">
              {hotel?.hotelCategory}
            </span>
          </div>
          <div className="flex justify-between gap-2 min-w-0">
            <span className="shrink-0">Meals</span>
            <span className="font-medium text-[#004F50] text-right truncate min-w-0">
              {pkg.mealPlan} ({pkg.dietaryPreference})
            </span>
          </div>
        </div>

        <div className="mt-auto pt-3.5 border-t border-[#E8F2F2] flex flex-wrap items-end justify-between gap-2">
          <div>
            <span className="block text-[10px] text-[#4B6E6F]">
              Est. {formatINR(estimatedPricing.costPerPerson)} / person
            </span>
            <span className="text-base font-bold text-[#004F50] tabular-nums">
              {formatINR(estimatedPricing.totalEstimatedPrice)}
            </span>
            <span className="text-[10px] text-[#4B6E6F] ml-1">
              ({pkg.baseAdults} pax)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <Link
              to={`/packages/${pkg.id}`}
              className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-white bg-[#005B5B] hover:bg-[#004F50] transition-colors whitespace-nowrap"
            >
              View Details
            </Link>
            <button
              type="button"
              onClick={handleCustomize}
              className="px-3 py-1.5 rounded-full text-[11px] font-bold text-[#004F50] bg-[#F6C445] hover:bg-[#e5b334] transition-colors whitespace-nowrap"
            >
              Customize
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
