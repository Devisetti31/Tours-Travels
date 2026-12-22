export type Region = 'North India' | 'South India';

export type DestinationCategory =
  | 'Temples'
  | 'Beaches'
  | 'Hill Stations'
  | 'Historical Places'
  | 'Waterfalls'
  | 'Wildlife'
  | 'Adventure'
  | 'Spiritual Tourism'
  | 'Family Destinations'
  | 'Honeymoon Destinations';

export type SeasonTag = 'Winter' | 'Summer' | 'Monsoon' | 'Year-Round';
export type BudgetTier = 'Budget' | 'Moderate' | 'Premium';

export interface CityDistance {
  city: string;
  distanceKm: number;
}

export interface Destination {
  id: string;
  name: string;
  city?: string;
  state: string;
  region: Region;
  category: DestinationCategory;
  secondaryCategories?: DestinationCategory[];
  description: string;
  culturalImportance: string;
  latitude: number;
  longitude: number;
  image: string;
  bestTimeToVisit: string;
  bestSeason: SeasonTag;
  recommendedDays: number;
  averageDailyExpense: number;
  budgetTier: BudgetTier;
  nearbyPlaces: string[];
  nearbyTemples: string[];
  foodSpecialties: string[];
  accommodationOptions: string[];
  popularCityDistances: CityDistance[];
  darshanInfo?: string;
  isTemple?: boolean;
  isBeachOrLake?: boolean;
  isHillStation?: boolean;
  isFeatured?: boolean;
}

export interface PickupCity {
  id: string;
  name: string;
  state: string;
  region: Region;
  latitude: number;
  longitude: number;
}

export interface VehicleOption {
  vehicleId: string;
  vehicleName: string;
  passengerCapacity: number;
  pricePerKm: number;
  driverAllowancePerDay: number;
  estimatedTollPer100Km: number;
  estimatedParkingPerDay: number;
  fuelIncluded: boolean;
  description: string;
}

export interface HotelOption {
  id: string;
  hotelCategory: 'Budget Hotel' | 'Standard Hotel' | 'Premium Hotel' | 'Luxury Hotel' | 'Resort' | 'Homestay';
  pricePerRoomPerNight: number;
  maximumOccupancy: number;
  amenities: string[];
  description: string;
}

export type MealPlanType = 'Breakfast only' | 'Breakfast + Lunch' | 'Breakfast + Lunch + Dinner';
export type DietaryPreference = 'Vegetarian' | 'Non-Vegetarian' | 'Custom';

export interface FoodPricingOption {
  id: string;
  mealPlan: MealPlanType;
  vegPricePerPersonPerDay: number;
  nonVegPricePerPersonPerDay: number;
  customPricePerPersonPerDay: number;
  description: string;
}

export interface RouteDistance {
  source: string;
  destination: string;
  roadDistanceKm: number;
  estimatedTravelHours: number;
}

export interface SightseeingAddon {
  id: string;
  name: string;
  category: 'Entry Tickets' | 'Temple Darshan' | 'Local Sightseeing' | 'Adventure' | 'Boat Ride' | 'Guide' | 'Insurance' | 'Miscellaneous';
  pricingType: 'per_person' | 'per_trip' | 'per_day';
  samplePrice: number;
  description: string;
}

export type PackageCategory =
  | 'One Day Trips'
  | 'Day and Night Packages'
  | 'Weekend Packages'
  | '3 Days / 2 Nights'
  | '5 Days / 4 Nights'
  | '7 Days / 6 Nights'
  | '10 Days / 9 Nights'
  | '15 Days / 14 Nights'
  | 'Temple Tour Packages'
  | 'Family Packages'
  | 'Honeymoon Packages'
  | 'Adventure Packages'
  | 'Beach Holiday Packages'
  | 'Luxury Packages'
  | 'Budget Packages';

export interface TourPackage {
  id: string;
  name: string;
  region: Region | 'Pan-India';
  category: PackageCategory;
  secondaryCategories?: PackageCategory[];
  pickupCityId: string;
  pickupLocationName: string;
  destinationIds: string[];
  days: number;
  nights: number;
  vehicleId: string;
  hotelId: string;
  mealPlan: MealPlanType;
  dietaryPreference: DietaryPreference;
  sightseeingSummary: string;
  highlights: string[];
  image: string;
  baseAdults: number;
  isBestSeller?: boolean;
  isWeekend?: boolean;
}

export interface TravelerCounts {
  adults: number;
  children: number;
  seniorCitizens: number;
  infants: number;
}

export interface TripConfig {
  id: string;
  title: string;
  regionFilter: Region | 'Both North and South India';
  pickupCityId: string;
  customPickupName: string;
  customPickupLat: number;
  customPickupLng: number;
  useCustomPickup: boolean;
  selectedDestinationIds: string[];
  startDate: string;
  endDate: string;
  roundTrip: boolean;
  travelers: TravelerCounts;
  vehicleId: string;
  hotelId: string;
  mealPlan: MealPlanType;
  dietaryPreference: DietaryPreference;
  customFoodNote: string;
  selectedAddonIds: string[];
  contingencyPercent: number;
  taxPercent: number;
  roadMultiplier: number;
  maxDailyDrivingHours?: number;
  createdAt: string;
  updatedAt: string;
}

export interface LegDistance {
  fromName: string;
  toName: string;
  distanceKm: number;
  estimatedHours: number;
  isDatasetMatch: boolean;
  isRouteAvailable?: boolean;
  unavailableReason?: string;
}

export interface PriceBreakdownResult {
  totalDistanceKm: number;
  verifiedDistanceKm?: number;
  estimatedDistanceKm?: number;
  hasEstimatedDistance?: boolean;
  legs: LegDistance[];
  days: number;
  nights: number;
  payingTravelers: number;
  totalPassengers: number;
  roomsRequired: number;
  transportationBaseCost: number;
  driverAllowanceTotal: number;
  tollEstimateTotal: number;
  parkingEstimateTotal: number;
  accommodationCost: number;
  foodCost: number;
  sightseeingCost: number;
  otherExpensesCost: number;
  subtotal: number;
  contingencyAmount: number;
  taxAmount: number;
  totalEstimatedPrice: number;
  costPerPerson: number;
}

export interface ItineraryDay {
  dayNumber: number;
  dateLabel: string;
  dateIso?: string;
  departureLocation: string;
  arrivalLocation: string;
  routeTitle: string;
  travelDistanceKm: number;
  estimatedHours: number;
  placesToVisit: string[];
  sightseeingActivities: string[];
  destinationIds?: string[];
  meals: string;
  hotelCategory: string;
  hotelLocation: string;
  overnightLocation: string;
  isTransitOnlyDay?: boolean;
  isRouteAvailable?: boolean;
  routeUnavailableReason?: string;
  paceWarning?: string;
}

export interface BookingEnquiry {
  referenceNumber: string;
  customerName: string;
  mobileNumber: string;
  email: string;
  specialRequirements: string;
  tripConfig: TripConfig;
  priceBreakdown: PriceBreakdownResult;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}
