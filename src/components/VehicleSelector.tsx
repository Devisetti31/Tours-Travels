import React from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { VehicleOption } from '../types/travel';
import { vehicleOptions } from '../data/vehicles';
import { formatINR } from '../utils/priceCalculator';

interface VehicleSelectorProps {
  selectedVehicleId: string;
  totalPassengers: number;
  recommendedVehicle: VehicleOption;
  onSelect: (vehicleId: string) => void;
}

export const VehicleSelector: React.FC<VehicleSelectorProps> = ({
  selectedVehicleId,
  totalPassengers,
  recommendedVehicle,
  onSelect,
}) => {
  const currentVehicle = vehicleOptions.find((v) => v.vehicleId === selectedVehicleId);
  const isCapacityExceeded =
    currentVehicle && totalPassengers > currentVehicle.passengerCapacity;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#184243] bg-[#EAF9FC] border border-[#B9E9F4] px-4 py-2.5 rounded-xl">
        <span>
          Total party size: <strong className="text-[#005B5B] tabular-nums">{totalPassengers}</strong>{' '}
          passenger{totalPassengers > 1 ? 's' : ''}
        </span>
        <span>
          Recommended vehicle:{' '}
          <strong className="text-[#005B5B]">{recommendedVehicle.vehicleName}</strong> (seats up to{' '}
          {recommendedVehicle.passengerCapacity})
        </span>
      </div>

      {isCapacityExceeded && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#FFF9EC] border border-[#F6C445] text-[#004F50] text-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#d64545]" />
            <span>
              {currentVehicle.vehicleName} seats up to {currentVehicle.passengerCapacity}{' '}
              passengers, which is below your group size ({totalPassengers}).
            </span>
          </div>
          <button
            type="button"
            onClick={() => onSelect(recommendedVehicle.vehicleId)}
            className="px-3 py-1.5 rounded-full bg-[#F6C445] text-[#004F50] font-bold hover:bg-[#e5b334] whitespace-nowrap"
          >
            Switch to {recommendedVehicle.vehicleName}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {vehicleOptions.map((vehicle) => {
          const isSelected = vehicle.vehicleId === selectedVehicleId;
          const tooSmall = totalPassengers > vehicle.passengerCapacity;
          const isRecommended = vehicle.vehicleId === recommendedVehicle.vehicleId;

          return (
            <button
              key={vehicle.vehicleId}
              type="button"
              disabled={tooSmall}
              onClick={() => onSelect(vehicle.vehicleId)}
              className={`text-left p-4 rounded-2xl border transition-all ${
                isSelected
                  ? 'border-[#005B5B] bg-[#EAF9FC] ring-2 ring-[#005B5B]/20 shadow-[0_8px_24px_rgba(0,79,80,0.10)]'
                  : tooSmall
                  ? 'border-[#D4EAEA] bg-[#FFF9EC] opacity-55 cursor-not-allowed'
                  : 'border-[#D4EAEA] bg-white hover:border-[#36B6D5]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-display text-base font-semibold text-[#004F50]">
                    {vehicle.vehicleName}
                  </span>
                  <span className="block text-xs text-[#4B6E6F] mt-0.5 tabular-nums">
                    Max {vehicle.passengerCapacity} passengers ·{' '}
                    {isRecommended ? 'Recommended' : vehicle.fuelIncluded ? 'Fuel included' : 'Fuel extra'}
                  </span>
                </div>
                {isSelected && (
                  <span className="w-6 h-6 rounded-full bg-[#005B5B] text-[#F6C445] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-[#4B6E6F] leading-relaxed">
                {vehicle.description}
              </p>

              <div className="mt-3 pt-2.5 border-t border-[#E8F2F2] grid grid-cols-2 gap-1.5 text-[11px] text-[#4B6E6F] tabular-nums">
                <span>Rate: {formatINR(vehicle.pricePerKm)}/km</span>
                <span>Driver: {formatINR(vehicle.driverAllowancePerDay)}/day</span>
                <span>Toll est: {formatINR(vehicle.estimatedTollPer100Km)}/100km</span>
                <span>Parking: {formatINR(vehicle.estimatedParkingPerDay)}/day</span>
              </div>
              {tooSmall && (
                <p className="mt-2 text-[11px] font-medium text-[#d64545]">
                  Capacity exceeded for {totalPassengers} travelers
                </p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
