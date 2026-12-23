import React from 'react';
import { Link } from 'react-router-dom';

export const NotFound: React.FC = () => {
  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center space-y-4">
      <p className="font-script text-2xl font-bold text-[#168C45]">404 · Page Not Found</p>
      <h1 className="font-display text-4xl font-bold text-[#004F50]">
        This route isn’t on our travel map
      </h1>
      <p className="text-sm text-[#4B6E6F]">
        Return to the Explore India homepage or launch the Custom Trip Planner to explore North and South India.
      </p>
      <div className="pt-2 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-full bg-[#005B5B] hover:bg-[#004F50] text-white text-sm font-semibold"
        >
          Back to Home
        </Link>
        <Link
          to="/customize-trip"
          className="px-5 py-2.5 rounded-full bg-[#F6C445] hover:bg-[#e5b334] text-sm font-bold text-[#004F50]"
        >
          Plan Your Trip →
        </Link>
      </div>
    </div>
  );
};
