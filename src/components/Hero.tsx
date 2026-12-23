import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  Layers,
  MapPin,
  Mountain,
  Palmtree,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { TRAVEL_IMAGES } from '../data/images';
import { TravelImage } from './TravelImage';
import { useTrip } from '../context/TripContext';
import { pickupCities } from '../data/routeDistances';

const HERO_SLIDES = [
  {
    src: TRAVEL_IMAGES.southBackwaters,
    title: 'Kerala Backwaters',
    subtitle: 'Alleppey · South India',
    alt: 'Kerala backwaters traditional houseboat framed by lush coconut palms and blue sky',
  },
  {
    src: TRAVEL_IMAGES.heroTaj,
    title: 'Taj Mahal at Sunrise',
    subtitle: 'Agra · North India',
    alt: 'Taj Mahal at sunrise with water reflection and gardens in India',
  },
  {
    src: TRAVEL_IMAGES.rajasthanFort,
    title: 'Royal Heritage Palaces',
    subtitle: 'Jaipur · Rajasthan',
    alt: 'Grand Rajput heritage fort and desert palace in Rajasthan, India',
  },
  {
    src: TRAVEL_IMAGES.northHimalayas,
    title: 'Himalayan Valleys & Ganga',
    subtitle: 'Rishikesh · Uttarakhand',
    alt: 'Himalayan foothills and emerald Ganga river valley in Rishikesh, North India',
  },
  {
    src: TRAVEL_IMAGES.southBeach,
    title: 'Sunlit Tropical Shores',
    subtitle: 'Coastal Retreat · South India',
    alt: 'Tropical palm-fringed coastline and turquoise sea in South India',
  },
];

const AUTO_SLIDE_INTERVAL_MS = 3800;

export const Hero: React.FC = () => {
  const [query, setQuery] = useState('');
  const [slideIdx, setSlideIdx] = useState(0);
  const [mountedSlides, setMountedSlides] = useState<number[]>([0]);
  const navigate = useNavigate();
  const { tripConfig, updateTripConfig } = useTrip();

  // Preload next slide cleanly after initial paint so LCP loads first
  useEffect(() => {
    const nextIdx = (slideIdx + 1) % HERO_SLIDES.length;
    const preloadTimer = window.setTimeout(() => {
      setMountedSlides((prev) =>
        prev.includes(nextIdx) ? prev : [...prev, nextIdx]
      );
    }, 650);

    const slideTimer = window.setTimeout(() => {
      setSlideIdx(nextIdx);
      setMountedSlides((prev) =>
        prev.includes(nextIdx) ? prev : [...prev, nextIdx]
      );
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => {
      window.clearTimeout(preloadTimer);
      window.clearTimeout(slideTimer);
    };
  }, [slideIdx]);

  const selectSlide = (targetIdx: number) => {
    setMountedSlides((prev) =>
      prev.includes(targetIdx) ? prev : [...prev, targetIdx]
    );
    setSlideIdx(targetIdx);
  };

  const currentSlide = HERO_SLIDES[slideIdx];
  const nextSlide = HERO_SLIDES[(slideIdx + 1) % HERO_SLIDES.length];
  const thirdSlide = HERO_SLIDES[(slideIdx + 2) % HERO_SLIDES.length];

  const handlePrevSlide = () => {
    selectSlide((slideIdx - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNextSlide = () => {
    selectSlide((slideIdx + 1) % HERO_SLIDES.length);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/destinations?q=${encodeURIComponent(trimmed)}` : '/destinations');
  };

  return (
    <section className="relative bg-[#FFF9EC]">
      <div className="relative min-h-[520px] sm:min-h-[600px] lg:min-h-[680px] flex items-center overflow-hidden">
        {/* Progressive Crossfading Full-Bleed Landscape Backdrop */}
        {HERO_SLIDES.map((slide, idx) => {
          if (!mountedSlides.includes(idx)) return null;
          return (
            <TravelImage
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              eager
              fetchPriority={idx === 0 ? 'high' : 'low'}
              className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
                idx === slideIdx
                  ? 'opacity-100 z-[1] animate-hero-kenburns'
                  : 'opacity-0 z-0 pointer-events-none'
              }`}
            />
          );
        })}

        {/* Layered Atmospheric Scrim: Crisp Cream Readability Left, Vibrant Tropical View Right */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-r from-[#FFF9EC]/96 via-[#FFF9EC]/82 lg:via-[#FFF9EC]/72 to-[#004F50]/25 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 z-[2] h-32 bg-gradient-to-t from-[#004F50]/35 via-[#004F50]/10 to-transparent pointer-events-none" />

        {/* Subtle Decorative Radial Glows */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -left-24 z-[2] w-96 h-96 rounded-full bg-[#B9E9F4]/35 blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-12 right-1/4 z-[2] w-80 h-80 rounded-full bg-[#F6C445]/20 blur-3xl pointer-events-none"
        />

        {/* Left & Right Circular Hero Navigation Arrows */}
        <button
          type="button"
          onClick={handlePrevSlide}
          aria-label="Previous featured landscape"
          className="hidden xl:flex absolute left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/90 hover:bg-[#005B5B] text-[#005B5B] hover:text-white border border-[#B9E9F4] items-center justify-center shadow-[0_8px_24px_rgba(0,79,80,0.18)] transition-all hover:scale-105"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={handleNextSlide}
          aria-label="Next featured landscape"
          className="hidden xl:flex absolute right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/90 hover:bg-[#005B5B] text-[#005B5B] hover:text-white border border-[#B9E9F4] items-center justify-center shadow-[0_8px_24px_rgba(0,79,80,0.18)] transition-all hover:scale-105"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="relative z-10 max-w-[1480px] mx-auto w-full px-4 sm:px-6 lg:px-14 xl:px-18 py-10 sm:py-16 pb-28 sm:pb-36">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Editorial Content Column */}
            <div className="lg:col-span-7 max-w-2xl min-w-0">
              <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-[#B9E9F4] shadow-xs mb-4 max-w-full">
                <Compass className="w-4 h-4 text-[#005B5B] shrink-0" />
                <span className="font-script text-base sm:text-xl md:text-2xl font-bold text-[#168C45] leading-snug">
                  North &amp; South India · Beaches, Hills, Temples &amp; Heritage
                </span>
              </div>

              <h1
                className="font-display text-[#004F50] font-bold tracking-tight leading-[1.06] drop-shadow-[0_2px_10px_rgba(255,249,236,0.9)]"
                style={{
                  fontSize: 'clamp(2rem, 4.7vw, 4.25rem)',
                  textWrap: 'balance',
                }}
              >
                Discover Incredible{' '}
                <span className="relative inline-block text-[#005B5B]">
                  India
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-1 h-2.5 rounded-full bg-[#F6C445]/80 -z-10"
                  />
                </span>
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#184243] leading-relaxed max-w-xl font-normal">
                Explore the beauty, culture, spirituality, and adventures of India—from Kerala backwaters and sunlit beaches to Himalayan peaks, royal palaces, and sacred temples.
              </p>

              {/* Hero Statistics Strip with Circular Icons & Vertical Separators */}
              <div className="mt-6 w-full sm:w-auto inline-grid grid-cols-1 sm:grid-cols-3 bg-white/92 backdrop-blur-md border border-[#B9E9F4] rounded-2xl px-4 sm:px-5 py-3 shadow-[0_12px_30px_rgba(0,79,80,0.12)] divide-y sm:divide-y-0 sm:divide-x divide-[#D4EAEA]">
                <div className="flex items-center gap-3 sm:pr-4 py-2 sm:py-0">
                  <span className="w-9 h-9 rounded-full bg-[#EAF9FC] border border-[#B9E9F4] flex items-center justify-center text-[#005B5B] shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-[#004F50] leading-tight tabular-nums">
                      92
                    </span>
                    <span className="block text-[11px] font-medium text-[#4B6E6F]">
                      Curated Destinations
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:px-4 py-2 sm:py-0">
                  <span className="w-9 h-9 rounded-full bg-[#FFF9EC] border border-[#F6C445]/60 flex items-center justify-center text-[#168C45] shrink-0">
                    <Layers className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-[#004F50] leading-tight tabular-nums">
                      15
                    </span>
                    <span className="block text-[11px] font-medium text-[#4B6E6F]">
                      Package Categories
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3 sm:pl-4 py-2 sm:py-0">
                  <span className="w-9 h-9 rounded-full bg-[#EAF9FC] border border-[#B9E9F4] flex items-center justify-center text-[#36B6D5] shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-sm font-bold text-[#004F50] leading-tight">
                      Live INR
                    </span>
                    <span className="block text-[11px] font-medium text-[#4B6E6F]">
                      Distance-Based Estimates
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-7 flex flex-col xs:flex-row sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  to="/customize-trip"
                  className="group inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-sm font-semibold transition-all shadow-[0_12px_28px_rgba(0,91,91,0.30)] hover:-translate-y-0.5 whitespace-nowrap"
                >
                  <span>Plan Your Trip</span>
                  <ArrowRight className="w-4 h-4 text-[#F6C445] transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/destinations"
                  className="inline-flex items-center justify-center px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-white/95 hover:bg-[#EAF9FC] text-[#004F50] border-2 border-[#005B5B] text-sm font-semibold transition-all shadow-sm hover:-translate-y-0.5 whitespace-nowrap"
                >
                  Explore Destinations →
                </Link>
              </div>
            </div>

            {/* Right Visual Showcase: Auto-Moving Layered Scenic Travel Postcard Collage */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="relative max-w-[460px] ml-auto py-4">
                {/* Decorative Dotted / Golden Frame Accent Behind Card */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-[32px] border-2 border-dashed border-[#F6C445]/75 rotate-2 pointer-events-none"
                />

                {/* Primary Framed Hero Destination Card with Progressive Crossfade & Ken Burns Motion */}
                <div className="relative rounded-[28px] overflow-hidden border-[5px] border-white bg-[#004F50] aspect-[4/3.6] shadow-[0_24px_56px_rgba(0,79,80,0.32)]">
                  {HERO_SLIDES.map((slide, idx) => {
                    if (!mountedSlides.includes(idx)) return null;
                    return (
                      <TravelImage
                        key={`card-${slide.src}`}
                        src={slide.src}
                        alt={slide.alt}
                        eager
                        fetchPriority={idx === 0 ? 'high' : 'low'}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                          idx === slideIdx
                            ? 'opacity-100 z-[1] animate-hero-kenburns'
                            : 'opacity-0 z-0 pointer-events-none'
                        }`}
                      />
                    );
                  })}
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#004F50]/90 via-[#004F50]/40 to-transparent pointer-events-none z-10" />

                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3 z-20">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F6C445] text-[#004F50] text-[10px] font-bold uppercase tracking-wider mb-1.5">
                        Featured Vista
                      </span>
                      <h2 className="font-display text-xl font-bold text-white leading-tight">
                        {currentSlide.title}
                      </h2>
                      <p className="text-xs text-[#B9E9F4] font-medium">
                        {currentSlide.subtitle}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handlePrevSlide}
                        aria-label="Previous vista"
                        className="w-8 h-8 rounded-full bg-white/20 hover:bg-[#F6C445] text-white hover:text-[#004F50] backdrop-blur-md flex items-center justify-center transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextSlide}
                        aria-label="Next vista"
                        className="w-8 h-8 rounded-full bg-white/20 hover:bg-[#F6C445] text-white hover:text-[#004F50] backdrop-blur-md flex items-center justify-center transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Floating Secondary Postcard Thumbnails (Auto-Cycle & Clickable to Jump) */}
                <button
                  type="button"
                  onClick={() => selectSlide((slideIdx + 1) % HERO_SLIDES.length)}
                  title={`Preview ${nextSlide.title}`}
                  className="group absolute -top-4 -right-4 w-28 h-20 rounded-2xl overflow-hidden border-[3px] border-white bg-[#004F50] shadow-[0_12px_28px_rgba(0,79,80,0.28)] rotate-3 hover:rotate-0 hover:scale-105 transition-all z-20"
                >
                  <TravelImage
                    key={`next-${nextSlide.src}`}
                    src={nextSlide.src}
                    alt={nextSlide.alt}
                    eager
                    fetchPriority="low"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-[#004F50]/85 text-[9px] font-semibold text-white px-1.5 py-0.5 truncate">
                    {nextSlide.title}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => selectSlide((slideIdx + 2) % HERO_SLIDES.length)}
                  title={`Preview ${thirdSlide.title}`}
                  className="group absolute -bottom-3 -left-6 w-32 h-22 rounded-2xl overflow-hidden border-[3px] border-white bg-[#004F50] shadow-[0_12px_28px_rgba(0,79,80,0.28)] -rotate-3 hover:rotate-0 hover:scale-105 transition-all z-20"
                >
                  <TravelImage
                    key={`third-${thirdSlide.src}`}
                    src={thirdSlide.src}
                    alt={thirdSlide.alt}
                    eager
                    fetchPriority="low"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-[#004F50]/85 text-[9px] font-semibold text-white px-1.5 py-0.5 truncate">
                    {thirdSlide.title}
                  </span>
                </button>

                {/* Slide Indicator Dots */}
                <div className="mt-5 flex items-center justify-end gap-1.5">
                  {HERO_SLIDES.map((s, idx) => (
                    <button
                      key={s.title}
                      type="button"
                      onClick={() => selectSlide(idx)}
                      aria-label={`Show ${s.title}`}
                      className={`h-2 rounded-full transition-all ${
                        idx === slideIdx
                          ? 'w-7 bg-[#F6C445] shadow-xs'
                          : 'w-2 bg-white/80 hover:bg-white'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Overlapping Tropical Category Tabs & White/Cream Booking Search Panel */}
      <div className="relative z-20 max-w-[1340px] mx-auto px-3 sm:px-6 lg:px-8 -mt-16 sm:-mt-24">
        {/* Category Tabs directly atop the floating panel */}
        <div className="flex flex-wrap items-end justify-between gap-2 sm:gap-3">
          <div className="flex flex-wrap items-end gap-1 sm:gap-1.5 max-w-full">
            {(
              [
                { value: 'Both North and South India', label: 'Pan-India', icon: Globe },
                { value: 'North India', label: 'North India', icon: Mountain },
                { value: 'South India', label: 'South India', icon: Palmtree },
              ] as const
            ).map((tab) => {
              const active = tripConfig.regionFilter === tab.value;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => updateTripConfig({ regionFilter: tab.value })}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-t-2xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap border border-b-0 ${
                    active
                      ? 'bg-[#005B5B] text-white border-[#005B5B] shadow-sm'
                      : 'bg-white/95 text-[#004F50] border-[#B9E9F4] hover:bg-[#EAF9FC]'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${active ? 'text-[#F6C445]' : 'text-[#005B5B]'}`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            to="/packages"
            className="hidden sm:inline-flex items-center gap-1 px-4 py-1.5 mb-1.5 rounded-full bg-white/95 border border-[#B9E9F4] text-xs font-semibold text-[#005B5B] hover:text-[#168C45] transition-colors shadow-xs"
          >
            Browse 15 Tour Package Categories →
          </Link>
        </div>

        <form
          onSubmit={handleSearch}
          className="bg-white/98 backdrop-blur-md rounded-2xl rounded-tl-none border border-[#B9E9F4] shadow-[0_20px_50px_rgba(0,79,80,0.16)] p-4 sm:p-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end lg:divide-x lg:divide-[#E8F2F2]">
            <div className="sm:col-span-2 lg:col-span-4 lg:pr-4 min-w-0">
              <label
                htmlFor="hero-dest-search"
                className="block text-xs font-bold text-[#004F50] mb-1.5"
              >
                Where would you like to travel?
              </label>
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-[#005B5B] absolute left-3.5 pointer-events-none" />
                <input
                  id="hero-dest-search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Taj Mahal, Munnar, Tirupati, Goa..."
                  className="w-full min-w-0 pl-10 pr-3 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] placeholder:text-[#4B6E6F] focus:outline-none focus:border-[#005B5B]"
                />
              </div>
            </div>

            <div className="lg:col-span-3 lg:px-4 min-w-0">
              <label
                htmlFor="hero-pickup-city"
                className="block text-xs font-bold text-[#004F50] mb-1.5"
              >
                Pickup Hub
              </label>
              <div className="relative flex items-center">
                <MapPin className="w-4 h-4 text-[#005B5B] absolute left-3.5 pointer-events-none" />
                <select
                  id="hero-pickup-city"
                  value={tripConfig.pickupCityId}
                  onChange={(e) =>
                    updateTripConfig({
                      pickupCityId: e.target.value,
                      useCustomPickup: false,
                    })
                  }
                  className="w-full min-w-0 pl-10 pr-3 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
                >
                  {pickupCities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name} ({city.region})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="lg:col-span-2 lg:px-4 min-w-0">
              <label
                htmlFor="hero-region-select"
                className="block text-xs font-bold text-[#004F50] mb-1.5"
              >
                Region
              </label>
              <div className="relative flex items-center">
                <Compass className="w-4 h-4 text-[#005B5B] absolute left-3.5 pointer-events-none" />
                <select
                  id="hero-region-select"
                  value={tripConfig.regionFilter}
                  onChange={(e) =>
                    updateTripConfig({
                      regionFilter: e.target.value as
                        | 'North India'
                        | 'South India'
                        | 'Both North and South India',
                    })
                  }
                  className="w-full min-w-0 pl-10 pr-3 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
                >
                  <option value="Both North and South India">Pan-India</option>
                  <option value="North India">North India</option>
                  <option value="South India">South India</option>
                </select>
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-3 lg:pl-4 flex flex-col sm:flex-row gap-2 min-w-0">
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-[#005B5B] hover:bg-[#004F50] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Search Places
              </button>
              <button
                type="button"
                onClick={() => navigate('/customize-trip')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shadow-[0_6px_16px_rgba(246,196,69,0.35)]"
              >
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Estimate Price</span>
              </button>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E8F2F2] flex flex-wrap items-center justify-between gap-2 text-xs text-[#4B6E6F]">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#168C45]" />
              <span>
                Active trip draft:{' '}
                <strong className="text-[#004F50]">
                  {tripConfig.selectedDestinationIds.length}
                </strong>{' '}
                stops ·{' '}
                <strong className="text-[#004F50] tabular-nums">
                  {tripConfig.travelers.adults +
                    tripConfig.travelers.children +
                    tripConfig.travelers.seniorCitizens}
                </strong>{' '}
                travelers
              </span>
            </span>
            <span className="text-[#005B5B] font-semibold">
              Instant road distance &amp; per-person INR breakdown
            </span>
          </div>
        </form>
      </div>
    </section>
  );
};
