import React from 'react';
import { Filter, RotateCcw, MapPin, Calendar, Users, Layers, Leaf, Compass } from 'lucide-react';
import { Card, CardContent } from '../common/Card';
import { Badge } from '../common/Badge';
import type { Module5CatalogResponse } from '../../services/api';

export interface AdvancedFiltersState {
  state: string;
  destination: string;
  year: string;
  month: string;
  category: string;
  source: string;
  envIndicator: string;
}

interface AdvancedFilterBarProps {
  filters: AdvancedFiltersState;
  onChange: (next: AdvancedFiltersState) => void;
  onReset: () => void;
  catalog: Module5CatalogResponse | null;
}

export const DEFAULT_ADVANCED_FILTERS: AdvancedFiltersState = {
  state: 'All States',
  destination: 'All Destinations',
  year: '2024',
  month: 'All Months',
  category: 'All Categories',
  source: 'All Sources',
  envIndicator: 'All Available',
};

const FALLBACK_STATES = [
  'Andhra Pradesh', 'Delhi', 'Goa', 'Gujarat', 'Himachal Pradesh', 'Jammu & Kashmir',
  'Karnataka', 'Kerala', 'Maharashtra', 'Odisha', 'Rajasthan', 'Tamil Nadu',
  'Telangana', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const FALLBACK_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const AdvancedFilterBar: React.FC<AdvancedFilterBarProps> = ({
  filters,
  onChange,
  onReset,
  catalog,
}) => {
  const statesList = catalog?.states_uts?.length ? catalog.states_uts : FALLBACK_STATES;
  const destinationsList = catalog?.destinations || [];
  const yearsList = catalog?.years?.length
    ? catalog.years.map(String)
    : ['2024', '2023', '2022', '2021', '2020', '2019', '2018', '2017', '2016', '2015', '2014', '2011', '2001', '1991', '1981'];
  const monthsList = catalog?.months?.length ? catalog.months : FALLBACK_MONTHS;
  const categoriesList = catalog?.visitor_categories?.length
    ? catalog.visitor_categories
    : ['All Categories', 'DTV (Domestic Visits)', 'FTV (Foreign Visits)', 'FTA (Foreign Arrivals)', 'NRI (Non-Resident Indian)', 'ITA (International Arrivals)'];
  const sourcesList = catalog?.data_sources?.length
    ? catalog.data_sources
    : ['All Sources', 'Ministry of Tourism Compendium 2025', 'Module 3 Statistical Forecasts', 'Open-Meteo Weather API', 'World Bank WDI API', 'data.gov.in OGD API', 'XKDR CPCB Air Quality API'];
  const envList = catalog?.environmental_indicators?.length
    ? catalog.environmental_indicators
    : ['All Available', 'PM2.5 (µg/m³)', 'PM10 (µg/m³)', 'NO2 (µg/m³)', 'SO2 (µg/m³)', 'CO (mg/m³)', 'Ozone (µg/m³)', 'Compendium Gap Audit (Energy/Water/Waste/GHG)'];

  const update = (key: keyof AdvancedFiltersState, value: string) => {
    const updated = { ...filters, [key]: value };
    // Auto-sync matching state when a destination preset is chosen
    if (key === 'destination' && value !== 'All Destinations') {
      const matched = destinationsList.find((d) => d.name === value);
      if (matched && filters.state === 'All States') {
        updated.state = matched.state_ut;
      }
    }
    onChange(updated);
  };

  const activeCount = [
    filters.state !== 'All States',
    filters.destination !== 'All Destinations',
    filters.year !== 'All Years',
    filters.month !== 'All Months',
    filters.category !== 'All Categories',
    filters.source !== 'All Sources',
    filters.envIndicator !== 'All Available',
  ].filter(Boolean).length;

  return (
    <Card className="border border-emerald-500/25">
      <CardContent className="p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#042F2A] border border-emerald-500/30 flex items-center justify-center text-[#6EE7B7]">
              <Filter className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Multi-Dimensional Analytical Filters</span>
                <Badge variant="emerald" size="sm">{activeCount} Active</Badge>
              </h3>
              <p className="text-[11px] text-[#A0B7AD]">
                Dynamically updates KPIs, charts, comparison tables, and downloaded CSV/Excel/PDF exports.
              </p>
            </div>
          </div>

          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-semibold text-mintAccent transition-colors self-start sm:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
          {/* 1. State / UT */}
          <label className="space-y-1 text-xs">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-mintAccent/80">
              <MapPin className="w-3 h-3 text-emerald-400" /> State / UT
            </span>
            <select
              aria-label="Filter by State or Union Territory"
              value={filters.state}
              onChange={(e) => update('state', e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#031F1B] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="All States">All States (36)</option>
              {statesList.map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </label>

          {/* 2. Tourist Destination */}
          <label className="space-y-1 text-xs">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-mintAccent/80">
              <Compass className="w-3 h-3 text-teal-400" /> Destination
            </span>
            <select
              aria-label="Filter by Tourist Destination"
              value={filters.destination}
              onChange={(e) => update('destination', e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#031F1B] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="All Destinations">All Destinations</option>
              {destinationsList.map((d) => (
                <option key={d.id} value={d.name}>{d.name} ({d.state_ut})</option>
              ))}
            </select>
          </label>

          {/* 3. Year */}
          <label className="space-y-1 text-xs">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-mintAccent/80">
              <Calendar className="w-3 h-3 text-emerald-400" /> Year
            </span>
            <select
              aria-label="Filter by Year"
              value={filters.year}
              onChange={(e) => update('year', e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#031F1B] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="All Years">All Years (1981–2024)</option>
              {yearsList.map((yr) => (
                <option key={yr} value={yr}>{yr}</option>
              ))}
            </select>
          </label>

          {/* 4. Month */}
          <label className="space-y-1 text-xs">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-mintAccent/80">
              <Calendar className="w-3 h-3 text-sky-400" /> Month
            </span>
            <select
              aria-label="Filter by Month"
              value={filters.month}
              onChange={(e) => update('month', e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#031F1B] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              <option value="All Months">All Months (Q1–Q4)</option>
              {monthsList.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </label>

          {/* 5. Visitor Category */}
          <label className="space-y-1 text-xs">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-mintAccent/80">
              <Users className="w-3 h-3 text-amber-400" /> Visitor Category
            </span>
            <select
              aria-label="Filter by Visitor Category"
              value={filters.category}
              onChange={(e) => update('category', e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#031F1B] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              {categoriesList.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          {/* 6. Data Source */}
          <label className="space-y-1 text-xs">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-mintAccent/80">
              <Layers className="w-3 h-3 text-indigo-400" /> Data Source
            </span>
            <select
              aria-label="Filter by Data Source"
              value={filters.source}
              onChange={(e) => update('source', e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#031F1B] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              {sourcesList.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          {/* 7. Environmental Indicator */}
          <label className="space-y-1 text-xs">
            <span className="flex items-center gap-1 text-[11px] font-semibold text-mintAccent/80">
              <Leaf className="w-3 h-3 text-emerald-400" /> Environmental Feed
            </span>
            <select
              aria-label="Filter by Environmental Indicator"
              value={filters.envIndicator}
              onChange={(e) => update('envIndicator', e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#031F1B] border border-white/15 text-xs text-white focus:outline-none focus:border-emerald-400"
            >
              {envList.map((ev) => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </label>
        </div>
      </CardContent>
    </Card>
  );
};
