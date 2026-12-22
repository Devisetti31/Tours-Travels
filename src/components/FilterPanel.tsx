import React from 'react';
import { BudgetTier, DestinationCategory, Region, SeasonTag } from '../types/travel';

export interface DestinationFilterState {
  region: Region | 'All';
  state: string;
  category: DestinationCategory | 'All';
  budget: BudgetTier | 'All';
  duration: 'All' | '1-2 Days' | '3+ Days';
  season: SeasonTag | 'All';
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
  'Family Destinations',
  'Honeymoon Destinations',
];

interface FilterPanelProps {
  filters: DestinationFilterState;
  availableStates: string[];
  onChange: (next: DestinationFilterState) => void;
  onReset: () => void;
  hideRegionFilter?: boolean;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  availableStates,
  onChange,
  onReset,
  hideRegionFilter = false,
}) => {
  return (
    <div className="bg-white border border-[#D4EAEA] rounded-2xl p-4 sm:p-5 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-base font-semibold text-[#004F50]">
          Filter Destinations
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-semibold text-[#005B5B] hover:text-[#168C45] underline"
        >
          Reset all filters
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {!hideRegionFilter && (
          <div>
            <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
              Region
            </label>
            <select
              value={filters.region}
              onChange={(e) =>
                onChange({ ...filters, region: e.target.value as Region | 'All', state: 'All' })
              }
              className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
            >
              <option value="All">All Regions</option>
              <option value="North India">North India</option>
              <option value="South India">South India</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            State / UT
          </label>
          <select
            value={filters.state}
            onChange={(e) => onChange({ ...filters, state: e.target.value })}
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            <option value="All">All States</option>
            {availableStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) =>
              onChange({ ...filters, category: e.target.value as DestinationCategory | 'All' })
            }
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'All' ? 'All Categories' : cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            Budget
          </label>
          <select
            value={filters.budget}
            onChange={(e) =>
              onChange({ ...filters, budget: e.target.value as BudgetTier | 'All' })
            }
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            <option value="All">All Budgets</option>
            <option value="Budget">Budget (≤ ₹2,500/day)</option>
            <option value="Moderate">Moderate (₹2,600–₹3,800)</option>
            <option value="Premium">Premium (₹3,900+)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            Recommended Duration
          </label>
          <select
            value={filters.duration}
            onChange={(e) =>
              onChange({
                ...filters,
                duration: e.target.value as DestinationFilterState['duration'],
              })
            }
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            <option value="All">Any Duration</option>
            <option value="1-2 Days">1–2 Days</option>
            <option value="3+ Days">3+ Days</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4B6E6F] mb-1">
            Best Season
          </label>
          <select
            value={filters.season}
            onChange={(e) =>
              onChange({ ...filters, season: e.target.value as SeasonTag | 'All' })
            }
            className="w-full px-3 py-2 text-sm bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          >
            <option value="All">All Seasons</option>
            <option value="Winter">Winter (Oct–Mar)</option>
            <option value="Summer">Summer (Mar–Jun)</option>
            <option value="Monsoon">Monsoon (Jul–Sep)</option>
            <option value="Year-Round">Year-Round</option>
          </select>
        </div>
      </div>
    </div>
  );
};
