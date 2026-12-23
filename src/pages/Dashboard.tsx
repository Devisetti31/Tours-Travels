import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, Trash2 } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { formatINR } from '../utils/priceCalculator';
import { TRAVEL_IMAGES } from '../data/images';
import { DestinationCategory, Region } from '../types/travel';

const CHART_COLORS = ['#005B5B', '#168C45', '#36B6D5', '#F6C445', '#004F50', '#B9E9F4'];

export const Dashboard: React.FC = () => {
  const {
    enquiries,
    savedTrips,
    destinationsCatalog,
    packagesCatalog,
    addCustomDestination,
    removeCustomDestination,
    addCustomPackage,
    removeCustomPackage,
  } = useTrip();

  const [newDestName, setNewDestName] = useState('');
  const [newDestState, setNewDestState] = useState('Rajasthan');
  const [newDestRegion, setNewDestRegion] = useState<Region>('North India');
  const [newDestCategory, setNewDestCategory] =
    useState<DestinationCategory>('Historical Places');
  const [newDestExpense, setNewDestExpense] = useState(2800);

  const [newPkgName, setNewPkgName] = useState('');
  const [newPkgDays, setNewPkgDays] = useState(4);
  const [newPkgRegion, setNewPkgRegion] = useState<Region>('South India');

  const estimatedPipelineRevenue = useMemo(() => {
    const enquirySum = enquiries.reduce(
      (sum, e) => sum + e.priceBreakdown.totalEstimatedPrice,
      0
    );
    return enquirySum > 0 ? enquirySum : 486500;
  }, [enquiries]);

  const destinationPopularityData = useMemo(() => {
    const counts: Record<string, number> = {
      'Taj Mahal': 18,
      'Tirumala Tirupati': 22,
      'Munnar': 16,
      'Amer Fort': 14,
      'Kashi Vishwanath': 15,
      'Alleppey Backwaters': 13,
    };

    for (const enq of enquiries) {
      for (const id of enq.tripConfig.selectedDestinationIds) {
        const d = destinationsCatalog.find((item) => item.id === id);
        if (d) counts[d.name] = (counts[d.name] || 0) + 1;
      }
    }

    return Object.entries(counts)
      .map(([name, inquiries]) => ({ name, inquiries }))
      .sort((a, b) => b.inquiries - a.inquiries)
      .slice(0, 6);
  }, [enquiries, destinationsCatalog]);

  const packageCategoryData = useMemo(() => {
    const map: Record<string, number> = {};
    for (const pkg of packagesCatalog) {
      map[pkg.category] = (map[pkg.category] || 0) + 1;
    }
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [packagesCatalog]);

  const handleAddDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDestName.trim()) return;
    const id = `custom-${Date.now()}`;
    addCustomDestination({
      id,
      name: newDestName.trim(),
      state: newDestState.trim() || 'India',
      region: newDestRegion,
      category: newDestCategory,
      description: 'Custom destination added in browser demo dashboard.',
      culturalImportance: 'Added locally for itinerary testing.',
      latitude: newDestRegion === 'North India' ? 27.5 : 13.0,
      longitude: newDestRegion === 'North India' ? 77.5 : 78.5,
      image:
        newDestRegion === 'North India'
          ? TRAVEL_IMAGES.rajasthanFort
          : TRAVEL_IMAGES.southTemple,
      bestTimeToVisit: 'October to March',
      bestSeason: 'Winter',
      recommendedDays: 2,
      averageDailyExpense: Number(newDestExpense) || 2500,
      budgetTier: 'Moderate',
      nearbyPlaces: ['Local Heritage Center'],
      nearbyTemples: ['Regional Shrine'],
      foodSpecialties: ['Regional Thali'],
      accommodationOptions: ['Standard & Boutique Hotels'],
      popularCityDistances: [{ city: 'Hub', distanceKm: 120 }],
    });
    setNewDestName('');
  };

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgName.trim()) return;
    const days = Math.max(1, Number(newPkgDays) || 3);
    addCustomPackage({
      id: `custom-pkg-${Date.now()}`,
      name: newPkgName.trim(),
      region: newPkgRegion,
      category: 'Weekend Packages',
      pickupCityId: newPkgRegion === 'North India' ? 'delhi' : 'bengaluru',
      pickupLocationName: newPkgRegion === 'North India' ? 'Delhi' : 'Bengaluru',
      destinationIds:
        newPkgRegion === 'North India'
          ? ['taj-mahal-agra', 'amer-fort-jaipur']
          : ['mysore-palace-karnataka', 'coorg-karnataka'],
      days,
      nights: Math.max(0, days - 1),
      vehicleId: 'sedan',
      hotelId: 'standard-hotel',
      mealPlan: 'Breakfast + Lunch',
      dietaryPreference: 'Vegetarian',
      sightseeingSummary: 'Custom demo package created in local dashboard.',
      highlights: ['Custom route configuration', 'Flexible local pickup'],
      image:
        newPkgRegion === 'North India'
          ? TRAVEL_IMAGES.heroTaj
          : TRAVEL_IMAGES.southBackwaters,
      baseAdults: 2,
    });
    setNewPkgName('');
  };

  const customDests = destinationsCatalog.filter((d) => d.id.startsWith('custom-'));
  const customPkgs = packagesCatalog.filter((p) => p.id.startsWith('custom-pkg-'));

  return (
    <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-[#EAF9FC] border-2 border-[#F6C445] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#004F50]">
            Business &amp; Catalog Demo Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#184243] mt-1">
            Browser-based demonstration analytics using LocalStorage and sample baseline metrics—not a multi-user server admin portal.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-5 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <span className="text-xs font-medium text-[#4B6E6F]">
            Submitted Enquiries (Local)
          </span>
          <p className="font-display text-3xl font-bold text-[#004F50] mt-1 tabular-nums">
            {enquiries.length}
          </p>
        </div>
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-5 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <span className="text-xs font-medium text-[#4B6E6F]">
            Saved Trips in Browser
          </span>
          <p className="font-display text-3xl font-bold text-[#005B5B] mt-1 tabular-nums">
            {savedTrips.length}
          </p>
        </div>
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-5 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <span className="text-xs font-medium text-[#4B6E6F]">
            Catalog Destinations / Packages
          </span>
          <p className="font-display text-3xl font-bold text-[#168C45] mt-1 tabular-nums">
            {destinationsCatalog.length} / {packagesCatalog.length}
          </p>
        </div>
        <div className="bg-[#004F50] border border-[#005B5B] rounded-2xl p-5 text-white shadow-[0_12px_28px_rgba(0,79,80,0.20)]">
          <span className="text-xs font-medium text-[#FFF9EC]">
            {enquiries.length > 0 ? 'Local Enquiry Value' : 'Sample Pipeline Value'}
          </span>
          <p className="font-display text-3xl font-bold text-[#F6C445] mt-1 tabular-nums">
            {formatINR(estimatedPipelineRevenue)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-4 sm:p-6 shadow-[0_8px_24px_rgba(0,79,80,0.07)] min-w-0">
          <h2 className="font-display text-lg font-bold text-[#004F50] mb-4">
            Popular Destinations (Sample + Local Enquiries)
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={destinationPopularityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#D4EAEA" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#004F50' }} />
                <YAxis tick={{ fontSize: 11, fill: '#004F50' }} />
                <Tooltip />
                <Bar dataKey="inquiries" fill="#005B5B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-4 sm:p-6 shadow-[0_8px_24px_rgba(0,79,80,0.07)] min-w-0">
          <h2 className="font-display text-lg font-bold text-[#004F50] mb-4">
            Tour Packages by Category
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={packageCategoryData}
                  dataKey="count"
                  nameKey="name"
                  outerRadius={78}
                >
                  {packageCategoryData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <h2 className="font-display text-lg font-bold text-[#004F50]">
            Add Demo Destination (LocalStorage)
          </h2>
          <form onSubmit={handleAddDestination} className="space-y-3">
            <input
              type="text"
              value={newDestName}
              onChange={(e) => setNewDestName(e.target.value)}
              placeholder="Destination name (e.g., Udaipur City Palace)"
              className="w-full px-3.5 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                value={newDestState}
                onChange={(e) => setNewDestState(e.target.value)}
                placeholder="State"
                className="px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50]"
              />
              <select
                value={newDestRegion}
                onChange={(e) => setNewDestRegion(e.target.value as Region)}
                className="px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50]"
              >
                <option value="North India">North India</option>
                <option value="South India">South India</option>
              </select>
              <input
                type="number"
                value={newDestExpense}
                onChange={(e) => setNewDestExpense(Number(e.target.value))}
                placeholder="Daily ₹"
                className="px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] tabular-nums"
              />
            </div>
            <select
              value={newDestCategory}
              onChange={(e) => setNewDestCategory(e.target.value as DestinationCategory)}
              className="w-full px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50]"
            >
              <option value="Historical Places">Historical Places</option>
              <option value="Temples">Temples</option>
              <option value="Hill Stations">Hill Stations</option>
              <option value="Beaches">Beaches</option>
              <option value="Adventure">Adventure</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Destination</span>
            </button>
          </form>

          {customDests.length > 0 && (
            <div className="pt-3 border-t border-[#E8F2F2] space-y-2">
              <p className="text-xs font-semibold text-[#4B6E6F]">
                Custom Destinations Added:
              </p>
              {customDests.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between text-xs bg-[#EAF9FC] p-2.5 rounded-xl"
                >
                  <span>
                    <strong className="text-[#004F50]">{d.name}</strong> ({d.state})
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCustomDestination(d.id)}
                    className="text-[#d64545] hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <h2 className="font-display text-lg font-bold text-[#004F50]">
            Add Demo Package (LocalStorage)
          </h2>
          <form onSubmit={handleAddPackage} className="space-y-3">
            <input
              type="text"
              value={newPkgName}
              onChange={(e) => setNewPkgName(e.target.value)}
              placeholder="Package title (e.g., Coorg & Mysuru Explorer)"
              className="w-full px-3.5 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={newPkgRegion}
                onChange={(e) => setNewPkgRegion(e.target.value as Region)}
                className="px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50]"
              >
                <option value="South India">South India</option>
                <option value="North India">North India</option>
              </select>
              <input
                type="number"
                min={1}
                max={20}
                value={newPkgDays}
                onChange={(e) => setNewPkgDays(Number(e.target.value))}
                placeholder="Days"
                className="px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] tabular-nums"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-xs font-bold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Package</span>
            </button>
          </form>

          {customPkgs.length > 0 && (
            <div className="pt-3 border-t border-[#E8F2F2] space-y-2">
              <p className="text-xs font-semibold text-[#4B6E6F]">
                Custom Packages Added:
              </p>
              {customPkgs.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-xs bg-[#EAF9FC] p-2.5 rounded-xl"
                >
                  <span>
                    <strong className="text-[#004F50]">{p.name}</strong> ({p.days}D/{p.nights}N)
                  </span>
                  <button
                    type="button"
                    onClick={() => removeCustomPackage(p.id)}
                    className="text-[#d64545] hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
