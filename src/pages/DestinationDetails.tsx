import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Compass,
  Hotel,
  MapPin,
  Plus,
  Utensils,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { TravelImage } from '../components/TravelImage';
import { formatINR } from '../utils/priceCalculator';
import { getCategoryAccentColor } from '../utils/categoryAccent';

export const DestinationDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    destinationsCatalog,
    tripConfig,
    addDestination,
    loadDestinationIntoPlanner,
  } = useTrip();

  const destination = destinationsCatalog.find((d) => d.id === id);

  if (!destination) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#004F50]">
          Destination Not Found
        </h1>
        <p className="text-sm text-[#4B6E6F]">
          The requested destination could not be found in our travel directory.
        </p>
        <Link
          to="/destinations"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#005B5B] text-white text-sm font-semibold hover:bg-[#004F50]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Browse All Destinations</span>
        </Link>
      </div>
    );
  }

  const isInTrip = tripConfig.selectedDestinationIds.includes(destination.id);
  const categoryColor = getCategoryAccentColor(destination.category);

  const handleBookDestination = () => {
    loadDestinationIntoPlanner(destination);
    navigate('/customize-trip');
  };

  const handleAddAndPlan = () => {
    addDestination(destination.id);
    navigate('/customize-trip');
  };

  const related = destinationsCatalog
    .filter((d) => d.id !== destination.id && d.state === destination.state)
    .slice(0, 3);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
      <div>
        <Link
          to="/destinations"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005B5B] hover:text-[#168C45] hover:underline mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Destinations</span>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 rounded-[22px] overflow-hidden bg-[#EAF9FC] border border-[#D4EAEA] aspect-[16/10] lg:aspect-auto lg:min-h-[380px] shadow-[0_8px_24px_rgba(0,79,80,0.10)]">
            <TravelImage
              src={destination.image}
              alt={`${destination.name}, ${destination.state}`}
              eager
              className="w-full h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 bg-white border border-[#D4EAEA] rounded-[22px] p-6 sm:p-7 flex flex-col justify-between shadow-[0_8px_24px_rgba(0,79,80,0.08)]">
            <div className="space-y-4">
              <div className="text-xs font-semibold flex flex-wrap items-center gap-1.5">
                <span className="text-[#4B6E6F]">{destination.region}</span>
                <span aria-hidden="true" className="text-[#4B6E6F]/60">·</span>
                <span className="text-[#005B5B]">{destination.state}</span>
                <span aria-hidden="true" className="text-[#4B6E6F]/60">·</span>
                <span style={{ color: categoryColor }}>{destination.category}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#004F50] leading-tight">
                {destination.name}
              </h1>

              <p className="text-sm text-[#184243] leading-relaxed">
                {destination.description}
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E8F2F2] text-xs">
                <div>
                  <span className="block text-[#4B6E6F]">Best Time to Visit</span>
                  <span className="font-semibold text-[#004F50]">
                    {destination.bestTimeToVisit}
                  </span>
                </div>
                <div>
                  <span className="block text-[#4B6E6F]">Recommended Duration</span>
                  <span className="font-semibold text-[#004F50] tabular-nums">
                    {destination.recommendedDays} Day{destination.recommendedDays > 1 ? 's' : ''}
                  </span>
                </div>
                <div>
                  <span className="block text-[#4B6E6F]">Est. Daily Expense</span>
                  <span className="font-semibold text-[#005B5B] tabular-nums">
                    {formatINR(destination.averageDailyExpense)} / day
                  </span>
                </div>
                <div>
                  <span className="block text-[#4B6E6F]">Coordinates</span>
                  <span className="font-mono text-[11px] text-[#004F50]">
                    {destination.latitude.toFixed(4)}° N, {destination.longitude.toFixed(4)}° E
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#E8F2F2] flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleBookDestination}
                className="flex-1 px-5 py-3 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-sm font-bold transition-colors text-center"
              >
                Book This Destination →
              </button>
              <button
                type="button"
                onClick={handleAddAndPlan}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-sm font-semibold transition-colors text-center"
              >
                <Plus className="w-4 h-4 text-[#F6C445]" />
                <span>{isInTrip ? 'View in Trip Planner' : 'Add to Current Trip'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-6 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <div>
            <h2 className="font-display text-xl font-bold text-[#005B5B] mb-2">
              Historical &amp; Cultural Importance
            </h2>
            <p className="text-sm text-[#184243] leading-relaxed">
              {destination.culturalImportance}
            </p>
          </div>

          {destination.darshanInfo && (
            <div className="bg-[#EAF9FC] border border-[#B9E9F4] rounded-xl p-4">
              <h3 className="font-display text-base font-semibold text-[#004F50] mb-1">
                Darshan &amp; Visiting Guidance
              </h3>
              <p className="text-sm text-[#184243] leading-relaxed">
                {destination.darshanInfo}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#E8F2F2]">
            <div>
              <h3 className="font-display text-base font-semibold text-[#004F50] flex items-center gap-2 mb-2.5">
                <Compass className="w-4 h-4 text-[#168C45]" />
                <span>Nearby Attractions</span>
              </h3>
              <ul className="space-y-1.5 text-sm text-[#184243]">
                {destination.nearbyPlaces.map((p) => (
                  <li key={p}>· {p}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-[#004F50] flex items-center gap-2 mb-2.5">
                <MapPin className="w-4 h-4 text-[#005B5B]" />
                <span>Famous Temples Nearby</span>
              </h3>
              <ul className="space-y-1.5 text-sm text-[#184243]">
                {destination.nearbyTemples.map((t) => (
                  <li key={t}>· {t}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-[#004F50] flex items-center gap-2 mb-2.5">
                <Utensils className="w-4 h-4 text-[#168C45]" />
                <span>Regional Food Specialties</span>
              </h3>
              <ul className="space-y-1.5 text-sm text-[#184243]">
                {destination.foodSpecialties.map((f) => (
                  <li key={f}>· {f}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-[#004F50] flex items-center gap-2 mb-2.5">
                <Hotel className="w-4 h-4 text-[#36B6D5]" />
                <span>Accommodation Options</span>
              </h3>
              <ul className="space-y-1.5 text-sm text-[#184243]">
                {destination.accommodationOptions.map((a) => (
                  <li key={a}>· {a}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="bg-white border border-[#D4EAEA] rounded-2xl p-6 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
            <h2 className="font-display text-lg font-bold text-[#005B5B] mb-3">
              Travel Distance from Major Cities
            </h2>
            <div className="divide-y divide-[#E8F2F2] text-sm">
              {destination.popularCityDistances.map((cd) => (
                <div key={cd.city} className="py-2.5 flex items-center justify-between gap-2 min-w-0">
                  <span className="text-[#184243] truncate">From {cd.city}</span>
                  <span className="font-semibold text-[#005B5B] tabular-nums shrink-0">
                    ~{cd.distanceKm} km
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#4B6E6F]">
              Approximate highway distances; exact door-to-door kilometers vary by route.
            </p>
          </div>

          <div className="bg-[#EAF9FC] border border-[#B9E9F4] rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#004F50] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#005B5B]" />
              <span>Geographic Location</span>
            </h2>
            <p className="text-xs text-[#184243] leading-relaxed">
              Latitude <span className="font-mono text-[#004F50]">{destination.latitude}</span>, Longitude{' '}
              <span className="font-mono text-[#004F50]">{destination.longitude}</span> ({destination.state}, India).
            </p>
            <a
              href={`https://www.openstreetmap.org/?mlat=${destination.latitude}&mlon=${destination.longitude}#map=12/${destination.latitude}/${destination.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center w-full px-4 py-2.5 rounded-full border border-[#005B5B] text-xs font-semibold text-[#005B5B] hover:bg-[#005B5B] hover:text-white transition-colors"
            >
              View Coordinates on OpenStreetMap →
            </a>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="pt-6 border-t border-[#D4EAEA]">
          <h2 className="font-display text-2xl font-bold text-[#004F50] mb-5">
            More Destinations in {destination.state}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((r) => (
              <Link
                key={r.id}
                to={`/destinations/${r.id}`}
                className="bg-white border border-[#D4EAEA] rounded-2xl p-4 flex items-center gap-4 hover:border-[#36B6D5] shadow-[0_8px_24px_rgba(0,79,80,0.06)] transition-colors"
              >
                <TravelImage
                  src={r.image}
                  alt={r.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="font-display text-base font-semibold text-[#004F50] truncate">
                    {r.name}
                  </h3>
                  <p className="text-xs text-[#4B6E6F] mt-0.5">
                    {r.category} · {r.recommendedDays}D
                  </p>
                  <p className="text-xs font-semibold text-[#005B5B] mt-1 tabular-nums">
                    {formatINR(r.averageDailyExpense)}/day
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
