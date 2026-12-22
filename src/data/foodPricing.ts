import { FoodPricingOption } from '../types/travel';

export const foodPricingOptions: FoodPricingOption[] = [
  {
    id: 'breakfast-only',
    mealPlan: 'Breakfast only',
    vegPricePerPersonPerDay: 320,
    nonVegPricePerPersonPerDay: 400,
    customPricePerPersonPerDay: 380,
    description: 'Daily morning breakfast at the hotel or curated local tiffin stops.',
  },
  {
    id: 'breakfast-lunch',
    mealPlan: 'Breakfast + Lunch',
    vegPricePerPersonPerDay: 680,
    nonVegPricePerPersonPerDay: 840,
    customPricePerPersonPerDay: 780,
    description: 'Morning breakfast plus mid-day regional thali or highway dining.',
  },
  {
    id: 'breakfast-lunch-dinner',
    mealPlan: 'Breakfast + Lunch + Dinner',
    vegPricePerPersonPerDay: 1050,
    nonVegPricePerPersonPerDay: 1320,
    customPricePerPersonPerDay: 1200,
    description: 'Full-board meals featuring local North & South Indian regional specialties.',
  },
];
