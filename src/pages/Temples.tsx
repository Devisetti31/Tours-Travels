import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, Plus } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { TravelImage } from '../components/TravelImage';
import { TRAVEL_IMAGES } from '../data/images';
import { PackageCard } from '../components/PackageCard';
import { formatINR } from '../utils/priceCalculator';

export const Temples: React.FC = () => {
  const navigate = useNavigate();
  const { destinationsCatalog, packagesCatalog, updateTripConfig } = useTrip();
  const [regionTab, setRegionTab] = useState<'All' | 'North India' | 'South India'>('All');
  const [selectedTempleIds, setSelectedTempleIds] = useState<string[]>([
    'tirumala-tirupati-ap',
    'meenakshi-temple-madurai',
  ]);

  const temples = useMemo(
    () =>
      destinationsCatalog.filter(
        (d) => d.isTemple || d.category === 'Temples'
      ),
    [destinationsCatalog]
  );

  const filteredTemples = useMemo(() => {
    if (regionTab === 'All') return temples;
    return temples.filter((t) => t.region === regionTab);
  }, [temples, regionTab]);

  const templePackages = useMemo(
    () =>
      packagesCatalog.filter(
        (p) =>
          p.category === 'Temple Tour Packages' ||
          p.secondaryCategories?.includes('Temple Tour Packages')
      ),
    [packagesCatalog]
  );

  const toggleTempleSelection = (id: string) => {
    setSelectedTempleIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBuildPilgrimage = () => {
    if (selectedTempleIds.length === 0) return;
    const firstTemple = temples.find((t) => t.id === selectedTempleIds[0]);
    const hasNorth = selectedTempleIds.some(
      (id) => temples.find((t) => t.id === id)?.region === 'North India'
    );
    const hasSouth = selectedTempleIds.some(
      (id) => temples.find((t) => t.id === id)?.region === 'South India'
    );

    const start = new Date();
    start.setDate(start.getDate() + 14);
    const nights = Math.max(1, selectedTempleIds.length);
    const end = new Date(start);
    end.setDate(end.getDate() + nights);

    updateTripConfig({
      title: 'Custom Sacred Pilgrimage Yatra',
      regionFilter:
        hasNorth && hasSouth
          ? 'Both North and South India'
          : firstTemple?.region || 'South India',
      pickupCityId: firstTemple?.region === 'North India' ? 'delhi' : 'chennai',
      useCustomPickup: false,
      selectedDestinationIds: selectedTempleIds,
      startDate: start.toISOString().slice(0, 10),
      endDate: end.toISOString().slice(0, 10),
      dietaryPreference: 'Vegetarian',
      selectedAddonIds: ['temple-darshan', 'local-sightseeing'],
    });

    navigate('/customize-trip');
  };

  return (
    <div className="bg-[#FFF9EC]">
      <section className="relative bg-[#004F50] text-white overflow-hidden">
        <TravelImage
          src={TRAVEL_IMAGES.southTemple}
          alt="Dravidian temple tower at sunrise"
          eager
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="font-script text-xl sm:text-2xl font-bold text-[#F6C445] mb-1.5">
            Sacred Pilgrimage &amp; Heritage · {temples.length} Shrines Across India
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold max-w-2xl leading-tight">
            Temples &amp; Spiritual Tourism
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#FFF9EC] max-w-2xl">
            From Jyotirlingas in Kedarnath, Kashi, Ujjain, and Srisailam to Tirumala, Madurai, Rameswaram, and Guruvayur—select multiple temples below to assemble a custom pilgrimage circuit.
          </p>
        </div>
      </section>

      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <div className="bg-[#EAF9FC] border-2 border-[#F6C445] rounded-[22px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_8px_24px_rgba(0,79,80,0.08)]">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold text-[#004F50]">
              Custom Pilgrimage Builder ({selectedTempleIds.length} selected)
            </h2>
            <p className="text-xs sm:text-sm text-[#184243] mt-1 break-words">
              {selectedTempleIds.length > 0
                ? selectedTempleIds
                    .map((id) => temples.find((t) => t.id === id)?.name)
                    .filter(Boolean)
                    .join(' → ')
                : 'Select two or more temples below to generate a custom pilgrimage route & price estimate.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={selectedTempleIds.length === 0}
              onClick={() => setSelectedTempleIds([])}
              className="px-4 py-2.5 rounded-full border border-[#D4EAEA] bg-white text-xs font-semibold text-[#004F50] hover:bg-[#FFF9EC] disabled:opacity-40"
            >
              Clear Selection
            </button>
            <button
              type="button"
              disabled={selectedTempleIds.length === 0}
              onClick={handleBuildPilgrimage}
              className="px-5 py-2.5 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-sm font-semibold transition-colors disabled:opacity-40 whitespace-nowrap"
            >
              Build Pilgrimage Tour →
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[#004F50]">
            Sacred Temples Directory
          </h2>
          <div className="flex flex-wrap gap-1 p-1 bg-[#EAF9FC] border border-[#B9E9F4] rounded-xl w-full sm:w-auto sm:inline-flex">
            {(['All', 'North India', 'South India'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRegionTab(tab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  regionTab === tab
                    ? 'bg-[#005B5B] text-white shadow-sm'
                    : 'text-[#004F50] hover:bg-white'
                }`}
              >
                {tab === 'All' ? `All Temples (${temples.length})` : tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemples.map((temple) => {
            const isSelected = selectedTempleIds.includes(temple.id);
            return (
              <article
                key={temple.id}
                className="group bg-white border border-[#D4EAEA] rounded-[18px] overflow-hidden flex flex-col shadow-[0_8px_24px_rgba(0,79,80,0.08)]"
              >
                <Link
                  to={`/destinations/${temple.id}`}
                  className="block relative aspect-[4/3] bg-[#EAF9FC] overflow-hidden"
                >
                  <TravelImage
                    src={temple.image}
                    alt={`${temple.name}, ${temple.state}`}
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#004F50]/90 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex justify-between text-xs font-medium text-white">
                    <span>{temple.state}</span>
                    <span className="text-[#F6C445] font-semibold">{temple.bestTimeToVisit}</span>
                  </div>
                </Link>

                <div className="p-5 flex-1 flex flex-col space-y-3">
                  <div>
                    <span className="text-xs font-semibold text-[#005B5B]">
                      {temple.region} · Est. {formatINR(temple.averageDailyExpense)}/day
                    </span>
                    <h3 className="font-display text-lg font-bold text-[#004F50] mt-0.5">
                      <Link
                        to={`/destinations/${temple.id}`}
                        className="hover:text-[#005B5B] transition-colors"
                      >
                        {temple.name}
                      </Link>
                    </h3>
                  </div>

                  <p className="text-xs text-[#184243] leading-relaxed">
                    {temple.culturalImportance}
                  </p>

                  {temple.darshanInfo && (
                    <div className="bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl p-3 text-xs text-[#184243]">
                      <strong className="text-[#168C45]">Darshan Note:</strong>{' '}
                      {temple.darshanInfo}
                    </div>
                  )}

                  <p className="text-xs text-[#4B6E6F]">
                    <strong className="text-[#004F50]">Nearby Shrines:</strong>{' '}
                    {temple.nearbyTemples.join(', ')}
                  </p>

                  <div className="mt-auto pt-3 border-t border-[#E8F2F2] flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleTempleSelection(temple.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#005B5B] text-white'
                          : 'bg-[#EAF9FC] text-[#005B5B] border border-[#B9E9F4] hover:bg-[#005B5B] hover:text-white'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#F6C445]" />
                          <span>In Pilgrimage</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Select Temple</span>
                        </>
                      )}
                    </button>

                    <Link
                      to={`/destinations/${temple.id}`}
                      className="px-3.5 py-2 rounded-full border border-[#F6C445] bg-[#FFF9EC] text-xs font-semibold text-[#004F50] hover:bg-[#F6C445] transition-colors"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <section className="pt-8 border-t border-[#D4EAEA]">
          <h2 className="font-display text-2xl font-bold text-[#004F50] mb-5">
            Featured Temple Tour Packages
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {templePackages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
