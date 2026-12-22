import React from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search destinations, temples, states, or hill stations...',
  onSubmit,
}) => {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className="relative flex items-center w-full"
    >
      <Search className="w-4 h-4 text-[#005B5B] absolute left-3.5 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full pl-10 pr-10 py-2.5 bg-white border border-[#D4EAEA] rounded-xl text-sm text-[#004F50] placeholder:text-[#4B6E6F] focus:outline-none focus:border-[#005B5B] focus:ring-2 focus:ring-[#36B6D5]/25"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-3 text-[#4B6E6F] hover:text-[#005B5B]"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </form>
  );
};
