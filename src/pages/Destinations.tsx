import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTrip } from '../context/TripContext';
import { DestinationCard } from '../components/DestinationCard';
import { SearchBar } from '../components/SearchBar';
import { DestinationFilterState, FilterPanel } from '../components/FilterPanel';

const DEFAULT_FILTERS: DestinationFilterState = {
  region: 'All',
  state: 'All',
  category: 'All',
  budget: 'All',
  duration: 'All',
  season: 'All',
};

export const Destinations: React.FC = () => {
  const { destinationsCatalog } = useTrip();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState<DestinationFilterState>(DEFAULT_FILTERS);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const availableStates = useMemo(() => {
    const source =
      filters.region === 'All'
        ? destinationsCatalog
        : destinationsCatalog.filter((d) => d.region === filters.region);
    return Array.from(new Set(source.map((d) => d.state))).sort();
  }, [destinationsCatalog, filters.region]);

  const filteredDestinations = useMemo(() => {
    const q = search.trim().toLowerCase();
    return destinationsCatalog.filter((d) => {
      if (filters.region !== 'All' && d.region !== filters.region) return false;
      if (filters.state !== 'All' && d.state !== filters.state) return false;
      if (
        filters.category !== 'All' &&
        d.category !== filters.category &&
        !d.secondaryCategories?.includes(filters.category)
      ) {
        return false;
      }
      if (filters.budget !== 'All' && d.budgetTier !== filters.budget) return false;
      if (filters.duration === '1-2 Days' && d.recommendedDays > 2) return false;
      if (filters.duration === '3+ Days' && d.recommendedDays < 3) return false;
      if (filters.season !== 'All' && d.bestSeason !== filters.season) return false;

      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
      );
    });
  }, [destinationsCatalog, filters, search]);

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-script text-xl font-bold text-[#168C45] mb-0.5">
            All-India Travel Directory
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#004F50]">
            Explore All Destinations
          </h1>
          <p className="mt-1.5 text-sm text-[#4B6E6F]">
            Showing {filteredDestinations.length} of {destinationsCatalog.length} places across North and South India.
          </p>
        </div>

        <div className="w-full md:w-[380px]">
          <SearchBar value={search} onChange={setSearch} />
        </div>
      </div>

      <FilterPanel
        filters={filters}
        availableStates={availableStates}
        onChange={setFilters}
        onReset={handleReset}
      />

      {filteredDestinations.length === 0 ? (
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-12 text-center shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <h2 className="font-display text-xl font-semibold text-[#004F50]">
            No destinations matched your filters
          </h2>
          <p className="mt-2 text-sm text-[#4B6E6F]">
            Try widening your budget, season, or state selection.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 px-5 py-2.5 rounded-full bg-[#F6C445] text-[#004F50] text-sm font-bold hover:bg-[#e5b334]"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      )}
    </div>
  );
};
