import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Destination, DestinationCategory, LegDistance } from '../types/travel';
import { SearchBar } from './SearchBar';

interface DestinationSelectorProps {
  regionFilter: 'North India' | 'South India' | 'Both North and South India';
  catalog: Destination[];
  selectedDestinations: Destination[];
  legs: LegDistance[];
  onAdd: (destId: string) => void;
  onRemove: (destId: string) => void;
  onMove: (fromIndex: number, toIndex: number) => void;
}

const CATEGORIES: Array<DestinationCategory | 'All'> = [
  'All',
  'Temples',
  'Beaches',
  'Hill Stations',
  'Historical Places',
  'Waterfalls',
  'Wildlife',
  'Adventure',
  'Spiritual Tourism',
];

export const DestinationSelector: React.FC<DestinationSelectorProps> = ({
  regionFilter,
  catalog,
  selectedDestinations,
  legs,
  onAdd,
  onRemove,
  onMove,
}) => {
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState<DestinationCategory | 'All'>('All');

  const regionFilteredCatalog = useMemo(() => {
    if (regionFilter === 'Both North and South India') return catalog;
    return catalog.filter((d) => d.region === regionFilter);
  }, [catalog, regionFilter]);

  const availableStates = useMemo(
    () => Array.from(new Set(regionFilteredCatalog.map((d) => d.state))).sort(),
    [regionFilteredCatalog]
  );

  const filteredResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    return regionFilteredCatalog.filter((d) => {
      if (stateFilter !== 'All' && d.state !== stateFilter) return false;
      if (
        categoryFilter !== 'All' &&
        d.category !== categoryFilter &&
        !d.secondaryCategories?.includes(categoryFilter)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    });
  }, [regionFilteredCatalog, search, stateFilter, categoryFilter]);

  const selectedIds = new Set(selectedDestinations.map((d) => d.id));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search North or South India destinations..."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              aria-label="Filter destinations by state"
              className="px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
            >
              <option value="All">All States ({availableStates.length})</option>
              {availableStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as DestinationCategory | 'All')
              }
              aria-label="Filter destinations by category"
              className="px-3 py-2 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="border border-[#D4EAEA] rounded-2xl bg-white max-h-[340px] overflow-y-auto divide-y divide-[#E8F2F2]">
            {filteredResults.length === 0 ? (
              <div className="p-6 text-center text-sm text-[#4B6E6F]">
                No destinations match your search. Try switching region or clearing filters.
              </div>
            ) : (
              filteredResults.map((dest) => {
                const alreadyAdded = selectedIds.has(dest.id);
                return (
                  <div
                    key={dest.id}
                    className="p-3.5 flex items-center justify-between gap-3 hover:bg-[#EAF9FC]/70 transition-colors min-w-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#004F50] truncate">
                        {dest.name}
                      </p>
                      <p className="text-xs text-[#4B6E6F] truncate">
                        {dest.state} · {dest.category} · Rec. {dest.recommendedDays}D
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => onAdd(dest.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        alreadyAdded
                          ? 'bg-[#EAF9FC] text-[#005B5B] border border-[#B9E9F4] cursor-default'
                          : 'bg-[#005B5B] text-white hover:bg-[#004F50]'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{alreadyAdded ? 'Selected' : 'Add'}</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col min-w-0">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-display text-sm font-semibold text-[#004F50]">
              Selected Route Order ({selectedDestinations.length})
            </h4>
            <span className="text-xs text-[#4B6E6F]">Reorder stops anytime</span>
          </div>

          {selectedDestinations.length === 0 ? (
            <div className="flex-1 min-h-[220px] flex flex-col items-center justify-center border border-dashed border-[#36B6D5] rounded-2xl p-6 text-center bg-[#EAF9FC]">
              <p className="text-sm font-medium text-[#004F50]">
                No destinations selected yet
              </p>
              <p className="text-xs text-[#4B6E6F] mt-1">
                Pick one or more places from the list to compute road distances and build your itinerary.
              </p>
            </div>
          ) : (
            <div className="border border-[#D4EAEA] rounded-2xl bg-[#EAF9FC] p-3 space-y-2.5 max-h-[400px] overflow-y-auto">
              {selectedDestinations.map((dest, idx) => {
                const legBefore = legs[idx];
                return (
                  <div
                    key={dest.id}
                    className="bg-white border border-[#D4EAEA] rounded-xl p-3 space-y-1.5"
                  >
                    {legBefore && (
                      <div className="text-[11px] font-medium text-[#005B5B] flex flex-wrap items-center justify-between gap-1.5 pb-1.5 border-b border-[#E8F2F2] min-w-0">
                        <span className="truncate min-w-0 flex-1">
                          {legBefore.fromName} → {legBefore.toName}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {legBefore.isRouteAvailable === false
                            ? 'Route unavailable'
                            : `${legBefore.distanceKm} km (~${legBefore.estimatedHours} hrs)${
                                !legBefore.isDatasetMatch ? ' · Est.' : ''
                              }`}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-mono text-[#168C45] mr-1.5 font-semibold">
                          0{idx + 1}.
                        </span>
                        <span className="text-sm font-semibold text-[#004F50]">
                          {dest.name}
                        </span>
                        <span className="block text-xs text-[#4B6E6F]">
                          {dest.state} · {dest.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => onMove(idx, idx - 1)}
                          aria-label={`Move ${dest.name} up`}
                          className="p-1.5 rounded-lg border border-[#D4EAEA] text-[#005B5B] hover:bg-[#EAF9FC] disabled:opacity-30"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === selectedDestinations.length - 1}
                          onClick={() => onMove(idx, idx + 1)}
                          aria-label={`Move ${dest.name} down`}
                          className="p-1.5 rounded-lg border border-[#D4EAEA] text-[#005B5B] hover:bg-[#EAF9FC] disabled:opacity-30"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemove(dest.id)}
                          aria-label={`Remove ${dest.name}`}
                          className="p-1.5 rounded-lg border border-[#d64545]/30 text-[#d64545] hover:bg-[#FFF9EC]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {legs.length > selectedDestinations.length && (
                <div className="bg-white border border-[#D4EAEA] rounded-xl p-2.5 text-xs flex flex-wrap items-center justify-between gap-1.5 text-[#4B6E6F] min-w-0">
                  <span className="truncate min-w-0 flex-1">
                    Return: {legs[legs.length - 1].fromName} → {legs[legs.length - 1].toName}
                  </span>
                  <span className="font-semibold text-[#005B5B] tabular-nums">
                    {legs[legs.length - 1].isRouteAvailable === false
                      ? 'Route unavailable'
                      : `${legs[legs.length - 1].distanceKm} km (~${
                          legs[legs.length - 1].estimatedHours
                        } hrs)`}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
