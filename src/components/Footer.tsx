import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#004F50] text-[#FFF9EC] border-t border-[#005B5B] no-print">
      <div className="max-w-[1480px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-3 font-display text-2xl font-bold text-white tracking-tight"
            >
              <span className="w-12 h-11 rounded-xl bg-[#FDF1E5] border border-[#F6C445]/60 p-0.5 flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                <img
                  src="/assets/aistudio/image_abfcafb4.png"
                  alt="Explore India logo"
                  className="w-full h-full object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span>Explore India</span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#FFF9EC]/85">
              North &amp; South India beaches, misty hills, heritage landmarks, and sacred temple circuits with transparent custom trip planning.
            </p>
            <p className="mt-4 text-xs text-[#FFF9EC]/70 leading-relaxed">
              Note: Distances, travel times, and INR prices shown across this frontend app are indicative sample estimates for planning only and not live carrier quotes.
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-[#F6C445] mb-4">
              Explore Regions
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FFF9EC]/85">
              <li>
                <Link to="/north-india" className="hover:text-[#F6C445] transition-colors">
                  North India Destinations
                </Link>
              </li>
              <li>
                <Link to="/south-india" className="hover:text-[#F6C445] transition-colors">
                  South India Destinations
                </Link>
              </li>
              <li>
                <Link to="/destinations" className="hover:text-[#F6C445] transition-colors">
                  All India Directory
                </Link>
              </li>
              <li>
                <Link to="/temples" className="hover:text-[#F6C445] transition-colors">
                  Temples &amp; Spiritual Tourism
                </Link>
              </li>
              <li>
                <Link to="/packages" className="hover:text-[#F6C445] transition-colors">
                  Curated Tour Packages
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-[#F6C445] mb-4">
              Trip Tools
            </h3>
            <ul className="space-y-2.5 text-sm text-[#FFF9EC]/85">
              <li>
                <Link to="/customize-trip" className="hover:text-[#F6C445] transition-colors">
                  Customize Your Trip
                </Link>
              </li>
              <li>
                <Link to="/booking-enquiry" className="hover:text-[#F6C445] transition-colors">
                  Booking &amp; Enquiry
                </Link>
              </li>
              <li>
                <Link to="/my-trips" className="hover:text-[#F6C445] transition-colors">
                  My Saved Trips
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#F6C445] transition-colors">
                  Business Dashboard (Demo)
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#F6C445] transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-[#F6C445] mb-4">
              Travel Desk Contact
            </h3>
            <ul className="space-y-3 text-sm text-[#FFF9EC]/85">
              <li className="flex items-start gap-2.5 min-w-0">
                <MapPin className="w-4 h-4 text-[#36B6D5] shrink-0 mt-0.5" />
                <span className="text-left text-[#FFF9EC]/85 leading-relaxed break-words min-w-0">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      '42 Connaught Circus, New Delhi 110001'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F6C445] hover:underline transition-colors"
                  >
                    42 Connaught Circus, New Delhi
                  </a>{' '}
                  &amp;{' '}
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      '18 Jubilee Hills Road No. 36, Hyderabad 500033'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#F6C445] hover:underline transition-colors"
                  >
                    18 Jubilee Hills, Hyderabad
                  </a>{' '}
                  (Sample Offices)
                </span>
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <Phone className="w-4 h-4 text-[#36B6D5] shrink-0" />
                <a href="tel:+919876543210" className="hover:text-[#F6C445] transition-colors tabular-nums break-all">
                  +91 98765 43210
                </a>
              </li>
              <li className="flex items-center gap-2.5 min-w-0">
                <Mail className="w-4 h-4 text-[#36B6D5] shrink-0" />
                <a
                  href="mailto:hello@exploreindia-tours.example"
                  className="hover:text-[#F6C445] transition-colors break-all"
                >
                  hello@exploreindia-tours.example
                </a>
              </li>
            </ul>
            <div className="mt-5">
              <Link
                to="/contact"
                className="inline-flex items-center px-5 py-2.5 text-xs font-bold rounded-full bg-[#F6C445] text-[#004F50] hover:bg-[#e5b334] transition-colors whitespace-nowrap shadow-sm"
              >
                Send Travel Enquiry →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-12 pt-6 border-t border-[#FFF9EC]/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#FFF9EC]/75">
          <span>&copy; {new Date().getFullYear()} Explore India – North &amp; South India Tourism.</span>
          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <Link to="/about" className="hover:text-[#F6C445] transition-colors">
              About
            </Link>
            <Link to="/contact" className="hover:text-[#F6C445] transition-colors">
              Contact &amp; FAQ
            </Link>
            <Link to="/dashboard" className="hover:text-[#F6C445] transition-colors">
              Demo Analytics
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
