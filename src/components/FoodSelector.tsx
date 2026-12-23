import React from 'react';
import { Check } from 'lucide-react';
import { DietaryPreference, MealPlanType } from '../types/travel';
import { foodPricingOptions } from '../data/foodPricing';
import { formatINR } from '../utils/priceCalculator';

interface FoodSelectorProps {
  mealPlan: MealPlanType;
  dietaryPreference: DietaryPreference;
  customFoodNote: string;
  payingTravelers: number;
  days: number;
  onChangeMealPlan: (plan: MealPlanType) => void;
  onChangeDietary: (diet: DietaryPreference) => void;
  onChangeCustomNote: (note: string) => void;
}

export const FoodSelector: React.FC<FoodSelectorProps> = ({
  mealPlan,
  dietaryPreference,
  customFoodNote,
  payingTravelers,
  days,
  onChangeMealPlan,
  onChangeDietary,
  onChangeCustomNote,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <span className="block text-xs font-semibold text-[#4B6E6F] mb-2">
          Dietary Preference
        </span>
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#EAF9FC] border border-[#B9E9F4] rounded-xl w-full sm:w-auto sm:inline-flex">
          {(['Vegetarian', 'Non-Vegetarian', 'Custom'] as DietaryPreference[]).map(
            (diet) => (
              <button
                key={diet}
                type="button"
                onClick={() => onChangeDietary(diet)}
                className={`px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-normal sm:whitespace-nowrap text-center ${
                  dietaryPreference === diet
                    ? 'bg-[#005B5B] text-white shadow-sm'
                    : 'text-[#004F50] hover:bg-white/80'
                }`}
              >
                {diet === 'Custom' ? 'Custom Food Preferences' : diet}
              </button>
            )
          )}
        </div>
      </div>

      {dietaryPreference === 'Custom' && (
        <div>
          <label
            htmlFor="custom-food-note"
            className="block text-xs font-medium text-[#4B6E6F] mb-1.5"
          >
            Specify Jain, Sattvic, Gluten-Free, or Regional Meal Preferences
          </label>
          <input
            id="custom-food-note"
            type="text"
            value={customFoodNote}
            onChange={(e) => onChangeCustomNote(e.target.value)}
            placeholder="e.g., Pure Jain meals without onion/garlic, South Indian tiffin breakfast"
            className="w-full px-3.5 py-2.5 bg-white border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        {foodPricingOptions.map((option) => {
          const isSelected = option.mealPlan === mealPlan;
          const rate =
            dietaryPreference === 'Non-Vegetarian'
              ? option.nonVegPricePerPersonPerDay
              : dietaryPreference === 'Custom'
              ? option.customPricePerPersonPerDay
              : option.vegPricePerPersonPerDay;
          const totalEstimate = rate * payingTravelers * days;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onChangeMealPlan(option.mealPlan)}
              className={`text-left p-4 rounded-2xl border transition-all ${
                isSelected
                  ? 'border-[#005B5B] bg-[#EAF9FC] ring-2 ring-[#005B5B]/20 shadow-[0_8px_24px_rgba(0,79,80,0.10)]'
                  : 'border-[#D4EAEA] bg-white hover:border-[#36B6D5]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-display text-base font-semibold text-[#004F50]">
                    {option.mealPlan}
                  </span>
                  <span className="block text-xs text-[#005B5B] font-semibold mt-0.5 tabular-nums">
                    {formatINR(rate)} / person / day
                  </span>
                </div>
                {isSelected && (
                  <span className="w-6 h-6 rounded-full bg-[#005B5B] text-[#F6C445] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>

              <p className="mt-2 text-xs text-[#4B6E6F] leading-relaxed">
                {option.description}
              </p>

              <div className="mt-3 pt-2 border-t border-[#E8F2F2] text-xs font-semibold text-[#005B5B] tabular-nums">
                Est. total ({payingTravelers} × {days}D): {formatINR(totalEstimate)}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
