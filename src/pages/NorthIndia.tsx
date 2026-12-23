import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTrip } from '../context/TripContext';
import { DestinationCard } from '../components/DestinationCard';
import { SearchBar } from '../components/SearchBar';
import { TRAVEL_IMAGES } from '../data/images';
import { TravelImage } from '../components/TravelImage';

type NorthTab = 'all' | 'tourist' | 'temples' | 'beaches-lakes';

export const NorthIndia: React.FC = () => {
  const { destinationsCatalog } = useTrip();
  const [tab, setTab] = useState<NorthTab>('all');
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('All');

  const northList = useMemo(
    () => destinationsCatalog.filter((d) => d.region === 'North India'),
    [destinationsCatalog]
  );

  const states = useMemo(
    () => Array.from(new Set(northList.map((d) => d.state))).sort(),
    [northList]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return northList.filter((d) => {
      if (stateFilter !== 'All' && d.state !== stateFilter) return false;
      if (q && !d.name.toLowerCase().includes(q) && !d.state.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [northList, stateFilter, search]);

  const touristPlaces = useMemo(
    () => filtered.filter((d) => !d.isTemple && !d.isBeachOrLake),
    [filtered]
  );
  const temples = useMemo(() => filtered.filter((d) => d.isTemple), [filtered]);
  const beachesAndLakes = useMemo(
    () => filtered.filter((d) => d.isBeachOrLake),
    [filtered]
  );

  return (
    <div>
      <section className="relative bg-[#004F50] text-white overflow-hidden">
        <TravelImage
          src={TRAVEL_IMAGES.rajasthanFort}
          alt="Amer Fort in Jaipur, North India"
          eager
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="relative z-10 max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="font-script text-xl sm:text-2xl font-bold text-[#F6C445] mb-1.5">
            North India Tourism · {northList.length} Curated Destinations
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold max-w-2xl leading-tight">
            Himalayan Peaks, Royal Forts &amp; Sacred Ghats
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#FFF9EC] max-w-2xl">
            Explore Agra, Delhi, Jaipur, Rajasthan deserts, Kashmir lakes, Himachal hill stations, Uttarakhand shrines, and Ladakh high-altitude plateaus.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/customize-trip"
              className="px-6 py-2.5 rounded-full bg-[#F6C445] text-[#004F50] text-sm font-bold hover:bg-[#e5b334] transition-colors shadow-sm"
            >
              Plan a North India Trip →
            </Link>
            <Link
              to="/packages"
              className="px-6 py-2.5 rounded-full bg-[#005B5B]/90 border border-white/30 text-white text-sm font-semibold hover:bg-[#005B5B] transition-colors"
            >
              View North Packages
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <div className="flex flex-wrap gap-1 p-1 bg-[#EAF9FC] border border-[#B9E9F4] rounded-xl w-full lg:w-auto">
            {[
              { id: 'all', label: `All (${filtered.length})` },
              { id: 'tourist', label: `Famous Tourist Places (${touristPlaces.length})` },
              { id: 'temples', label: `Temples & Spiritual (${temples.length})` },
              { id: 'beaches-lakes', label: `Beaches & Lakes (${beachesAndLakes.length})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as NorthTab)}
                className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-normal sm:whitespace-nowrap text-center ${
                  tab === item.id
                    ? 'bg-[#005B5B] text-white shadow-sm'
                    : 'text-[#004F50] hover:bg-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-[460px] min-w-0">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search Agra, Kashmir, Manali, Varanasi..."
            />
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              aria-label="Filter North India by state"
              className="px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
            >
              <option value="All">All States</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#D4EAEA] rounded-2xl p-10 text-center">
            <p className="font-display text-lg font-semibold text-[#004F50]">
              No North India destinations match your search
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStateFilter('All');
                setTab('all');
              }}
              className="mt-3 px-5 py-2 rounded-full bg-[#F6C445] text-[#004F50] text-xs font-bold hover:bg-[#e5b334]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {(tab === 'all' || tab === 'tourist') && touristPlaces.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-bold text-[#004F50] mb-5">
                  Famous Tourist Places
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {touristPlaces.map((dest) => (
                    <DestinationCard key={dest.id} destination={dest} />
                  ))}
                </div>
              </section>
            )}

            {(tab === 'all' || tab === 'temples') && temples.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-bold text-[#004F50] mb-5">
                  Famous Temples and Spiritual Places
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {temples.map((dest) => (
                    <DestinationCard key={dest.id} destination={dest} />
                  ))}
                </div>
              </section>
            )}

            {(tab === 'all' || tab === 'beaches-lakes') && beachesAndLakes.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-bold text-[#004F50] mb-5">
                  Famous Beaches and Lakes
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {beachesAndLakes.map((dest) => (
                    <DestinationCard key={dest.id} destination={dest} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
