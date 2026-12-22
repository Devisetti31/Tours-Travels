import React from 'react';
import { Check } from 'lucide-react';
import { hotelOptions } from '../data/hotels';
import { formatINR } from '../utils/priceCalculator';

interface HotelSelectorProps {
  selectedHotelId: string;
  roomsRequired: number;
  nights: number;
  onSelect: (hotelId: string) => void;
}

export const HotelSelector: React.FC<HotelSelectorProps> = ({
  selectedHotelId,
  roomsRequired,
  nights,
  onSelect,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#184243] bg-[#EAF9FC] border border-[#B9E9F4] px-4 py-2.5 rounded-xl">
        <span>
          Stay duration: <strong className="text-[#005B5B] tabular-nums">{nights}</strong>{' '}
          night{nights === 1 ? '' : 's'}
        </span>
        <span>
          Estimated rooms required:{' '}
          <strong className="text-[#005B5B] tabular-nums">
            {nights === 0 ? '0 (Day Trip)' : `${roomsRequired} room${roomsRequired > 1 ? 's' : ''}`}
          </strong>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {hotelOptions.map((hotel) => {
          const isSelected = hotel.id === selectedHotelId;
          const nightlyTotal =
            nights === 0 ? 0 : roomsRequired * nights * hotel.pricePerRoomPerNight;

          return (
            <button
              key={hotel.id}
              type="button"
              onClick={() => onSelect(hotel.id)}
              className={`text-left p-4 rounded-2xl border transition-all ${
                isSelected
                  ? 'border-[#005B5B] bg-[#EAF9FC] ring-2 ring-[#005B5B]/20 shadow-[0_8px_24px_rgba(0,79,80,0.10)]'
                  : 'border-[#D4EAEA] bg-white hover:border-[#36B6D5]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-display text-base font-semibold text-[#004F50]">
                    {hotel.hotelCategory}
                  </span>
                  <span className="block text-xs text-[#4B6E6F] mt-0.5 tabular-nums">
                    {formatINR(hotel.pricePerRoomPerNight)} / room / night · Max{' '}
                    {hotel.maximumOccupancy} guests
                  </span>
                </div>
                {isSelected && (
                  <span className="w-6 h-6 rounded-full bg-[#005B5B] text-[#F6C445] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-[#4B6E6F] leading-relaxed">
                {hotel.description}
              </p>

              <p className="mt-2 text-[11px] text-[#168C45] font-medium">
                {hotel.amenities.join(' · ')}
              </p>

              <div className="mt-3 pt-2 border-t border-[#E8F2F2] text-xs font-semibold text-[#005B5B] tabular-nums">
                {nights === 0
                  ? 'No overnight stay'
                  : `Stay estimate: ${formatINR(nightlyTotal)}`}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
