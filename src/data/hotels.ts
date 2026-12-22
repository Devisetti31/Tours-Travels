import { HotelOption } from '../types/travel';

export const hotelOptions: HotelOption[] = [
  {
    id: 'budget-hotel',
    hotelCategory: 'Budget Hotel',
    pricePerRoomPerNight: 1600,
    maximumOccupancy: 2,
    amenities: ['Clean AC/Non-AC Room', 'Wi-Fi', '24-Hour Hot Water'],
    description: 'Neat, centrally located pilgrim & city lodges with essential comforts.',
  },
  {
    id: 'standard-hotel',
    hotelCategory: 'Standard Hotel',
    pricePerRoomPerNight: 2800,
    maximumOccupancy: 2,
    amenities: ['AC Room', 'Complimentary Wi-Fi', 'In-house Dining', 'Room Service'],
    description: 'Comfortable 3-star equivalent city and hill properties with dependable service.',
  },
  {
    id: 'premium-hotel',
    hotelCategory: 'Premium Hotel',
    pricePerRoomPerNight: 5200,
    maximumOccupancy: 2,
    amenities: ['Deluxe Room', 'Breakfast Lounge', 'Fitness Center', 'Concierge'],
    description: 'Well-appointed 4-star boutique and heritage properties near primary attractions.',
  },
  {
    id: 'luxury-hotel',
    hotelCategory: 'Luxury Hotel',
    pricePerRoomPerNight: 9800,
    maximumOccupancy: 2,
    amenities: ['5-Star Suite', 'Spa & Pool', 'Fine Dining', 'Valet & Concierge'],
    description: 'Flagship palace hotels and 5-star luxury sanctuaries with curated hospitality.',
  },
  {
    id: 'resort',
    hotelCategory: 'Resort',
    pricePerRoomPerNight: 6400,
    maximumOccupancy: 3,
    amenities: ['Garden or Sea View Villa', 'Swimming Pool', 'Nature Trails', 'Family Activities'],
    description: 'Spacious scenic retreats across beaches, coffee estates, and mountain valleys.',
  },
  {
    id: 'homestay',
    hotelCategory: 'Homestay',
    pricePerRoomPerNight: 2400,
    maximumOccupancy: 3,
    amenities: ['Home-Cooked Regional Flavors', 'Local Host Guidance', 'Private Courtyard'],
    description: 'Authentic family-hosted cottages in Coorg, Kerala, Himachal, and Rajasthan.',
  },
];
