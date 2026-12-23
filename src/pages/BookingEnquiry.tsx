import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  Printer,
  Share2,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { useTripCalculator } from '../hooks/useTripCalculator';
import { resolvePickupPoint } from '../utils/distanceCalculator';
import { PriceBreakdown } from '../components/PriceBreakdown';
import { buildWhatsAppShareUrl, downloadTripPdf } from '../utils/pdfGenerator';
import { formatDisplayDate } from '../utils/destinationMeta';
import { BookingEnquiry as BookingEnquiryType } from '../types/travel';

export const BookingEnquiry: React.FC = () => {
  const { tripConfig, addBookingEnquiry } = useTrip();
  const {
    selectedDestinations,
    dateValidation,
    breakdown,
    itinerary,
    validatedTitle,
    selectedVehicle,
    selectedHotel,
  } = useTripCalculator();

  const pickup = resolvePickupPoint(tripConfig);

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedEnquiry, setSubmittedEnquiry] =
    useState<BookingEnquiryType | null>(null);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (customerName.trim().length < 2) {
      next.customerName = 'Please enter your full name.';
    }
    if (!/^[6-9]\d{9}$/.test(mobileNumber.trim().replace(/\s+/g, ''))) {
      next.mobileNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (selectedDestinations.length === 0) {
      next.destinations = 'Select at least one destination in the Trip Planner before submitting.';
    }
    if (!dateValidation.isValidDateRange) {
      next.destinations = dateValidation.errorMessage || 'Please select valid travel dates in the Trip Planner.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const ref = `EI-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const record: BookingEnquiryType = {
      referenceNumber: ref,
      customerName: customerName.trim(),
      mobileNumber: mobileNumber.trim(),
      email: email.trim(),
      specialRequirements: specialRequirements.trim(),
      tripConfig: { ...tripConfig, title: validatedTitle },
      priceBreakdown: { ...breakdown },
      createdAt: new Date().toISOString(),
    };

    addBookingEnquiry(record);
    setSubmittedEnquiry(record);
  };

  const handleDownloadPdf = () => {
    downloadTripPdf(
      tripConfig,
      selectedDestinations,
      breakdown,
      itinerary,
      submittedEnquiry?.referenceNumber
    );
  };

  const whatsAppUrl = buildWhatsAppShareUrl(
    tripConfig,
    selectedDestinations,
    breakdown,
    submittedEnquiry?.referenceNumber
  );

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div>
        <p className="font-script text-xl font-bold text-[#168C45] mb-0.5">
          Trip Enquiry &amp; Summary Export
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#004F50]">
          Booking &amp; Travel Enquiry
        </h1>
        <p className="mt-1.5 text-sm text-[#4B6E6F] max-w-2xl">
          Review your itinerary details and submit an enquiry locally. No online payment is collected and enquiries generate a client-side reference number for planning.
        </p>
      </div>

      {submittedEnquiry && (
        <div className="bg-[#EAF9FC] border border-[#36B6D5] rounded-[22px] p-6 space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#168C45] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#004F50]">
                Enquiry Saved Locally · Ref: {submittedEnquiry.referenceNumber}
              </h2>
              <p className="text-sm text-[#184243] mt-1">
                Your trip enquiry for <strong className="text-[#004F50]">{submittedEnquiry.customerName}</strong> has been stored in this browser’s LocalStorage. Because this is a frontend-only planning app, no payment has been processed and this is not a confirmed carrier reservation.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-xs font-bold"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF Summary</span>
            </button>
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-xs font-semibold"
            >
              <Share2 className="w-3.5 h-3.5 text-[#F6C445]" />
              <span>Share on WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6 min-w-0">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-4 no-print shadow-[0_8px_24px_rgba(0,79,80,0.07)]"
          >
            <h2 className="font-display text-xl font-bold text-[#005B5B]">
              Traveler Contact Details
            </h2>

            {errors.destinations && (
              <p className="p-3 rounded-xl bg-[#FFF9EC] border border-[#d64545] text-xs font-medium text-[#d64545]">
                {errors.destinations}{' '}
                <Link to="/customize-trip" className="underline font-bold">
                  Open Trip Planner
                </Link>
              </p>
            )}

            <div>
              <label
                htmlFor="enquiry-name"
                className="block text-xs font-medium text-[#4B6E6F] mb-1"
              >
                Full Name *
              </label>
              <input
                id="enquiry-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g., Karthikeya Sharma"
                className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
              />
              {errors.customerName && (
                <p className="text-xs text-[#d64545] mt-1">{errors.customerName}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="enquiry-phone"
                  className="block text-xs font-medium text-[#4B6E6F] mb-1"
                >
                  Mobile Number (10 digits) *
                </label>
                <input
                  id="enquiry-phone"
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] tabular-nums focus:outline-none focus:border-[#005B5B]"
                />
                {errors.mobileNumber && (
                  <p className="text-xs text-[#d64545] mt-1">{errors.mobileNumber}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="enquiry-email"
                  className="block text-xs font-medium text-[#4B6E6F] mb-1"
                >
                  Email Address *
                </label>
                <input
                  id="enquiry-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="traveler@example.com"
                  className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
                />
                {errors.email && (
                  <p className="text-xs text-[#d64545] mt-1">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="enquiry-notes"
                className="block text-xs font-medium text-[#4B6E6F] mb-1"
              >
                Special Requirements (Optional)
              </label>
              <textarea
                id="enquiry-notes"
                rows={3}
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
                placeholder="Wheelchair assistance, ground-floor rooms for senior citizens, specific darshan timings..."
                className="w-full px-3.5 py-2.5 bg-[#FFF9EC] border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] focus:outline-none focus:border-[#005B5B]"
              />
            </div>

            <div className="pt-2 flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-sm font-bold transition-colors shadow-[0_6px_16px_rgba(246,196,69,0.28)]"
              >
                Submit Enquiry →
              </button>
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full border border-[#D4EAEA] bg-[#FFF9EC] text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC]"
              >
                <Download className="w-4 h-4" />
                <span>Download Trip Summary as PDF</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full border border-[#D4EAEA] bg-[#FFF9EC] text-xs font-semibold text-[#004F50] hover:bg-[#EAF9FC]"
              >
                <Printer className="w-4 h-4" />
                <span>Print Trip Details</span>
              </button>
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-xs font-semibold text-white transition-colors"
              >
                <Share2 className="w-4 h-4 text-[#F6C445]" />
                <span>Share Trip on WhatsApp</span>
              </a>
            </div>
          </form>

          <div className="bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-4 shadow-[0_8px_24px_rgba(0,79,80,0.06)]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#004F50]">
                Configured Trip Summary
              </h2>
              <Link
                to="/customize-trip"
                className="text-xs font-semibold text-[#005B5B] hover:text-[#168C45] hover:underline no-print"
              >
                Edit in Planner
              </Link>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-xs text-[#4B6E6F]">Pickup Location</dt>
                <dd className="font-semibold text-[#004F50]">
                  {pickup.name} ({tripConfig.roundTrip ? 'Round Trip' : 'One Way'})
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B6E6F]">Journey Dates</dt>
                <dd className="font-semibold text-[#004F50] tabular-nums">
                  {formatDisplayDate(tripConfig.startDate)} to {formatDisplayDate(tripConfig.endDate)} ({breakdown.days}D/{breakdown.nights}N)
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#4B6E6F]">Selected Destinations</dt>
                <dd className="font-semibold text-[#004F50]">
                  {selectedDestinations.map((d) => d.name).join(' → ') || 'None'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B6E6F]">Travelers</dt>
                <dd className="font-semibold text-[#004F50] tabular-nums">
                  {tripConfig.travelers.adults} Adults · {tripConfig.travelers.children} Children ·{' '}
                  {tripConfig.travelers.seniorCitizens} Seniors · {tripConfig.travelers.infants} Infants
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B6E6F]">Vehicle &amp; Stay</dt>
                <dd className="font-semibold text-[#004F50]">
                  {selectedVehicle.vehicleName} · {selectedHotel.hotelCategory}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs text-[#4B6E6F]">Food Preferences</dt>
                <dd className="font-semibold text-[#004F50]">
                  {tripConfig.mealPlan} ({tripConfig.dietaryPreference})
                  {tripConfig.customFoodNote ? ` — ${tripConfig.customFoodNote}` : ''}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <aside className="lg:col-span-5 min-w-0">
          <PriceBreakdown
            breakdown={breakdown}
            contingencyPercent={tripConfig.contingencyPercent}
            taxPercent={tripConfig.taxPercent}
            vehicleName={selectedVehicle.vehicleName}
            hotelCategory={selectedHotel.hotelCategory}
          />
        </aside>
      </div>
    </div>
  );
};
