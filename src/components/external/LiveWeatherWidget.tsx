import React, { useState, useEffect } from 'react';
import {
  CloudSun,
  Search,
  MapPin,
  Wind,
  Droplets,
  Thermometer,
  Sunrise,
  Sunset,
  Calendar,
  CloudRain,
  ExternalLink,
  Compass,
} from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import { Badge } from '../common/Badge';
import {
  fetchDestinationWeather,
  searchDestinations,
  DestinationWeatherData,
  DestinationItem,
} from '../../services/api';

const PRESET_DESTINATIONS = [
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.9196, lon: 75.7878 },
  { name: 'Agra', state: 'Uttar Pradesh', lat: 27.1767, lon: 78.0081 },
  { name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lon: 82.9739 },
  { name: 'Goa (Panaji)', state: 'Goa', lat: 15.4909, lon: 73.8278 },
  { name: 'Srinagar', state: 'Jammu and Kashmir', lat: 34.0837, lon: 74.7973 },
  { name: 'Kochi', state: 'Kerala', lat: 9.9312, lon: 76.2673 },
];

export const LiveWeatherWidget: React.FC = () => {
  const [selectedDest, setSelectedDest] = useState(PRESET_DESTINATIONS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<DestinationItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [weatherData, setWeatherData] = useState<DestinationWeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load weather for selected destination
  useEffect(() => {
    let isCurrent = true;
    const loadWeather = async () => {
      setLoading(true);
      setError(null);
      const res = await fetchDestinationWeather(
        selectedDest.lat,
        selectedDest.lon,
        selectedDest.name
      );
      if (!isCurrent) return;
      if (res && res.success && res.data) {
        setWeatherData(res.data);
      } else {
        setError(res?.error || 'Failed to retrieve live weather data from Open-Meteo.');
      }
      setLoading(false);
    };

    loadWeather();
    return () => {
      isCurrent = false;
    };
  }, [selectedDest]);

  // Handle Geocoding Search
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    const res = await searchDestinations(searchQuery.trim(), 5);
    setIsSearching(false);

    if (res && res.success && res.data && res.data.destinations.length > 0) {
      setSearchResults(res.data.destinations);
    } else {
      setSearchResults([]);
    }
  };

  const selectSearchResult = (dest: DestinationItem) => {
    setSelectedDest({
      name: dest.name,
      state: (dest as any).state || dest.state_or_region || dest.country || 'India',
      lat: dest.latitude,
      lon: dest.longitude,
    });
    setSearchResults([]);
    setSearchQuery('');
  };

  const current = weatherData?.current;
  const forecast = weatherData?.daily_forecast || [];

  return (
    <Card className="p-6 space-y-6">
      <CardHeader
        icon={<CloudSun className="w-5 h-5 text-amber-400" />}
        title="Open-Meteo Live Destination Weather & Forecast"
        subtitle="Real-time meteorological indicators for Indian tourist circuits (WMO calibrated)"
        action={
          <div className="flex items-center gap-2">
            <Badge variant="emerald" size="sm">
              Free & Public API
            </Badge>
            <span className="text-[11px] text-mintAccent/60">Timezone: Asia/Kolkata</span>
          </div>
        }
      />

      {/* Destination Selector & Geocoding Search */}
      <div className="space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Preset Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-mintAccent/80 mr-1">Tourist Hubs:</span>
            {PRESET_DESTINATIONS.map((dest) => (
              <button
                key={dest.name}
                onClick={() => setSelectedDest(dest)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  selectedDest.name === dest.name
                    ? 'bg-emerald-600/80 text-white shadow-xs border border-emerald-400/50'
                    : 'bg-forest-900/60 text-mintAccent/75 hover:bg-forest-800/80 hover:text-white border border-forest-700/40'
                }`}
              >
                {dest.name}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="relative min-w-[260px]">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Indian destination (e.g. Manali)..."
              className="w-full pl-8 pr-16 py-1.5 rounded-xl bg-forest-950/80 border border-forest-700/60 text-xs text-white placeholder-mintAccent/50 focus:outline-none focus:border-emerald-400/80"
            />
            <Search className="w-3.5 h-3.5 text-mintAccent/60 absolute left-2.5 top-2.5" />
            <button
              type="submit"
              disabled={isSearching}
              className="absolute right-1 top-1 px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 rounded-lg text-[11px] font-bold text-white transition-colors"
            >
              {isSearching ? '...' : 'Search'}
            </button>
          </form>
        </div>

        {/* Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="p-2 rounded-xl bg-forest-950 border border-forest-700 space-y-1 z-10 relative">
            <div className="text-[10px] font-semibold text-mintAccent/70 px-2 py-0.5">
              Select Destination Coordinates:
            </div>
            {searchResults.map((r, i) => (
              <button
                key={i}
                onClick={() => selectSearchResult(r)}
                className="w-full text-left px-3 py-1.5 rounded-lg hover:bg-forest-800/80 text-xs text-white flex items-center justify-between"
              >
                <span className="font-medium">
                  {r.name}, <span className="text-mintAccent/70">{(r as any).state || r.state_or_region || r.country || 'India'}</span>
                </span>
                <span className="text-[11px] font-mono text-mintAccent/60">
                  {typeof r.latitude === 'number' ? r.latitude.toFixed(4) : r.latitude}°N, {typeof r.longitude === 'number' ? r.longitude.toFixed(4) : r.longitude}°E
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="p-8 text-center text-mintAccent/60 text-xs animate-pulse">
          Retrieving live weather observation from Open-Meteo...
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs">
          {error}
        </div>
      ) : weatherData && current ? (
        <div className="space-y-6">
          {/* Active Destination Header & Current Weather Hero */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Primary Current Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/80 via-forest-900/60 to-forest-950/90 border border-emerald-500/30 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs text-mintAccent/90 font-medium">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    <span>{weatherData.destination}</span>
                  </div>
                  <span className="text-[10px] font-mono text-mintAccent/60">
                    {typeof weatherData.coordinates?.latitude === 'number' ? weatherData.coordinates.latitude.toFixed(3) : weatherData.coordinates?.latitude}°N, {typeof weatherData.coordinates?.longitude === 'number' ? weatherData.coordinates.longitude.toFixed(3) : weatherData.coordinates?.longitude}°E
                  </span>
                </div>

                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-4xl font-extrabold text-white tracking-tight">
                    {current.temperature_c}°C
                  </span>
                  <span className="text-sm font-semibold text-emerald-300">
                    {current.weather_condition}
                  </span>
                </div>
                <div className="text-xs text-mintAccent/70 mt-1">
                  Feels like {current.apparent_temperature_c}°C
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-forest-800/80 text-[10px] text-mintAccent/60 flex items-center justify-between">
                <span>Observed: {current.time || (current as any).timestamp ? new Date(current.time || (current as any).timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live'} IST</span>
                <span>
                  {(() => {
                    if (typeof current.is_day === 'boolean') return current.is_day ? 'Daytime ☀️' : 'Night 🌙';
                    const rawTime = current.time || (current as any).timestamp;
                    if (rawTime) {
                      const hr = new Date(rawTime).getHours();
                      if (!Number.isNaN(hr)) return hr >= 6 && hr < 18 ? 'Daytime ☀️' : 'Night 🌙';
                    }
                    return 'Local Time';
                  })()}
                </span>
              </div>
            </div>

            {/* Current Atmospheric Parameters */}
            <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3.5 rounded-xl bg-forest-950/60 border border-forest-800/50 flex flex-col justify-between">
                <div className="flex items-center justify-between text-mintAccent/70">
                  <span className="text-[11px] font-medium">Relative Humidity</span>
                  <Droplets className="w-3.5 h-3.5 text-teal-400" />
                </div>
                <div className="mt-2 text-xl font-bold text-white font-mono">
                  {current.relative_humidity_pct}%
                </div>
                <span className="text-[10px] text-mintAccent/50">Ambient air moisture</span>
              </div>

              <div className="p-3.5 rounded-xl bg-forest-950/60 border border-forest-800/50 flex flex-col justify-between">
                <div className="flex items-center justify-between text-mintAccent/70">
                  <span className="text-[11px] font-medium">Wind Speed</span>
                  <Wind className="w-3.5 h-3.5 text-sky-400" />
                </div>
                <div className="mt-2 text-xl font-bold text-white font-mono">
                  {current.wind_speed_kmh} <span className="text-xs font-normal">km/h</span>
                </div>
                <span className="text-[10px] text-mintAccent/50 flex items-center gap-1">
                  <Compass className="w-2.5 h-2.5" /> Dir: {current.wind_direction_deg}°
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-forest-950/60 border border-forest-800/50 flex flex-col justify-between">
                <div className="flex items-center justify-between text-mintAccent/70">
                  <span className="text-[11px] font-medium">Precipitation</span>
                  <CloudRain className="w-3.5 h-3.5 text-indigo-400" />
                </div>
                <div className="mt-2 text-xl font-bold text-white font-mono">
                  {current.precipitation_mm} <span className="text-xs font-normal">mm</span>
                </div>
                <span className="text-[10px] text-mintAccent/50">Current hour total</span>
              </div>

              <div className="p-3.5 rounded-xl bg-forest-950/60 border border-forest-800/50 flex flex-col justify-between">
                <div className="flex items-center justify-between text-mintAccent/70">
                  <span className="text-[11px] font-medium">Elevation</span>
                  <Thermometer className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="mt-2 text-xl font-bold text-white font-mono">
                  {weatherData.coordinates.elevation ?? 'N/A'} <span className="text-xs font-normal">m</span>
                </div>
                <span className="text-[10px] text-mintAccent/50">Above sea level</span>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-mintAccent/80 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>7-Day Tourist Weather Forecast</span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
              {forecast.map((day, idx) => (
                <div
                  key={day.date}
                  className={`p-3 rounded-xl border flex flex-col justify-between text-center transition-all ${
                    idx === 0
                      ? 'bg-emerald-950/40 border-emerald-500/40'
                      : 'bg-forest-950/60 border-forest-800/40'
                  }`}
                >
                  <div className="text-[11px] font-bold text-white">
                    {idx === 0 ? 'Today' : new Date(day.date).toLocaleDateString([], { weekday: 'short', day: 'numeric' })}
                  </div>

                  <div className="my-2">
                    <div className="text-xs font-semibold text-emerald-300 truncate" title={day.weather_condition}>
                      {day.weather_condition}
                    </div>
                    <div className="mt-1 flex items-baseline justify-center gap-1.5">
                      <span className="text-sm font-extrabold text-white">
                        {(() => {
                          const tMax = (day as any).temperature_max_c ?? day.temp_max_c;
                          return typeof tMax === 'number' && !Number.isNaN(tMax) ? `${Math.round(tMax)}°` : '—';
                        })()}
                      </span>
                      <span className="text-xs text-mintAccent/60">
                        {(() => {
                          const tMin = (day as any).temperature_min_c ?? day.temp_min_c;
                          return typeof tMin === 'number' && !Number.isNaN(tMin) ? `${Math.round(tMin)}°` : '—';
                        })()}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-forest-800/60 text-[10px] text-mintAccent/70 space-y-0.5">
                    <div className="flex items-center justify-center gap-1 text-teal-300">
                      <CloudRain className="w-2.5 h-2.5" />
                      <span>{day.precipitation_probability_pct ?? 0}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Attribution Footer */}
      <div className="pt-3 border-t border-forest-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-mintAccent/60">
        <span>
          Attribution:{' '}
          {(() => {
            const attr = weatherData?.attribution as any;
            if (!attr) return 'Weather data by Open-Meteo.com (CC-BY 4.0)';
            if (typeof attr === 'string') return attr;
            const parts = [attr.provider, attr.license].filter(Boolean);
            return parts.length > 0 ? parts.join(' • ') : 'Open-Meteo Weather API (CC-BY 4.0)';
          })()}
        </span>
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
          className="hover:text-white flex items-center gap-1 transition-colors"
        >
          <span>Open-Meteo Meteorological Hub</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </Card>
  );
};
