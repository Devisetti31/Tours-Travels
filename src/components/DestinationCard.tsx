import React from 'react';
import { Link } from 'react-router-dom';
import { Check, MapPin, Plus } from 'lucide-react';
import { Destination } from '../types/travel';
import { TravelImage } from './TravelImage';
import { useTrip } from '../context/TripContext';
import { formatINR } from '../utils/priceCalculator';
import { getCategoryAccentColor } from '../utils/categoryAccent';

interface DestinationCardProps {
  destination: Destination;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({ destination }) => {
  const { tripConfig, addDestination, removeDestination } = useTrip();
  const isInTrip = tripConfig.selectedDestinationIds.includes(destination.id);
  const categoryColor = getCategoryAccentColor(destination.category);

  const toggleInTrip = () => {
    if (isInTrip) {
      removeDestination(destination.id);
    } else {
      addDestination(destination.id);
    }
  };

  return (
    <article className="group bg-white rounded-[18px] border border-[#D4EAEA] overflow-hidden flex flex-col min-w-0 w-full transition-all duration-200 hover:-translate-y-0.5 shadow-[0_8px_24px_rgba(0,79,80,0.08)] hover:shadow-[0_14px_30px_rgba(0,79,80,0.16)]">
      <Link
        to={`/destinations/${destination.id}`}
        className="block relative aspect-[4/3] overflow-hidden bg-[#EAF9FC]"
      >
        <TravelImage
          src={destination.image}
          alt={`${destination.name} in ${destination.state}, ${destination.region}`}
          fallbackTitle={destination.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#004F50]/90 via-[#004F50]/35 to-transparent pointer-events-none" />
        <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-xs font-medium text-white">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#F6C445] shrink-0" />
            <span className="truncate">{destination.state}</span>
          </span>
          <span className="tabular-nums px-2 py-0.5 rounded-full bg-[#F6C445] text-[#004F50] font-bold text-[11px] shrink-0">
            {destination.recommendedDays} Day{destination.recommendedDays > 1 ? 's' : ''}
          </span>
        </div>
      </Link>

      <div className="p-4 flex-1 flex flex-col bg-white min-w-0">
        <div className="text-[11px] font-semibold flex items-center gap-1.5 mb-1 truncate">
          <span className="text-[#4B6E6F] truncate">{destination.region}</span>
          <span aria-hidden="true" className="text-[#4B6E6F]/60">·</span>
          <span className="truncate" style={{ color: categoryColor }}>
            {destination.category}
          </span>
        </div>

        <h3 className="font-display text-base sm:text-[17px] font-semibold text-[#004F50] leading-snug">
          <Link
            to={`/destinations/${destination.id}`}
            className="hover:text-[#005B5B] transition-colors"
          >
            {destination.name}
          </Link>
        </h3>

        <p className="mt-1.5 text-xs sm:text-[13px] text-[#184243] leading-relaxed line-clamp-2 flex-1">
          {destination.description}
        </p>

        <div className="mt-3.5 pt-3 border-t border-[#E8F2F2] flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="block text-[10px] text-[#4B6E6F]">Est. daily spend</span>
            <span className="text-sm font-bold text-[#005B5B] tabular-nums">
              {formatINR(destination.averageDailyExpense)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={toggleInTrip}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isInTrip
                  ? 'bg-[#005B5B] text-white hover:bg-[#004F50]'
                  : 'bg-[#EAF9FC] text-[#005B5B] border border-[#B9E9F4] hover:bg-[#005B5B] hover:text-white'
              }`}
              aria-label={isInTrip ? `Remove ${destination.name} from trip` : `Add ${destination.name} to trip`}
            >
              {isInTrip ? (
                <>
                  <Check className="w-3 h-3 text-[#F6C445]" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <Plus className="w-3 h-3" />
                  <span>Add to Trip</span>
                </>
              )}
            </button>

            <Link
              to={`/destinations/${destination.id}`}
              className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold text-[#004F50] bg-[#FFF9EC] border border-[#F6C445] hover:bg-[#F6C445] transition-colors whitespace-nowrap shrink-0"
            >
              View Details →
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};
