import React from 'react';
import { Filter, RotateCcw, MapPin, Calendar, Tag } from 'lucide-react';
import { INDIAN_STATES, DESTINATION_CATEGORIES, YEARS_LIST } from '../../constants/academic';
import { Button } from '../common/Button';
import { cn } from '../../lib/utils';

export interface FilterBarProps {
  selectedYear: string;
  onYearChange: (y: string) => void;
  selectedState: string;
  onStateChange: (s: string) => void;
  selectedDestination: string;
  onDestinationChange: (d: string) => void;
  selectedCategory: string;
  onCategoryChange: (c: string) => void;
  onReset: () => void;
  className?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedYear,
  onYearChange,
  selectedState,
  onStateChange,
  selectedDestination,
  onDestinationChange,
  selectedCategory,
  onCategoryChange,
  onReset,
  className,
}) => {
  const availableDestinations = [
    'All Destinations',
  ];

  return (
    <div className={cn('glass-panel rounded-2xl p-4 sm:p-5 shadow-glass border border-white/10', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#031F1B]/80 text-[#6EE7B7] flex items-center justify-center border border-white/10 shadow-sm">
            <Filter className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Analytical Dimension Controls
          </span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={<RotateCcw className="w-3.5 h-3.5 text-[#6EE7B7]" />}
          onClick={onReset}
          className="text-xs h-8 px-3 text-[#D1DED8] hover:text-white bg-[#031F1B]/80 border border-white/10"
        >
          Reset Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Year Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#B4C8C0] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#10B981]" />
            Reporting Year
          </label>
          <select
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className="w-full bg-[#031F1B]/90 border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-medium outline-none cursor-pointer focus:border-[#10B981]"
          >
            {YEARS_LIST.map((y) => (
              <option key={y} value={y} className="bg-[#031F1B] text-white">
                {y}
              </option>
            ))}
          </select>
        </div>

        {/* State Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#B4C8C0] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#10B981]" />
            Indian State / Region
          </label>
          <select
            value={selectedState}
            onChange={(e) => {
              onStateChange(e.target.value);
              onDestinationChange('All Destinations');
            }}
            className="w-full bg-[#031F1B]/90 border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-medium outline-none cursor-pointer focus:border-[#10B981]"
          >
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s} className="bg-[#031F1B] text-white">
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Destination Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#B4C8C0] flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#10B981]" />
            Destination Cluster
          </label>
          <select
            value={selectedDestination}
            onChange={(e) => onDestinationChange(e.target.value)}
            className="w-full bg-[#031F1B]/90 border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-medium outline-none cursor-pointer focus:border-[#10B981]"
          >
            {availableDestinations.map((d) => (
              <option key={d} value={d} className="bg-[#031F1B] text-white">
                {d}
              </option>
            ))}
          </select>
        </div>

        {/* Category Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#B4C8C0] flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-[#10B981]" />
            Tourism Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full bg-[#031F1B]/90 border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-medium outline-none cursor-pointer focus:border-[#10B981]"
          >
            {DESTINATION_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-[#031F1B] text-white">
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export const GlassFilter = FilterBar;
