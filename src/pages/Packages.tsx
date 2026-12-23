import React, { useMemo, useState } from 'react';
import { PackageCategory, Region } from '../types/travel';
import { useTrip } from '../context/TripContext';
import { PackageCard } from '../components/PackageCard';
import { calculateTripPriceBreakdown } from '../utils/priceCalculator';

const PACKAGE_CATEGORIES: Array<PackageCategory | 'All'> = [
  'All',
  'One Day Trips',
  'Day and Night Packages',
  'Weekend Packages',
  '3 Days / 2 Nights',
  '5 Days / 4 Nights',
  '7 Days / 6 Nights',
  '10 Days / 9 Nights',
  '15 Days / 14 Nights',
  'Temple Tour Packages',
  'Family Packages',
  'Honeymoon Packages',
  'Adventure Packages',
  'Beach Holiday Packages',
  'Luxury Packages',
  'Budget Packages',
];

export const Packages: React.FC = () => {
  const { packagesCatalog, destinationsCatalog } = useTrip();
  const [region, setRegion] = useState<Region | 'Pan-India' | 'All'>('All');
  const [category, setCategory] = useState<PackageCategory | 'All'>('All');
  const [durationFilter, setDurationFilter] = useState<'All' | '1-3' | '4-7' | '8+'>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'duration'>('featured');

  const packagesWithPrice = useMemo(() => {
    return packagesCatalog.map((pkg) => {
      const dests = pkg.destinationIds
        .map((id) => destinationsCatalog.find((d) => d.id === id))
        .filter((d): d is NonNullable<typeof d> => Boolean(d));

      const endDate = new Date('2026-10-10T00:00:00');
      endDate.setDate(endDate.getDate() + Math.max(0, pkg.nights));

      const est = calculateTripPriceBreakdown(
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
          startDate: '2026-10-10',
          endDate: endDate.toISOString().slice(0, 10),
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
        dests
      );
      return { pkg, est };
    });
  }, [packagesCatalog, destinationsCatalog]);

  const filtered = useMemo(() => {
    const list = packagesWithPrice.filter(({ pkg }) => {
      if (region !== 'All' && pkg.region !== region) return false;
      if (
        category !== 'All' &&
        pkg.category !== category &&
        !pkg.secondaryCategories?.includes(category)
      ) {
        return false;
      }
      if (durationFilter === '1-3' && pkg.days > 3) return false;
      if (durationFilter === '4-7' && (pkg.days < 4 || pkg.days > 7)) return false;
      if (durationFilter === '8+' && pkg.days < 8) return false;
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => a.est.costPerPerson - b.est.costPerPerson
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => b.est.costPerPerson - a.est.costPerPerson
      );
    }
    if (sortBy === 'duration') {
      return [...list].sort((a, b) => a.pkg.days - b.pkg.days);
    }
    return list;
  }, [packagesWithPrice, region, category, durationFilter, sortBy]);

  return (
    <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-7">
      <div>
        <p className="font-script text-xl font-bold text-[#168C45] mb-0.5">
          15 Tour Package Categories · Live Distance-Calculated Estimates
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#004F50]">
          Curated India Tour Packages
        </h1>
        <p className="mt-1.5 text-sm text-[#4B6E6F] max-w-2xl">
          Browse one-day tours, weekend trips, multi-day circuits, pilgrimage trails, honeymoon escapes, and luxury journeys—or customize any package to fit your dates and group size.
        </p>
      </div>

      <div className="bg-white border border-[#D4EAEA] rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
        <div className="min-w-0">
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            Package Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as PackageCategory | 'All')}
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            {PACKAGE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All 15 Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            Region
          </label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value as Region | 'Pan-India' | 'All')}
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            <option value="All">All Regions</option>
            <option value="North India">North India</option>
            <option value="South India">South India</option>
            <option value="Pan-India">North &amp; South Pan-India</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            Duration
          </label>
          <select
            value={durationFilter}
            onChange={(e) =>
              setDurationFilter(e.target.value as 'All' | '1-3' | '4-7' | '8+')
            }
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            <option value="All">Any Duration</option>
            <option value="1-3">1–3 Days</option>
            <option value="4-7">4–7 Days</option>
            <option value="8+">8+ Days</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as 'featured' | 'price-asc' | 'price-desc' | 'duration'
              )
            }
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            <option value="featured">Recommended Order</option>
            <option value="price-asc">Price Per Person: Low to High</option>
            <option value="price-desc">Price Per Person: High to Low</option>
            <option value="duration">Duration: Short to Long</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-10 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#004F50]">
            No packages match this filter combination
          </p>
          <button
            type="button"
            onClick={() => {
              setRegion('All');
              setCategory('All');
              setDurationFilter('All');
            }}
            className="px-5 py-2 rounded-full bg-[#F6C445] text-[#004F50] text-xs font-bold hover:bg-[#e5b334]"
          >
            Reset Package Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(({ pkg }) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
};
