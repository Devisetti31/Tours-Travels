import React from 'react';
import { AlertCircle, Clock, Hotel, MapPin, Utensils } from 'lucide-react';
import { ItineraryDay } from '../types/travel';

interface ItineraryCardProps {
  day: ItineraryDay;
}

export const ItineraryCard: React.FC<ItineraryCardProps> = ({ day }) => {
  return (
    <article className="bg-white border border-[#D4EAEA] rounded-2xl p-4 sm:p-5 space-y-3 shadow-[0_8px_24px_rgba(0,79,80,0.07)] min-w-0">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-3 border-b border-[#E8F2F2]">
        <div className="min-w-0 flex-1">
          <span className="text-xs font-semibold text-[#168C45]">
            Day {day.dayNumber} · {day.dateLabel}
          </span>
          <h4 className="font-display text-base sm:text-lg font-semibold text-[#004F50] mt-0.5 break-words">
            {day.routeTitle}
          </h4>
        </div>

        <div className="sm:text-right text-xs text-[#4B6E6F] tabular-nums shrink-0">
          {day.isRouteAvailable === false ? (
            <span className="block font-semibold text-[#d64545]">
              Route unavailable
            </span>
          ) : (
            <>
              <span className="block font-semibold text-[#005B5B]">
                ~{day.travelDistanceKm} km
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#36B6D5]" />
                ~{day.estimatedHours} hrs transit
              </span>
            </>
          )}
        </div>
      </div>

      {day.paceWarning && (
        <div className="flex items-start gap-2 p-3 rounded-xl bg-[#FFF9EC] border border-[#F6C445] text-xs text-[#004F50]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#d64545]" />
          <span>{day.paceWarning}</span>
        </div>
      )}

      <ul className="space-y-1.5 text-sm text-[#184243]">
        {day.placesToVisit.map((place, index) => (
          <li key={index} className="flex items-start gap-2">
            <span className="text-xs font-mono text-[#005B5B] mt-1 font-semibold">
              {String(index + 1).padStart(2, '0')}.
            </span>
            <span>{place}</span>
          </li>
        ))}
      </ul>

      <div className="pt-3 border-t border-[#E8F2F2] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-[#4B6E6F]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Utensils className="w-3.5 h-3.5 text-[#168C45] shrink-0" />
          <span className="truncate min-w-0" title={day.meals}>{day.meals}</span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <Hotel className="w-3.5 h-3.5 text-[#005B5B] shrink-0" />
          <span
            className="truncate min-w-0"
            title={
              day.hotelLocation && day.hotelLocation !== 'None'
                ? `${day.hotelCategory} (${day.hotelLocation})`
                : day.hotelCategory
            }
          >
            {day.hotelLocation && day.hotelLocation !== 'None'
              ? `${day.hotelCategory} (${day.hotelLocation})`
              : day.hotelCategory}
          </span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#36B6D5] shrink-0" />
          <span className="truncate min-w-0" title={`Overnight: ${day.overnightLocation}`}>
            Overnight: {day.overnightLocation}
          </span>
        </div>
      </div>
    </article>
  );
};
