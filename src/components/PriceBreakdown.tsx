import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PriceBreakdownResult } from '../types/travel';
import { formatINR } from '../utils/priceCalculator';

interface PriceBreakdownProps {
  breakdown: PriceBreakdownResult;
  contingencyPercent: number;
  taxPercent: number;
  vehicleName: string;
  hotelCategory: string;
  onChangeContingency?: (val: number) => void;
  onChangeTax?: (val: number) => void;
  compact?: boolean;
}

const COLORS = ['#005B5B', '#F6C445', '#168C45', '#36B6D5', '#B9E9F4'];

export const PriceBreakdown: React.FC<PriceBreakdownProps> = ({
  breakdown,
  contingencyPercent,
  taxPercent,
  vehicleName,
  hotelCategory,
  onChangeContingency,
  onChangeTax,
  compact = false,
}) => {
  const chartData = [
    { name: 'Transportation', value: breakdown.transportationBaseCost },
    { name: 'Accommodation', value: breakdown.accommodationCost },
    { name: 'Food & Meals', value: breakdown.foodCost },
    { name: 'Sightseeing', value: breakdown.sightseeingCost },
    { name: 'Other Expenses', value: breakdown.otherExpensesCost },
  ].filter((d) => d.value > 0);

  return (
    <div className="bg-[#004F50] text-white border border-[#005B5B] rounded-[22px] p-5 sm:p-6 space-y-5 shadow-[0_14px_32px_rgba(0,79,80,0.22)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-white/15">
        <div>
          <span className="block text-xs font-medium text-[#FFF9EC]/85">
            Estimated Total Package Price
          </span>
          <span
            key={breakdown.totalEstimatedPrice}
            className="font-display text-3xl font-bold text-white tabular-nums transition-opacity duration-200"
          >
            {formatINR(breakdown.totalEstimatedPrice)}
          </span>
        </div>
        <div className="text-right">
          <span className="block text-xs text-[#FFF9EC]/80">
            Per paying traveler ({breakdown.payingTravelers})
          </span>
          <span className="text-lg font-bold text-[#F6C445] tabular-nums">
            {formatINR(breakdown.costPerPerson)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center bg-[#005B5B] border border-white/15 rounded-xl p-3 text-xs">
        <div className="min-w-0">
          <span className="block text-[#FFF9EC]/80">Distance</span>
          <span className="font-bold text-[#F6C445] tabular-nums break-words">
            {breakdown.totalDistanceKm} km
          </span>
          {breakdown.totalDistanceKm > 0 && (
            <span className="block text-[10px] text-[#FFF9EC]/70">
              {breakdown.hasEstimatedDistance
                ? (breakdown.verifiedDistanceKm || 0) > 0
                  ? 'Verified + Est.'
                  : 'Estimated'
                : 'Verified'}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <span className="block text-[#FFF9EC]/80">Duration</span>
          <span className="font-bold text-[#F6C445] tabular-nums">
            {breakdown.days}D / {breakdown.nights}N
          </span>
        </div>
        <div className="min-w-0">
          <span className="block text-[#FFF9EC]/80">Rooms</span>
          <span className="font-bold text-[#F6C445] tabular-nums">
            {breakdown.roomsRequired}
          </span>
        </div>
      </div>

      {!compact && chartData.length > 0 && (
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius={44}
                outerRadius={70}
                paddingAngle={2}
              >
                {chartData.map((_, index) => (
                  <Cell key={`slice-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value) => formatINR(Number(value))}
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  color: '#004F50',
                  borderRadius: '10px',
                  border: '1px solid #D4EAEA',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="space-y-2.5 text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-[#FFF9EC]/90">
            Transportation ({vehicleName})
          </span>
          <span className="font-semibold text-white tabular-nums">
            {formatINR(breakdown.transportationBaseCost)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-[#FFF9EC]/90">
            Accommodation ({hotelCategory})
          </span>
          <span className="font-semibold text-white tabular-nums">
            {formatINR(breakdown.accommodationCost)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-[#FFF9EC]/90">Food &amp; Meals</span>
          <span className="font-semibold text-white tabular-nums">
            {formatINR(breakdown.foodCost)}
          </span>
        </div>

        <div className="flex justify-between gap-2">
          <span className="text-[#FFF9EC]/90">Sightseeing &amp; Activities</span>
          <span className="font-semibold text-white tabular-nums">
            {formatINR(breakdown.sightseeingCost)}
          </span>
        </div>

        <div className="pt-1 border-t border-white/15">
          <div className="flex justify-between gap-2">
            <span className="text-[#FFF9EC]/90">Other Expenses</span>
            <span className="font-semibold text-white tabular-nums">
              {formatINR(breakdown.otherExpensesCost)}
            </span>
          </div>
          <p className="text-[11px] text-[#F6C445] mt-0.5 tabular-nums">
            Driver {formatINR(breakdown.driverAllowanceTotal)} · Tolls{' '}
            {formatINR(breakdown.tollEstimateTotal)} · Parking{' '}
            {formatINR(breakdown.parkingEstimateTotal)}
          </p>
        </div>

        <div className="flex justify-between gap-2 pt-2 border-t border-white/15 text-xs">
          <span className="text-[#FFF9EC]/85">
            Contingency ({contingencyPercent}%)
          </span>
          <span className="font-medium text-white tabular-nums">
            {formatINR(breakdown.contingencyAmount)}
          </span>
        </div>

        <div className="flex justify-between gap-2 text-xs">
          <span className="text-[#FFF9EC]/85">Est. Taxes ({taxPercent}%)</span>
          <span className="font-medium text-white tabular-nums">
            {formatINR(breakdown.taxAmount)}
          </span>
        </div>
      </div>

      {(onChangeContingency || onChangeTax) && (
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/15">
          {onChangeContingency && (
            <div>
              <label className="block text-[11px] font-medium text-[#FFF9EC] mb-1">
                Contingency %
              </label>
              <input
                type="number"
                min={0}
                max={25}
                value={contingencyPercent}
                onChange={(e) =>
                  onChangeContingency(Math.max(0, Math.min(25, Number(e.target.value) || 0)))
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white text-[#004F50] border border-[#D4EAEA] rounded-lg tabular-nums"
              />
            </div>
          )}
          {onChangeTax && (
            <div>
              <label className="block text-[11px] font-medium text-[#FFF9EC] mb-1">
                Taxes / GST %
              </label>
              <input
                type="number"
                min={0}
                max={28}
                value={taxPercent}
                onChange={(e) =>
                  onChangeTax(Math.max(0, Math.min(28, Number(e.target.value) || 0)))
                }
                className="w-full px-2.5 py-1.5 text-xs bg-white text-[#004F50] border border-[#D4EAEA] rounded-lg tabular-nums"
              />
            </div>
          )}
        </div>
      )}

      <p className="text-[11px] text-[#FFF9EC]/75 leading-relaxed">
        Transparent sample estimate in INR based on local road-distance datasets and Haversine approximations. Not a live carrier quotation.
      </p>
    </div>
  );
};
