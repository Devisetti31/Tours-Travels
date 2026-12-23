import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTrip } from '../context/TripContext';
import { DestinationCard } from '../components/DestinationCard';
import { SearchBar } from '../components/SearchBar';
import { TRAVEL_IMAGES } from '../data/images';
import { TravelImage } from '../components/TravelImage';

const SOUTH_STATES = [
  'Andhra Pradesh',
  'Telangana',
  'Tamil Nadu',
  'Kerala',
  'Karnataka',
];

export const SouthIndia: React.FC = () => {
  const { destinationsCatalog } = useTrip();
  const [selectedState, setSelectedState] = useState<string>('All');
  const [search, setSearch] = useState('');

  const southList = useMemo(
    () => destinationsCatalog.filter((d) => d.region === 'South India'),
    [destinationsCatalog]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return southList.filter((d) => {
      if (selectedState !== 'All' && d.state !== selectedState) return false;
      if (
        q &&
        !d.name.toLowerCase().includes(q) &&
        !d.state.toLowerCase().includes(q) &&
        !d.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [southList, selectedState, search]);

  const statesToRender =
    selectedState === 'All'
      ? SOUTH_STATES
      : SOUTH_STATES.filter((s) => s === selectedState);

  return (
    <div>
      <section className="relative bg-[#004F50] text-white overflow-hidden">
        <TravelImage
          src={TRAVEL_IMAGES.southBackwaters}
          alt="Kerala backwaters and coconut palms in South India"
          eager
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="relative z-10 max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <p className="font-script text-xl sm:text-2xl font-bold text-[#F6C445] mb-1.5">
            South India Tourism · {southList.length} Curated Destinations
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold max-w-2xl leading-tight">
            Dravidian Temples, Misty Estates &amp; Coastal Shores
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#FFF9EC] max-w-2xl">
            Journey across Andhra Pradesh, Telangana, Tamil Nadu, Kerala, and Karnataka—discovering Tirumala, Araku, Hampi, Coorg, Munnar, Madurai, and Varkala.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/customize-trip"
              className="px-6 py-2.5 rounded-full bg-[#F6C445] text-[#004F50] text-sm font-bold hover:bg-[#e5b334] transition-colors shadow-sm"
            >
              Plan a South India Trip →
            </Link>
            <Link
              to="/temples"
              className="px-6 py-2.5 rounded-full bg-[#168C45]/95 border border-white/25 text-white text-sm font-semibold hover:bg-[#168C45] transition-colors"
            >
              Explore Temple Circuits
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <div className="flex flex-wrap gap-1 p-1 bg-[#EAF9FC] border border-[#B9E9F4] rounded-xl w-full lg:w-auto">
            <button
              type="button"
              onClick={() => setSelectedState('All')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                selectedState === 'All'
                  ? 'bg-[#005B5B] text-white shadow-sm'
                  : 'text-[#004F50] hover:bg-white'
              }`}
            >
              All States ({southList.length})
            </button>
            {SOUTH_STATES.map((st) => {
              const count = southList.filter((d) => d.state === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSelectedState(st)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedState === st
                      ? 'bg-[#005B5B] text-white shadow-sm'
                      : 'text-[#004F50] hover:bg-white'
                  }`}
                >
                  {st} ({count})
                </button>
              );
            })}
          </div>

          <div className="w-full lg:w-[340px] min-w-0">
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Search Tirupati, Munnar, Hampi, Charminar..."
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white border border-[#D4EAEA] rounded-2xl p-10 text-center">
            <p className="font-display text-lg font-semibold text-[#004F50]">
              No South India destinations match your search
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedState('All');
              }}
              className="mt-3 px-5 py-2 rounded-full bg-[#F6C445] text-[#004F50] text-xs font-bold hover:bg-[#e5b334]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {statesToRender.map((stateName) => {
              const items = filtered.filter((d) => d.state === stateName);
              if (items.length === 0) return null;
              return (
                <section key={stateName}>
                  <div className="flex items-baseline justify-between mb-5 border-b border-[#36B6D5]/35 pb-2">
                    <h2 className="font-display text-2xl font-bold text-[#004F50]">
                      {stateName}
                    </h2>
                    <span className="text-xs font-semibold text-[#168C45] tabular-nums">
                      {items.length} destination{items.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((dest) => (
                      <DestinationCard key={dest.id} destination={dest} />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
