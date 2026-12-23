import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, Download, Edit3, Trash2 } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { formatINR } from '../utils/priceCalculator';
import { buildValidatedTripSummary } from '../utils/tripSummary';
import { downloadTripPdf } from '../utils/pdfGenerator';
import { Destination } from '../types/travel';

export const MyTrips: React.FC = () => {
  const navigate = useNavigate();
  const {
    savedTrips,
    enquiries,
    destinationsCatalog,
    loadSavedTripIntoPlanner,
    deleteSavedTrip,
    duplicateSavedTrip,
  } = useTrip();

  const resolveDestinations = (ids: string[]): Destination[] =>
    ids
      .map((id) => destinationsCatalog.find((d) => d.id === id))
      .filter((d): d is Destination => Boolean(d));

  const handleEditTrip = (tripId: string) => {
    loadSavedTripIntoPlanner(tripId);
    navigate('/customize-trip');
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-script text-xl font-bold text-[#168C45] mb-0.5">
            Browser-Saved Trip Plans &amp; Enquiries
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#004F50]">
            My Saved Trips
          </h1>
          <p className="mt-1.5 text-sm text-[#4B6E6F]">
            Trips and enquiries are stored locally in your browser’s LocalStorage and persist across page refreshes.
          </p>
        </div>

        <Link
          to="/customize-trip"
          className="px-5 py-2.5 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-sm font-bold transition-colors whitespace-nowrap"
        >
          Plan a New Trip →
        </Link>
      </div>

      {savedTrips.length === 0 ? (
        <div className="bg-white border border-[#D4EAEA] rounded-[22px] p-12 text-center space-y-3 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <h2 className="font-display text-xl font-bold text-[#004F50]">
            No Saved Trips Yet
          </h2>
          <p className="text-sm text-[#4B6E6F] max-w-md mx-auto">
            Use the Custom Trip Planner to choose destinations, vehicles, and stays, then click “Save Trip” to manage multiple itineraries here.
          </p>
          <Link
            to="/customize-trip"
            className="inline-block mt-2 px-5 py-2.5 rounded-full bg-[#005B5B] text-white text-sm font-semibold hover:bg-[#004F50]"
          >
            Open Custom Trip Planner
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedTrips.map((trip) => {
            const dests = resolveDestinations(trip.selectedDestinationIds);
            const summary = buildValidatedTripSummary(trip, dests);
            const { breakdown, itinerary, pickup } = summary;

            return (
              <article
                key={trip.id}
                className="bg-white border border-[#D4EAEA] rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.07)]"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-semibold text-[#168C45]">
                        {pickup.name} · {breakdown.days}D / {breakdown.nights}N ·{' '}
                        {breakdown.totalDistanceKm} km
                      </span>
                      <h2 className="font-display text-xl font-bold text-[#004F50] mt-0.5">
                        {summary.validatedTitle}
                      </h2>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-[11px] text-[#4B6E6F]">
                        Est. Total
                      </span>
                      <span className="text-lg font-bold text-[#005B5B] tabular-nums">
                        {formatINR(breakdown.totalEstimatedPrice)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[#184243]">
                    <strong className="text-[#004F50]">Route:</strong>{' '}
                    {dests.map((d) => d.name).join(' → ') || 'No destinations selected'}
                  </p>

                  <p className="text-xs text-[#4B6E6F] tabular-nums">
                    Dates: {summary.startDateDisplay} to {summary.endDateDisplay} · Travelers:{' '}
                    {breakdown.totalPassengers} · Cost/person:{' '}
                    {formatINR(breakdown.costPerPerson)}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E8F2F2] flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEditTrip(trip.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#005B5B] text-white text-xs font-semibold hover:bg-[#004F50]"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#F6C445]" />
                    <span>Continue Planning</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => duplicateSavedTrip(trip.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#D4EAEA] bg-[#FFF9EC] text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC]"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => downloadTripPdf(trip, dests, breakdown, itinerary)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#D4EAEA] bg-[#FFF9EC] text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC]"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteSavedTrip(trip.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#d64545]/35 text-xs font-semibold text-[#d64545] hover:bg-[#FFF9EC] sm:ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <section className="pt-6 border-t border-[#D4EAEA] space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#004F50]">
          Recent Enquiries ({enquiries.length})
        </h2>

        {enquiries.length === 0 ? (
          <p className="text-sm text-[#4B6E6F]">
            No enquiries submitted yet. Finalize a trip and submit an enquiry to keep its reference record here.
          </p>
        ) : (
          <div className="bg-white border border-[#D4EAEA] rounded-2xl overflow-hidden shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-sm">
                <thead className="bg-[#EAF9FC] text-xs text-[#004F50] border-b border-[#D4EAEA]">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Reference</th>
                    <th className="py-3 px-4 font-semibold">Traveler</th>
                    <th className="py-3 px-4 font-semibold">Trip</th>
                    <th className="py-3 px-4 font-semibold">Duration</th>
                    <th className="py-3 px-4 font-semibold text-right">Estimate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8F2F2]">
                  {enquiries.map((enq) => (
                    <tr key={enq.referenceNumber}>
                      <td className="py-3 px-4 font-mono text-xs text-[#005B5B] font-semibold">
                        {enq.referenceNumber}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium text-[#004F50]">
                          {enq.customerName}
                        </span>
                        <span className="block text-xs text-[#4B6E6F]">
                          {enq.mobileNumber}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#4B6E6F]">
                        {enq.tripConfig.title}
                      </td>
                      <td className="py-3 px-4 text-xs tabular-nums text-[#4B6E6F]">
                        {enq.priceBreakdown.days}D / {enq.priceBreakdown.nights}N
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-[#005B5B] tabular-nums">
                        {formatINR(enq.priceBreakdown.totalEstimatedPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
