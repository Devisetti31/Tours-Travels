import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, Plane, Search, X } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { prefetchRoute } from '../routes/AppRoutes';

const navItems = [
  { to: '/', label: 'Home' },
  { to: '/north-india', label: 'North India' },
  { to: '/south-india', label: 'South India' },
  { to: '/destinations', label: 'Destinations' },
  { to: '/temples', label: 'Temples' },
  { to: '/packages', label: 'Tour Packages' },
  { to: '/my-trips', label: 'My Trips' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact Us' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [regionsOpen, setRegionsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { savedTrips } = useTrip();

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setRegionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickQuery.trim();
    setSearchOpen(false);
    setQuickQuery('');
    navigate(q ? `/destinations?q=${encodeURIComponent(q)}` : '/destinations');
  };

  return (
    <header className="sticky top-0 z-40 bg-[#E7F8FC]/95 backdrop-blur-md text-[#004F50] border-b border-[#B9E9F4] shadow-[0_4px_20px_rgba(0,79,80,0.08)] no-print">
      <div className="max-w-[1480px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link
          to="/"
          onMouseEnter={() => prefetchRoute('/')}
          onFocus={() => prefetchRoute('/')}
          className="inline-flex items-center gap-2 sm:gap-2.5 font-display text-base sm:text-xl font-bold tracking-tight text-[#005B5B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F6C445]"
        >
          <span className="w-10 h-9 sm:w-12 sm:h-11 rounded-xl bg-[#FDF1E5] border border-[#005B5B]/15 p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
            <img
              src="/assets/aistudio/image_abfcafb4.png"
              alt="Explore India logo"
              className="w-full h-full object-contain"
              decoding="async"
            />
          </span>
          <span>Explore India</span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-1 text-[13px] font-medium"
        >
          <NavLink
            to="/"
            end
            onMouseEnter={() => prefetchRoute('/')}
            onFocus={() => prefetchRoute('/')}
            className={({ isActive }) =>
              `whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full transition-colors duration-150 ${
                isActive
                  ? 'bg-[#005B5B] text-white font-semibold shadow-sm'
                  : 'text-[#004F50] hover:bg-[#B9E9F4]/60 hover:text-[#005B5B]'
              }`
            }
          >
            Home
          </NavLink>

          <div ref={dropdownRef} className="relative flex items-center">
            <NavLink
              to="/north-india"
              onMouseEnter={() => prefetchRoute('/north-india')}
              onFocus={() => prefetchRoute('/north-india')}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#005B5B] text-white font-semibold shadow-sm'
                    : 'text-[#004F50] hover:bg-[#B9E9F4]/60 hover:text-[#005B5B]'
                }`
              }
            >
              North India
            </NavLink>
            <NavLink
              to="/south-india"
              onMouseEnter={() => prefetchRoute('/south-india')}
              onFocus={() => prefetchRoute('/south-india')}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#005B5B] text-white font-semibold shadow-sm'
                    : 'text-[#004F50] hover:bg-[#B9E9F4]/60 hover:text-[#005B5B]'
                }`
              }
            >
              South India
            </NavLink>
            <button
              type="button"
              onClick={() => setRegionsOpen((prev) => !prev)}
              aria-expanded={regionsOpen}
              aria-label="Explore India categories dropdown"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[#004F50] hover:bg-[#B9E9F4]/60 hover:text-[#005B5B] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  regionsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {regionsOpen && (
              <div className="absolute left-0 top-full mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white border border-[#B9E9F4] rounded-2xl shadow-[0_14px_32px_rgba(0,79,80,0.16)] p-2 z-50">
                <Link
                  to="/north-india"
                  onMouseEnter={() => prefetchRoute('/north-india')}
                  onFocus={() => prefetchRoute('/north-india')}
                  onClick={() => setRegionsOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC] hover:text-[#005B5B]"
                >
                  North India Tourism
                  <span className="block text-[11px] font-normal text-[#4B6E6F]">
                    Taj Mahal, Rajasthan, Kashmir &amp; Himalayas
                  </span>
                </Link>
                <Link
                  to="/south-india"
                  onMouseEnter={() => prefetchRoute('/south-india')}
                  onFocus={() => prefetchRoute('/south-india')}
                  onClick={() => setRegionsOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC] hover:text-[#005B5B]"
                >
                  South India Tourism
                  <span className="block text-[11px] font-normal text-[#4B6E6F]">
                    Kerala, Tamil Nadu, AP, Telangana &amp; Karnataka
                  </span>
                </Link>
                <Link
                  to="/temples"
                  onMouseEnter={() => prefetchRoute('/temples')}
                  onFocus={() => prefetchRoute('/temples')}
                  onClick={() => setRegionsOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#004F50] hover:bg-[#FFF9EC] hover:text-[#005B5B]"
                >
                  Temples &amp; Spiritual Yatra
                  <span className="block text-[11px] font-normal text-[#4B6E6F]">
                    Sacred pilgrimage shrines &amp; darshan circuits
                  </span>
                </Link>
                <Link
                  to="/dashboard"
                  onMouseEnter={() => prefetchRoute('/dashboard')}
                  onFocus={() => prefetchRoute('/dashboard')}
                  onClick={() => setRegionsOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC] hover:text-[#005B5B]"
                >
                  Demo Analytics Dashboard
                  <span className="block text-[11px] font-normal text-[#4B6E6F]">
                    Local catalog &amp; enquiry insights
                  </span>
                </Link>
              </div>
            )}
          </div>

          {navItems
            .filter(
              (i) => i.to !== '/' && i.to !== '/north-india' && i.to !== '/south-india'
            )
            .map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 px-3.5 py-1.5 rounded-full transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#005B5B] text-white font-semibold shadow-sm'
                      : 'text-[#004F50] hover:bg-[#B9E9F4]/60 hover:text-[#005B5B]'
                  }`
                }
              >
                {item.label}
                {item.to === '/my-trips' && savedTrips.length > 0
                  ? ` (${savedTrips.length})`
                  : ''}
              </NavLink>
            ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search destinations"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white border border-[#B9E9F4] text-[#005B5B] hover:bg-[#EAF9FC] shadow-xs transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            to="/customize-trip"
            onMouseEnter={() => prefetchRoute('/customize-trip')}
            onFocus={() => prefetchRoute('/customize-trip')}
            className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2 text-xs sm:text-[13px] font-semibold text-white bg-[#005B5B] hover:bg-[#004F50] rounded-full transition-colors duration-150 whitespace-nowrap shrink-0 shadow-[0_6px_16px_rgba(0,91,91,0.24)]"
          >
            <Plane className="w-3.5 h-3.5 text-[#F6C445]" />
            <span>Plan Your Trip</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#B9E9F4] bg-white text-[#005B5B] hover:bg-[#EAF9FC] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#B9E9F4] bg-[#EAF9FC] px-3 sm:px-6 lg:px-8 py-3">
          <form
            onSubmit={handleQuickSearch}
            className="max-w-2xl mx-auto flex items-center gap-2"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#005B5B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoFocus
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search destinations, temples, beaches, hill stations..."
                className="w-full min-w-0 pl-10 pr-3 sm:pr-4 py-2 rounded-full bg-white border border-[#B9E9F4] text-sm text-[#004F50] placeholder:text-[#4B6E6F] focus:outline-none focus:border-[#005B5B]"
              />
            </div>
            <button
              type="submit"
              className="px-3.5 sm:px-4 py-2 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {mobileOpen && (
        <div className="xl:hidden border-t border-[#B9E9F4] bg-[#FFF9EC] text-[#004F50] px-4 py-4 space-y-1 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-4 py-2.5 rounded-full text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#005B5B] text-white font-semibold'
                    : 'text-[#004F50] hover:bg-[#B9E9F4]/60 hover:text-[#005B5B]'
                }`
              }
            >
              {item.label}
              {item.to === '/my-trips' && savedTrips.length > 0
                ? ` (${savedTrips.length})`
                : ''}
            </NavLink>
          ))}
          <NavLink
            to="/dashboard"
            onClick={() => setMobileOpen(false)}
            className="block px-4 py-2.5 rounded-full text-sm font-medium text-[#004F50] hover:bg-[#B9E9F4]/60"
          >
            Business Dashboard (Demo)
          </NavLink>
          <div className="pt-2">
            <Link
              to="/customize-trip"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 w-full text-center px-4 py-3 rounded-full text-sm font-semibold text-white bg-[#005B5B] hover:bg-[#004F50]"
            >
              <Plane className="w-4 h-4 text-[#F6C445]" />
              <span>Plan Your Trip →</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
