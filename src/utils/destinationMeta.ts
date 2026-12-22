import { Destination, TripConfig } from '../types/travel';

/**
 * Authoritative city names for every catalog destination so hotel and overnight
 * locations always use real city names rather than monument/temple names.
 */
const DESTINATION_CITY_MAP: Record<string, string> = {
  // North India
  'taj-mahal-agra': 'Agra',
  'agra-fort-agra': 'Agra',
  'fatehpur-sikri-up': 'Fatehpur Sikri',
  'red-fort-delhi': 'Delhi',
  'qutub-minar-delhi': 'Delhi',
  'india-gate-delhi': 'Delhi',
  'akshardham-temple-delhi': 'Delhi',
  'amer-fort-jaipur': 'Jaipur',
  'hawa-mahal-jaipur': 'Jaipur',
  'city-palace-jaipur': 'Jaipur',
  'jaisalmer-fort-rajasthan': 'Jaisalmer',
  'mehrangarh-fort-jodhpur': 'Jodhpur',
  'dal-lake-srinagar': 'Srinagar',
  'gulmarg-kashmir': 'Gulmarg',
  'pahalgam-kashmir': 'Pahalgam',
  'manali-himachal': 'Manali',
  'shimla-himachal': 'Shimla',
  'dharamshala-himachal': 'Dharamshala',
  'rishikesh-uttarakhand': 'Rishikesh',
  'haridwar-uttarakhand': 'Haridwar',
  'nainital-uttarakhand': 'Nainital',
  'mussoorie-uttarakhand': 'Mussoorie',
  'valley-of-flowers-uttarakhand': 'Joshimath',
  'kashi-vishwanath-varanasi': 'Varanasi',
  'kedarnath-temple-uttarakhand': 'Kedarnath',
  'badrinath-temple-uttarakhand': 'Badrinath',
  'vaishno-devi-jammu': 'Katra',
  'golden-temple-amritsar': 'Amritsar',
  'banke-bihari-vrindavan': 'Vrindavan',
  'prem-mandir-vrindavan': 'Vrindavan',
  'krishna-janmabhoomi-mathura': 'Mathura',
  'mahakaleshwar-ujjain': 'Ujjain',
  'omkareshwar-temple-mp': 'Omkareshwar',
  'khajuraho-temples-mp': 'Khajuraho',
  'diu-beach-diu': 'Diu',
  'nagoa-beach-diu': 'Diu',
  'pangong-lake-ladakh': 'Pangong (Spangmik)',
  'tso-moriri-ladakh': 'Korzok (Tso Moriri)',

  // South India
  'tirumala-tirupati-ap': 'Tirupati',
  'srikalahasti-temple-ap': 'Srikalahasti',
  'kanaka-durga-vijayawada': 'Vijayawada',
  'simhachalam-temple-vizag': 'Visakhapatnam',
  'araku-valley-ap': 'Araku Valley',
  'borra-caves-ap': 'Araku Valley',
  'rk-beach-vizag': 'Visakhapatnam',
  'yarada-beach-vizag': 'Visakhapatnam',
  'gandikota-ap': 'Gandikota',
  'lepakshi-temple-ap': 'Lepakshi',
  'srisailam-temple-ap': 'Srisailam',
  'yadadri-temple-telangana': 'Yadagirigutta',
  'ramappa-temple-telangana': 'Warangal',
  'thousand-pillar-warangal': 'Warangal',
  'bhadrachalam-temple-telangana': 'Bhadrachalam',
  'birla-mandir-hyderabad': 'Hyderabad',
  'charminar-hyderabad': 'Hyderabad',
  'golconda-fort-hyderabad': 'Hyderabad',
  'hussain-sagar-hyderabad': 'Hyderabad',
  'ananthagiri-hills-telangana': 'Vikarabad',
  'meenakshi-temple-madurai': 'Madurai',
  'ramanathaswamy-rameswaram': 'Rameswaram',
  'brihadeeswarar-thanjavur': 'Thanjavur',
  'shore-temple-mahabalipuram': 'Mahabalipuram',
  'kapaleeshwarar-chennai': 'Chennai',
  'marina-beach-chennai': 'Chennai',
  'kanyakumari-tn': 'Kanyakumari',
  'ooty-tn': 'Ooty',
  'kodaikanal-tn': 'Kodaikanal',
  'dhanushkodi-tn': 'Rameswaram',
  'yercaud-tn': 'Yercaud',
  'munnar-kerala': 'Munnar',
  'alleppey-backwaters-kerala': 'Alleppey',
  'wayanad-kerala': 'Wayanad',
  'thekkady-kerala': 'Thekkady',
  'varkala-beach-kerala': 'Varkala',
  'kovalam-beach-kerala': 'Kovalam',
  'fort-kochi-kerala': 'Kochi',
  'athirappilly-waterfalls-kerala': 'Athirappilly',
  'padmanabhaswamy-temple-kerala': 'Thiruvananthapuram',
  'guruvayur-temple-kerala': 'Guruvayur',
  'sabarimala-temple-kerala': 'Pathanamthitta',
  'mysore-palace-karnataka': 'Mysuru',
  'hampi-karnataka': 'Hampi',
  'coorg-karnataka': 'Coorg',
  'chikmagalur-karnataka': 'Chikmagalur',
  'gokarna-beach-karnataka': 'Gokarna',
  'murudeshwar-temple-karnataka': 'Murudeshwar',
  'udupi-krishna-temple-karnataka': 'Udupi',
  'jog-falls-karnataka': 'Shivamogga',
  'badami-caves-karnataka': 'Badami',
  'hoysaleswara-temple-karnataka': 'Halebidu',
  'kukke-subramanya-karnataka': 'Subramanya',
  'bengaluru-palace-karnataka': 'Bengaluru',
};

export function getDestinationCity(dest: Destination): string {
  if (dest.city && dest.city.trim().length > 0) {
    return dest.city.trim();
  }
  const mapped = DESTINATION_CITY_MAP[dest.id];
  if (mapped) {
    return mapped;
  }
  const nearHub = dest.popularCityDistances?.find(
    (cd) => cd.distanceKm <= 25 && cd.city.trim().toLowerCase() !== 'hub'
  );
  if (nearHub) {
    return nearHub.city.trim();
  }
  return dest.name;
}

const GOLDEN_TRIANGLE_CITIES = new Set(['delhi', 'agra', 'fatehpur sikri', 'jaipur']);

export function isGoldenTriangleItinerary(
  pickupCityName: string,
  selectedDestinations: Destination[]
): boolean {
  if (selectedDestinations.length === 0) return false;
  const pickupNorm = pickupCityName.trim().toLowerCase();
  const cities = selectedDestinations.map((d) => getDestinationCity(d).toLowerCase());
  const allWithinTriangle =
    GOLDEN_TRIANGLE_CITIES.has(pickupNorm) &&
    cities.every((c) => GOLDEN_TRIANGLE_CITIES.has(c));
  if (!allWithinTriangle) return false;

  const uniqueCore = new Set(
    [pickupNorm, ...cities].map((c) => (c === 'fatehpur sikri' ? 'agra' : c))
  );
  return uniqueCore.has('agra') && uniqueCore.has('jaipur');
}

export function generateSuggestedTripTitle(
  pickupCityName: string,
  selectedDestinations: Destination[]
): string {
  if (selectedDestinations.length === 0) {
    return 'Custom India Trip';
  }

  if (isGoldenTriangleItinerary(pickupCityName, selectedDestinations)) {
    return 'Golden Triangle Discovery';
  }

  const regions = new Set(selectedDestinations.map((d) => d.region));
  const uniqueCities: string[] = [];
  for (const d of selectedDestinations) {
    const c = getDestinationCity(d);
    if (!uniqueCities.includes(c)) {
      uniqueCities.push(c);
    }
  }

  const regionPrefix =
    regions.size > 1
      ? 'Pan-India Tour'
      : selectedDestinations[0].region === 'North India'
      ? 'North India Tour'
      : 'South India Tour';

  if (uniqueCities.length === 1) {
    return `${uniqueCities[0]} Discovery`;
  }
  if (uniqueCities.length <= 3) {
    return `${regionPrefix}: ${uniqueCities.join(', ')}`;
  }
  return `${regionPrefix}: ${uniqueCities.slice(0, 3).join(', ')} +${uniqueCities.length - 3} More`;
}

export function resolveValidatedTripTitle(
  config: TripConfig,
  pickupCityName: string,
  selectedDestinations: Destination[]
): { title: string; titleAdjusted: boolean; warning?: string } {
  const rawTitle = (config.title || '').trim();
  const isGoldenTitle = /golden\s+triangle/i.test(rawTitle);

  if (
    selectedDestinations.length > 0 &&
    isGoldenTitle &&
    !isGoldenTriangleItinerary(pickupCityName, selectedDestinations)
  ) {
    const suggested = generateSuggestedTripTitle(pickupCityName, selectedDestinations);
    return {
      title: suggested,
      titleAdjusted: true,
      warning: `Tour title "${rawTitle}" does not match the selected destinations and was updated to "${suggested}".`,
    };
  }

  if (!rawTitle) {
    return {
      title: generateSuggestedTripTitle(pickupCityName, selectedDestinations),
      titleAdjusted: false,
    };
  }

  return { title: rawTitle, titleAdjusted: false };
}

/**
 * Formats an ISO YYYY-MM-DD date string consistently as DD-MM-YYYY.
 */
export function formatDisplayDate(isoDate: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((isoDate || '').trim());
  if (!m) return isoDate || 'Not set';
  return `${m[3]}-${m[2]}-${m[1]}`;
}
