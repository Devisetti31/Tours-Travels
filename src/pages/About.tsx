import React from 'react';
import { Link } from 'react-router-dom';
import { TRAVEL_IMAGES } from '../data/images';
import { TravelImage } from '../components/TravelImage';

export const About: React.FC = () => {
  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="font-script text-xl sm:text-2xl font-bold text-[#168C45]">
            About Explore India · Royal Heritage &amp; Spiritual Journeys
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#004F50] leading-tight">
            Built for transparent North &amp; South India road journeys
          </h1>
          <p className="text-sm sm:text-base text-[#184243] leading-relaxed">
            Explore India brings together curated cultural destinations, sacred temples, mountain retreats, and coastal getaways across North and South India in a single interactive planning experience.
          </p>
          <p className="text-sm text-[#4B6E6F] leading-relaxed">
            Instead of opaque lump-sum quotes, travelers can configure pickup cities, vehicle classes, room occupancy, meal plans, and sightseeing add-ons to preview realistic road distances and itemized INR estimates.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/customize-trip"
              className="px-6 py-2.5 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-[#004F50] text-sm font-bold transition-colors"
            >
              Plan Your Trip →
            </Link>
            <Link
              to="/contact"
              className="px-6 py-2.5 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-sm font-semibold transition-colors"
            >
              Contact Travel Desk
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-[22px] overflow-hidden aspect-[4/3] bg-[#EAF9FC] border border-[#D4EAEA] shadow-[0_12px_30px_rgba(0,79,80,0.12)]">
          <TravelImage
            src={TRAVEL_IMAGES.northHimalayas}
            alt="Himalayan valley and Ganga river in Rishikesh"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-2 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <h2 className="font-display text-xl font-bold text-[#005B5B]">
            Our Mission
          </h2>
          <p className="text-sm text-[#184243] leading-relaxed">
            Make multi-city travel planning across India clear, accessible, and customizable—helping families, pilgrims, solo explorers, and couples understand route distances, driving hours, and cost drivers upfront.
          </p>
        </div>

        <div className="bg-white border border-[#D4EAEA] rounded-2xl p-6 space-y-2 shadow-[0_8px_24px_rgba(0,79,80,0.07)]">
          <h2 className="font-display text-xl font-bold text-[#005B5B]">
            Our Vision
          </h2>
          <p className="text-sm text-[#184243] leading-relaxed">
            Connect India’s diverse heritage—from Kashmir, Uttarakhand, and Rajasthan to Andhra Pradesh, Telangana, Tamil Nadu, Kerala, and Karnataka—through thoughtful regional itineraries.
          </p>
        </div>
      </section>

      <section className="bg-[#EAF9FC] border border-[#B9E9F4] rounded-[22px] p-7 sm:p-9 space-y-6">
        <h2 className="font-display text-2xl font-bold text-[#004F50]">
          North &amp; South India Travel Expertise
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-[#184243]">
          <div>
            <h3 className="font-display text-base font-bold text-[#005B5B] mb-1.5">
              01. Heritage &amp; Architecture Circuits
            </h3>
            <p className="leading-relaxed">
              Golden Triangle monuments, Rajasthan hill forts, Hampi stone chariots, Badami rock caves, and Chola living temples.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#168C45] mb-1.5">
              02. Pilgrimage &amp; Temple Yatras
            </h3>
            <p className="leading-relaxed">
              Senior-friendly planning for Tirumala, Srisailam, Kashi Vishwanath, Kedarnath, Badrinath, Madurai, Rameswaram, and Guruvayur.
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-[#004F50] mb-1.5">
              03. Hills, Backwaters &amp; Coasts
            </h3>
            <p className="leading-relaxed">
              Curated scenic drives linking Manali, Gulmarg, Munnar, Coorg, Araku Valley, Alleppey houseboats, Varkala, and Gokarna.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
