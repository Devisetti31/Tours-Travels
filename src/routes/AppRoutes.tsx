import React, { Suspense, lazy, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Home } from '../pages/Home';

const loadNorthIndia = () =>
  import('../pages/NorthIndia').then((m) => ({ default: m.NorthIndia }));
const loadSouthIndia = () =>
  import('../pages/SouthIndia').then((m) => ({ default: m.SouthIndia }));
const loadDestinations = () =>
  import('../pages/Destinations').then((m) => ({ default: m.Destinations }));
const loadDestinationDetails = () =>
  import('../pages/DestinationDetails').then((m) => ({ default: m.DestinationDetails }));
const loadTemples = () => import('../pages/Temples').then((m) => ({ default: m.Temples }));
const loadPackages = () => import('../pages/Packages').then((m) => ({ default: m.Packages }));
const loadPackageDetails = () =>
  import('../pages/PackageDetails').then((m) => ({ default: m.PackageDetails }));
const loadCustomizeTrip = () =>
  import('../pages/CustomizeTrip').then((m) => ({ default: m.CustomizeTrip }));
const loadBookingEnquiry = () =>
  import('../pages/BookingEnquiry').then((m) => ({ default: m.BookingEnquiry }));
const loadMyTrips = () => import('../pages/MyTrips').then((m) => ({ default: m.MyTrips }));
const loadAbout = () => import('../pages/About').then((m) => ({ default: m.About }));
const loadContact = () => import('../pages/Contact').then((m) => ({ default: m.Contact }));
const loadDashboard = () =>
  import('../pages/Dashboard').then((m) => ({ default: m.Dashboard }));
const loadNotFound = () => import('../pages/NotFound').then((m) => ({ default: m.NotFound }));

const routeLoaders: Record<string, () => Promise<unknown>> = {
  '/north-india': loadNorthIndia,
  '/south-india': loadSouthIndia,
  '/destinations': loadDestinations,
  '/temples': loadTemples,
  '/packages': loadPackages,
  '/customize-trip': loadCustomizeTrip,
  '/booking-enquiry': loadBookingEnquiry,
  '/my-trips': loadMyTrips,
  '/about': loadAbout,
  '/contact': loadContact,
  '/dashboard': loadDashboard,
};

const prefetchedRoutes = new Set<string>();

export const prefetchRoute = (path: string): void => {
  const cleanPath = path.split(/[?#]/)[0];
  let key = cleanPath;
  let loader = routeLoaders[cleanPath];

  if (!loader && cleanPath.startsWith('/destinations/')) {
    key = '/destinations/:id';
    loader = loadDestinationDetails;
  } else if (!loader && cleanPath.startsWith('/packages/')) {
    key = '/packages/:id';
    loader = loadPackageDetails;
  }

  if (!loader || prefetchedRoutes.has(key)) {
    return;
  }

  prefetchedRoutes.add(key);
  void loader().catch(() => {
    prefetchedRoutes.delete(key);
  });
};

const NorthIndia = lazy(loadNorthIndia);
const SouthIndia = lazy(loadSouthIndia);
const Destinations = lazy(loadDestinations);
const DestinationDetails = lazy(loadDestinationDetails);
const Temples = lazy(loadTemples);
const Packages = lazy(loadPackages);
const PackageDetails = lazy(loadPackageDetails);
const CustomizeTrip = lazy(loadCustomizeTrip);
const BookingEnquiry = lazy(loadBookingEnquiry);
const MyTrips = lazy(loadMyTrips);
const About = lazy(loadAbout);
const Contact = lazy(loadContact);
const Dashboard = lazy(loadDashboard);
const NotFound = lazy(loadNotFound);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const PageLoader: React.FC = () => (
  <div className="max-w-[1400px] mx-auto px-4 py-16">
    <div className="h-8 w-56 max-w-full bg-[#B9E9F4]/60 rounded-lg animate-pulse mb-4" />
    <div className="h-4 w-full max-w-96 bg-[#D4EAEA] rounded animate-pulse mb-8" />
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="h-64 bg-white border border-[#D4EAEA] rounded-2xl animate-pulse" />
      <div className="h-64 bg-white border border-[#D4EAEA] rounded-2xl animate-pulse" />
      <div className="h-64 bg-white border border-[#D4EAEA] rounded-2xl animate-pulse" />
    </div>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/north-india" element={<NorthIndia />} />
          <Route path="/south-india" element={<SouthIndia />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/:id" element={<DestinationDetails />} />
          <Route path="/temples" element={<Temples />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:id" element={<PackageDetails />} />
          <Route path="/customize-trip" element={<CustomizeTrip />} />
          <Route path="/booking-enquiry" element={<BookingEnquiry />} />
          <Route path="/my-trips" element={<MyTrips />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </>
  );
};
