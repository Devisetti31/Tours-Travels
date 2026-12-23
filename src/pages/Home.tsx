import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Landmark,
  Mountain,
  Trees,
  Waves,
} from 'lucide-react';
import { Hero } from '../components/Hero';
import { DestinationCard } from '../components/DestinationCard';
import { PackageCard } from '../components/PackageCard';
import { useTrip } from '../context/TripContext';
import { TRAVEL_IMAGES } from '../data/images';
import { TravelImage } from '../components/TravelImage';

type SpotlightTab = 'temples' | 'beaches' | 'hills' | 'adventure';

const TESTIMONIALS = [
  {
    name: 'Raghavendra Rao & Family',
    context: 'Hyderabad · 7-Day Tirupati–Madurai–Rameswaram Pilgrimage',
    quote:
      'Having the road kilometers, driver allowance, and room count itemized before booking made planning for eight family members completely stress-free.',
  },
  {
    name: 'Ananya Deshmukh',
    context: 'Pune · 6-Day Munnar & Alleppey Backwaters Trip',
    quote:
      'We adjusted the destination order from Kochi to Munnar and Varkala in the trip planner, and the day-by-day driving hours updated immediately.',
  },
  {
    name: 'Vikramaditya Mehta',
    context: 'Ahmedabad · 5-Day Golden Triangle Heritage Tour',
    quote:
      'Our Innova estimate matched our final travel budget closely, and exporting the itinerary PDF helped everyone in our group stay aligned on daily timings.',
  },
];

const TRAVEL_CATEGORIES_STRIP = [
  {
    title: 'Famous Temples',
    subtitle: 'Sacred shrines & Jyotirlingas',
    to: '/temples',
    icon: Landmark,
  },
  {
    title: 'Tropical Beaches',
    subtitle: 'Sunlit shores & coastal lagoons',
    to: '/destinations?q=Beach',
    icon: Waves,
  },
  {
    title: 'Hill Stations',
    subtitle: 'Tea estates & misty peaks',
    to: '/destinations?q=Hill',
    icon: Mountain,
  },
  {
    title: 'Heritage & Wildlife',
    subtitle: 'Forts, palaces & reserves',
    to: '/destinations?q=Heritage',
    icon: Trees,
  },
  {
    title: 'Adventure Trails',
    subtitle: 'Treks, valleys & river passes',
    to: '/packages',
    icon: Compass,
  },
];

export const Home: React.FC = () => {
  const { destinationsCatalog, packagesCatalog } = useTrip();
  const [spotlightTab, setSpotlightTab] = useState<SpotlightTab>('temples');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterMsg, setNewsletterMsg] = useState<string | null>(null);

  const popularDestinations = useMemo(
    () => destinationsCatalog.filter((d) => d.isFeatured).slice(0, 5),
    [destinationsCatalog]
  );

  const northHighlights = useMemo(
    () =>
      destinationsCatalog
        .filter((d) => d.region === 'North India')
        .slice(0, 3),
    [destinationsCatalog]
  );

  const southHighlights = useMemo(
    () =>
      destinationsCatalog
        .filter((d) => d.region === 'South India')
        .slice(0, 3),
    [destinationsCatalog]
  );

  const spotlightList = useMemo(() => {
    if (spotlightTab === 'temples') {
      return destinationsCatalog.filter((d) => d.isTemple).slice(0, 4);
    }
    if (spotlightTab === 'beaches') {
      return destinationsCatalog
        .filter((d) => d.category === 'Beaches' || d.isBeachOrLake)
        .slice(0, 4);
    }
    if (spotlightTab === 'hills') {
      return destinationsCatalog
        .filter((d) => d.category === 'Hill Stations' || d.isHillStation)
        .slice(0, 4);
    }
    return destinationsCatalog
      .filter(
        (d) =>
          d.category === 'Adventure' ||
          d.secondaryCategories?.includes('Adventure')
      )
      .slice(0, 4);
  }, [destinationsCatalog, spotlightTab]);

  const bestSellingPackages = useMemo(
    () => packagesCatalog.filter((p) => p.isBestSeller).slice(0, 4),
    [packagesCatalog]
  );

  const weekendPackages = useMemo(
    () => packagesCatalog.filter((p) => p.isWeekend).slice(0, 3),
    [packagesCatalog]
  );

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNewsletterMsg('Please enter a valid email address.');
      return;
    }
    try {
      const existing = JSON.parse(
        localStorage.getItem('explore_india_newsletter_v1') || '[]'
      ) as string[];
      if (!existing.includes(email)) {
        localStorage.setItem(
          'explore_india_newsletter_v1',
          JSON.stringify([email, ...existing])
        );
      }
    } catch {
      // Ignore storage failures
    }
    setNewsletterMsg(
      'Subscribed locally. Seasonal North & South India circuit guides will be highlighted here.'
    );
    setNewsletterEmail('');
  };

  return (
    <div>
      <Hero />

      {/* Horizontal Light Sky-Blue Travel Categories Strip */}
      <section className="bg-[#B9E9F4]/45 border-y border-[#36B6D5]/30 mt-10">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-[#36B6D5]/30">
            {TRAVEL_CATEGORIES_STRIP.map((cat, idx) => {
              const Icon = cat.icon;
              const isLast = idx === TRAVEL_CATEGORIES_STRIP.length - 1;
              return (
                <Link
                  key={cat.title}
                  to={cat.to}
                  className={`group flex items-center gap-3 sm:gap-3.5 px-3 sm:px-4 py-4 sm:py-5 hover:bg-white/75 transition-colors min-w-0 ${
                    isLast ? 'xs:col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <span className="w-11 h-11 rounded-full bg-white border border-[#B9E9F4] text-[#005B5B] group-hover:bg-[#005B5B] group-hover:text-[#F6C445] flex items-center justify-center shrink-0 transition-colors shadow-xs">
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <span className="block font-display text-sm font-semibold text-[#004F50] group-hover:text-[#005B5B] truncate">
                      {cat.title}
                    </span>
                    <span className="block text-xs text-[#4B6E6F] truncate">
                      {cat.subtitle}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 1: Popular Destinations (5 Cards in a Horizontal Row on Desktop) */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="font-script text-xl sm:text-2xl font-bold text-[#168C45] mb-1">
            Curated Across 90+ Landmarks
          </p>
          <div className="flex items-center justify-center gap-4">
            <span className="hidden sm:block h-[2px] w-14 bg-[#F6C445] rounded-full" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#005B5B]">
              Popular Destinations Across India
            </h2>
            <span className="hidden sm:block h-[2px] w-14 bg-[#F6C445] rounded-full" />
          </div>
          <div className="mt-2.5 flex items-center justify-center gap-2" aria-hidden="true">
            <span className="h-[1px] w-8 bg-[#F6C445]" />
            <svg className="w-5 h-5 text-[#F6C445]" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.5C13.6 5.2 14.5 7.7 14.5 10.2C14.5 12.1 13.5 13.6 12 14.4C10.5 13.6 9.5 12.1 9.5 10.2C9.5 7.7 10.4 5.2 12 2.5ZM6.2 7C8.4 7.7 9.9 9.1 10.5 11.2C10.9 12.6 10.4 14 9.2 14.8C7.6 14.2 6.5 13 5.9 11.3C5.3 9.7 5.5 8.2 6.2 7ZM17.8 7C18.5 8.2 18.7 9.7 18.1 11.3C17.5 13 16.4 14.2 14.8 14.8C13.6 14 13.1 12.6 13.5 11.2C14.1 9.1 15.6 7.7 17.8 7ZM4 13.5C6.1 13.2 8 13.9 9.3 15.4C10.1 16.3 10.3 17.5 9.7 18.6C8.1 18.7 6.6 18 5.4 16.8C4.3 15.8 3.9 14.6 4 13.5ZM20 13.5C20.1 14.6 19.7 15.8 18.6 16.8C17.4 18 15.9 18.7 14.3 18.6C13.7 17.5 13.9 16.3 14.7 15.4C16 13.9 17.9 13.2 20 13.5Z" />
            </svg>
            <span className="h-[1px] w-8 bg-[#F6C445]" />
          </div>
          <div className="mt-3">
            <Link
              to="/destinations"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005B5B] hover:text-[#168C45] transition-colors whitespace-nowrap"
            >
              <span>Explore all destinations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5">
          {popularDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* Section 2: North India & South India Dual Showcase */}
      <section className="bg-[#EAF9FC] border-y border-[#D4EAEA] py-14 sm:py-16">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#004F50]">
                  North India Highlights
                </h2>
                <div className="mt-2 w-14 h-1 bg-[#F6C445] rounded-full" />
                <p className="text-sm text-[#184243] mt-2">
                  Mughal marble heritage, Rajput citadels, Himalayan valleys, and sacred Ganga ghats.
                </p>
              </div>
              <Link
                to="/north-india"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005B5B] hover:text-[#168C45] whitespace-nowrap"
              >
                <span>View all North India</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {northHighlights.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-[#D4EAEA]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#004F50]">
                  South India Highlights
                </h2>
                <div className="mt-2 w-14 h-1 bg-[#168C45] rounded-full" />
                <p className="text-sm text-[#184243] mt-2">
                  Dravidian gopurams, Deccan forts, Western Ghats coffee hills, and serene coastal lagoons.
                </p>
              </div>
              <Link
                to="/south-india"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005B5B] hover:text-[#168C45] whitespace-nowrap"
              >
                <span>View all South India</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {southHighlights.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Temples, Beaches, Hill Stations, Adventure */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#004F50]">
              Discover by Travel Theme
            </h2>
            <p className="text-sm text-[#4B6E6F] mt-1">
              Switch between sacred temples, coastal beaches, cool hill stations, and adventure circuits.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Travel themes"
            className="grid grid-cols-2 sm:inline-flex flex-wrap gap-1 p-1 bg-[#EAF9FC] border border-[#B9E9F4] rounded-xl w-full sm:w-auto"
          >
            {[
              { id: 'temples', label: 'Famous Temples' },
              { id: 'beaches', label: 'Beautiful Beaches' },
              { id: 'hills', label: 'Hill Stations' },
              { id: 'adventure', label: 'Adventure' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={spotlightTab === tab.id}
                onClick={() => setSpotlightTab(tab.id as SpotlightTab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  spotlightTab === tab.id
                    ? 'bg-[#005B5B] text-white shadow-sm'
                    : 'text-[#004F50] hover:bg-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {spotlightList.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <Link
            to={spotlightTab === 'temples' ? '/temples' : '/destinations'}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005B5B] hover:text-[#168C45] hover:underline"
          >
            <span>
              {spotlightTab === 'temples'
                ? 'Open Temples & Pilgrimage Planner'
                : 'Filter all categories in directory'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Section 4: Best-Selling (4 Cards Horizontal Row) & Weekend Tour Packages */}
      <section className="bg-white border-y border-[#D4EAEA] py-14 sm:py-16">
        <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#005B5B]">
                  Best-Selling Tour Packages
                </h2>
                <div className="mt-2 w-14 h-1 bg-[#F6C445] rounded-full" />
                <p className="text-sm text-[#4B6E6F] mt-2">
                  Transparently estimated using real road distances, vehicle rates, and stay categories.
                </p>
              </div>
              <Link
                to="/packages"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005B5B] hover:text-[#168C45] whitespace-nowrap"
              >
                <span>All 15 package categories</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {bestSellingPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </div>

          <div className="pt-8 border-t border-[#E8F2F2]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#004F50]">
                  Weekend Getaway Packages
                </h2>
                <p className="text-sm text-[#4B6E6F] mt-1">
                  Short 2-to-3-day escapes from major North and South Indian hubs.
                </p>
              </div>
              <Link
                to="/customize-trip"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#005B5B] hover:text-[#168C45] whitespace-nowrap"
              >
                <span>Build your own route</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {weekendPackages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Dream Trip Promotional Card & Testimonials */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="relative overflow-hidden lg:col-span-5 flex flex-col justify-between bg-[#004F50] text-white border border-[#005B5B] rounded-[22px] p-7 sm:p-8 shadow-[0_14px_32px_rgba(0,79,80,0.22)]">
            {/* Subtle palm tree background illustration */}
            <svg
              aria-hidden="true"
              className="absolute -right-8 -bottom-8 w-64 h-64 text-[#B9E9F4] opacity-12 pointer-events-none"
              viewBox="0 0 200 200"
              fill="currentColor"
            >
              <path d="M105 185C105 140 112 105 124 72C112 76 101 82 95 90C99 74 108 62 122 55C102 52 84 58 70 72C78 52 98 42 120 45C105 32 88 26 68 30C84 18 108 18 128 34C130 18 142 10 160 12C146 20 140 32 142 46C158 34 176 34 190 44C172 44 156 50 146 62C164 60 180 68 192 84C174 74 156 72 140 78C128 110 120 145 120 185H105Z" />
            </svg>

            <div className="relative z-10">
              <p className="font-script text-2xl font-bold text-[#F6C445] mb-1.5">
                Why Choose Explore India
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white">
                Transparent planning across North and South India
              </h2>

              <ol className="mt-6 space-y-5 text-sm text-[#FFF9EC]/90">
                <li>
                  <strong className="block text-[#F6C445] font-semibold">
                    01. Distance-Driven Pricing
                  </strong>
                  Every estimate recalculates live based on actual route kilometers, vehicle per-km tariff, driver allowance, tolls, and room count.
                </li>
                <li>
                  <strong className="block text-[#F6C445] font-semibold">
                    02. North &amp; South Regional Depth
                  </strong>
                  From Kedarnath and Dal Lake to Tirumala, Ramappa, Hampi, and Varkala—covering 90+ cultural, spiritual, coastal, and mountain landmarks.
                </li>
                <li>
                  <strong className="block text-[#F6C445] font-semibold">
                    03. Smart Day-by-Day Itineraries
                  </strong>
                  Automatically schedules daily driving hours and flags heavy road days so senior citizens and families travel comfortably.
                </li>
              </ol>
            </div>

            <div className="relative z-10 mt-8 pt-6 border-t border-white/15">
              <Link
                to="/customize-trip"
                className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-sm font-bold transition-all shadow-[0_8px_24px_rgba(246,196,69,0.28)]"
              >
                <span>Plan Your Trip</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-5 min-w-0">
            <div className="relative rounded-[22px] overflow-hidden aspect-[16/10] sm:aspect-[16/7] bg-[#EAF9FC] border border-[#D4EAEA] shadow-[0_8px_24px_rgba(0,79,80,0.10)]">
              <TravelImage
                src={TRAVEL_IMAGES.southBackwaters}
                alt="Kerala backwaters wooden houseboat at golden hour"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#004F50]/85 via-[#004F50]/30 to-transparent flex items-end p-4 sm:p-6">
                <p className="font-display text-base sm:text-xl font-semibold text-white max-w-lg">
                  Travelers across India use Explore India to compare routes before booking.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.name}
                  className="bg-white border border-[#D4EAEA] rounded-2xl p-5 flex flex-col justify-between shadow-[0_8px_24px_rgba(0,79,80,0.07)]"
                >
                  <p className="text-xs sm:text-sm text-[#184243] leading-relaxed">
                    “{t.quote}”
                  </p>
                  <footer className="mt-4 pt-3 border-t border-[#E8F2F2]">
                    <cite className="not-italic block text-xs font-bold text-[#005B5B]">
                      {t.name}
                    </cite>
                    <span className="block text-[11px] text-[#4B6E6F] font-medium mt-0.5">
                      {t.context}
                    </span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Special Offer / Newsletter Highlight */}
      <section className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-[#EAF9FC] rounded-[22px] p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 border-2 border-[#F6C445] shadow-[0_8px_24px_rgba(0,79,80,0.08)]">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-bold text-[#004F50]">
              Seasonal Route Guides &amp; Festival Calendars
            </h2>
            <p className="mt-1.5 text-sm text-[#184243]">
              Save your email locally to receive seasonal travel window notes for Himalayan yatras, Rajasthan winters, and Kerala monsoons.
            </p>
          </div>

          <div className="w-full lg:w-auto lg:min-w-[400px] min-w-0">
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for travel guides"
                className="flex-1 px-4 py-2.5 bg-white border border-[#D4EAEA] rounded-full text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
            {newsletterMsg && (
              <p className="mt-2 text-xs font-medium text-[#005B5B] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#168C45]" />
                <span>{newsletterMsg}</span>
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
