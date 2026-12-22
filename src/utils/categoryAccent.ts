import { DestinationCategory } from '../types/travel';

export function getCategoryAccentColor(category: DestinationCategory): string {
  switch (category) {
    case 'Historical Places':
      return '#004F50'; // Deep Teal – Heritage
    case 'Hill Stations':
    case 'Wildlife':
    case 'Waterfalls':
    case 'Adventure':
      return '#168C45'; // Tropical Green – Hills & Nature
    case 'Beaches':
      return '#36B6D5'; // Ocean Blue – Beaches & Lakes
    case 'Temples':
    case 'Spiritual Tourism':
    default:
      return '#005B5B'; // Dark Teal – Temples & Cultural
  }
}
