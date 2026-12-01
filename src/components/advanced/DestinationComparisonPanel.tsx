import React, { useRef } from 'react';
import {
  MapPin,
  CloudSun,
  Wind,
  Landmark,
  AlertTriangle,
  Building2,
  Image as ImageIcon,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardContent } from '../common/Card';
import { Badge } from '../common/Badge';
import type { Module5ComparisonResponse, Module5DestinationEntry } from '../../services/api';
import { exportChartContainerAsPng } from '../../utils/exporters';

interface DestinationComparisonPanelProps {
  availableDestinations: Module5DestinationEntry[];
  selectedDestinations: string[];
  onToggleDestination: (name: string) => void;
  selectedPollutant: string;
  onChangePollutant: (pol: string) => void;
  comparison: Module5ComparisonResponse | null;
  loading: boolean;
  onRefresh: () => void;
  chartContainerRef?: React.RefObject<HTMLDivElement | null>;
}

const POLLUTANTS = [
  { code: 'pm25', label: 'PM2.5 (µg/m³)' },
  { code: 'pm10', label: 'PM10 (µg/m³)' },
  { code: 'no2', label: 'NO2 (µg/m³)' },
  { code: 'so2', label: 'SO2 (µg/m³)' },
  { code: 'co', label: 'CO (mg/m³)' },
  { code: 'ozone', label: 'Ozone (µg/m³)' },
];

export const DestinationComparisonPanel: React.FC<DestinationComparisonPanelProps> = ({
  availableDestinations,
  selectedDestinations,
  onToggleDestination,
  selectedPollutant,
  onChangePollutant,
  comparison,
  loading,
  onRefresh,
  chartContainerRef,
}) => {
  const localChartRef = useRef<HTMLDivElement | null>(null);
  const activeChartRef = chartContainerRef || localChartRef;

  const matchedItems = (comparison?.destinations || []).filter((d) => d.matched);

  const chartData = matchedItems.map((d) => ({
    name: d.name,
    stateDtvMillion: d.state_tourism?.available ? d.state_tourism.domestic_visits_2024_million : null,
    stateFtvMillion: d.state_tourism?.available ? d.state_tourism.foreign_visits_2024_million : null,
    tempC: d.weather?.status === 'available' ? d.weather.temperature_c : null,
    aqVal: d.air_quality?.status === 'available' ? d.air_quality.latest_value : null,
  }));

  return (
    <Card className="border border-emerald-500/25">
      <CardHeader
        icon={<MapPin className="w-5 h-5 text-[#6EE7B7]" />}
        title="Multi-Destination Cross-Domain Comparison"
        subtitle="Strict comparability enforced: State/UT aggregate tourism (2024), City Top-10 ASI monuments (2024–25), live Open-Meteo weather, and XKDR/CPCB physical telemetry"
        action={
          <div className="flex items-center gap-2">
            <select
              aria-label="Air Quality Parameter for Comparison"
              value={selectedPollutant}
              onChange={(e) => onChangePollutant(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl bg-[#031F1B] border border-white/15 text-xs text-white"
            >
              {POLLUTANTS.map((p) => (
                <option key={p.code} value={p.code}>{p.label}</option>
              ))}
            </select>
            <button
              onClick={onRefresh}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-semibold text-mintAccent disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Compare</span>
            </button>
          </div>
        }
      />

      <CardContent className="space-y-6">
        {/* Destination Chip Selector (1–5 hubs) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white uppercase tracking-wider text-[11px]">
              Select Tourist Destinations to Compare (Up to 5):
            </span>
            <span className="text-[11px] text-mintAccent/70">
              {selectedDestinations.length} selected
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {availableDestinations.map((dest) => {
              const isSelected = selectedDestinations.includes(dest.name);
              return (
                <button
                  key={dest.id}
                  onClick={() => onToggleDestination(dest.name)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-emerald-600/80 text-white border-emerald-400/60 shadow-xs'
                      : 'bg-[#031F1B]/70 text-mintAccent/75 border-white/10 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {isSelected && <CheckCircle2 className="w-3 h-3 text-emerald-200" />}
                  <span>{dest.name}</span>
                  <span className="text-[10px] opacity-70">({dest.state_ut})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Methodological Comparability Guard Banner */}
        <div className="p-3.5 rounded-xl bg-[#031F1B]/80 border border-amber-500/30 text-[11px] text-amber-100/90 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-bold text-amber-300">Comparability & Geographic Scope Governance</p>
            <p className="text-mintAccent/80">
              State/UT Domestic & Foreign visit totals (Compendium Table 4.1.2, CY 2024) cover entire states and are NEVER compared against city-only ASI monument visits (Table 4.2.2, FY 2024–25). External weather and air pollutant mass concentrations (µg/m³) are fetched with explicit UTC retrieval timestamps and left blank when unmeasured.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-mintAccent/70 animate-pulse">
            Querying R backend for State visits, ASI monuments, Open-Meteo weather, and XKDR/CPCB telemetry across selected destinations...
          </div>
        ) : matchedItems.length === 0 ? (
          <div className="p-6 text-center text-xs text-mintAccent/70 border border-white/10 rounded-xl">
            No destination comparison data loaded. Select destinations and ensure R Plumber is running.
          </div>
        ) : (
          <div className="space-y-6">
            {/* Comparison Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {matchedItems.map((dest) => (
                <div
                  key={dest.id}
                  className="p-4 rounded-2xl bg-[#031F1B]/85 border border-white/15 flex flex-col justify-between space-y-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-extrabold text-white">{dest.name}</h4>
                        <p className="text-[11px] text-mintAccent/80">
                          {dest.state_tourism?.state_ut} • {dest.category}
                        </p>
                      </div>
                      <Badge variant="emerald" size="sm">{dest.state_tourism?.region}</Badge>
                    </div>

                    {/* 1. State Tourism Volume */}
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-1 text-xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">
                        State/UT Visits (CY 2024 Aggregate)
                      </span>
                      {dest.state_tourism?.available ? (
                        <>
                          <div className="flex justify-between">
                            <span className="text-mintAccent/75">Domestic (DTV):</span>
                            <span className="font-bold text-white font-mono">
                              {dest.state_tourism.domestic_visits_2024_million?.toFixed(2)}M
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-mintAccent/75">Foreign (FTV):</span>
                            <span className="font-bold text-sky-300 font-mono">
                              {dest.state_tourism.foreign_visits_2024_million?.toFixed(3)}M
                            </span>
                          </div>
                        </>
                      ) : (
                        <p className="text-mintAccent/50 italic">No Table 4.1.2 record</p>
                      )}
                    </div>

                    {/* 2. City ASI Monument Footfalls */}
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-1 text-xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                        <Landmark className="w-3 h-3" /> City ASI Top-10 Monuments (2024–25)
                      </span>
                      {dest.asi_monuments?.available ? (
                        <>
                          <div className="flex justify-between">
                            <span className="text-mintAccent/75">Domestic Footfall:</span>
                            <span className="font-bold text-white font-mono">
                              {dest.asi_monuments.domestic_monument_visits_2024_25 !== null
                                ? dest.asi_monuments.domestic_monument_visits_2024_25.toLocaleString()
                                : '—'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-mintAccent/75">Foreign Footfall:</span>
                            <span className="font-bold text-sky-300 font-mono">
                              {dest.asi_monuments.foreign_monument_visits_2024_25 !== null
                                ? dest.asi_monuments.foreign_monument_visits_2024_25.toLocaleString()
                                : '—'}
                            </span>
                          </div>
                          <p className="text-[10px] text-mintAccent/60 truncate" title={dest.asi_monuments.note}>
                            {dest.asi_monuments.records.map((r) => r.monument).slice(0, 2).join(', ')}
                          </p>
                        </>
                      ) : (
                        <p className="text-[10px] text-mintAccent/60 italic">
                          Not in Compendium Table 4.2.2 Top 10
                        </p>
                      )}
                    </div>

                    {/* 3. Live Weather */}
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-1 text-xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1">
                        <CloudSun className="w-3 h-3" /> Live Weather (Open-Meteo)
                      </span>
                      {dest.weather?.status === 'available' ? (
                        <>
                          <div className="flex justify-between items-baseline">
                            <span className="text-lg font-extrabold text-white font-mono">
                              {dest.weather.temperature_c}°C
                            </span>
                            <span className="text-[11px] text-emerald-300 font-semibold">
                              {dest.weather.weather_condition}
                            </span>
                          </div>
                          <div className="flex justify-between text-[10px] text-mintAccent/70">
                            <span>Humidity: {dest.weather.relative_humidity_pct}%</span>
                            <span>Wind: {dest.weather.wind_speed_kmh} km/h</span>
                          </div>
                        </>
                      ) : (
                        <p className="text-[10px] text-rose-300 italic">
                          Weather unavailable ({dest.weather?.error || 'Feed unreachable'})
                        </p>
                      )}
                    </div>

                    {/* 4. Live Air Quality */}
                    <div className="mt-3 pt-3 border-t border-white/10 space-y-1 text-xs">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1">
                        <Wind className="w-3 h-3" /> Air Telemetry ({comparison?.pollutant_queried?.name || selectedPollutant.toUpperCase()})
                      </span>
                      {dest.air_quality?.status === 'available' ? (
                        <>
                          <div className="flex justify-between items-baseline">
                            <span className="text-base font-extrabold text-white font-mono">
                              {dest.air_quality.latest_value} <span className="text-xs font-normal">{dest.air_quality.unit}</span>
                            </span>
                            <span className="text-[10px] text-mintAccent/60">
                              {dest.air_quality.observations_count} obs
                            </span>
                          </div>
                          <p className="text-[10px] text-mintAccent/60 truncate" title={dest.air_quality.station_name || ''}>
                            Station: {dest.air_quality.station_name}
                          </p>
                          <p className="text-[9px] text-mintAccent/50 font-mono">
                            Obs: {dest.air_quality.observed_at?.slice(0, 16)}
                          </p>
                        </>
                      ) : (
                        <p className="text-[10px] text-amber-300/90 italic">
                          {dest.air_quality?.status === 'no_station_mapped'
                            ? 'No mapped CPCB station for city'
                            : dest.air_quality?.note || dest.air_quality?.error || 'Measurements unavailable'}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* 5. Infrastructure Coverage */}
                  <div className="pt-2.5 border-t border-white/10 text-[10px] text-mintAccent/70 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1"><Building2 className="w-3 h-3 text-emerald-400" /> CPCB Stations:</span>
                      <span className="font-bold text-white">
                        {dest.infrastructure?.cpcb_stations_in_city ?? 0} city / {dest.infrastructure?.cpcb_stations_in_state ?? 0} state
                      </span>
                    </div>
                    <div className="text-[9px] text-mintAccent/50 truncate" title={dest.infrastructure?.hotel_accommodation_capacity}>
                      Hotels/Beds: Unavailable in Compendium
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Dual-Axis Visual Chart (State Visits vs Temperature with Explicit Units) */}
            <div ref={activeChartRef} className="p-4 rounded-2xl bg-[#031F1B]/90 border border-white/10 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-white">
                    Destination State Tourism Volume (CY 2024) vs. Current Ambient Air Quality & Temperature
                  </h4>
                  <p className="text-[11px] text-mintAccent/70">
                    Left Axis: State/UT Domestic Visits (Million, Table 4.1.2) | Right Axis: Live Ambient Concentration ({comparison?.pollutant_queried?.unit || 'µg/m³'}) & °C
                  </p>
                </div>
                <button
                  onClick={() =>
                    exportChartContainerAsPng(
                      activeChartRef.current,
                      'TourismR Multi-Destination Comparison',
                      'Compendium 2025 Table 4.1.2, Open-Meteo & XKDR CPCB CAAQM',
                      `tourismr_destination_comparison_${new Date().toISOString().slice(0, 10)}.png`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-semibold text-mintAccent self-start sm:self-auto"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Export PNG</span>
                </button>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 20, bottom: 5, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(110, 231, 183, 0.12)" vertical={false} />
                    <XAxis dataKey="name" stroke="#A7F3D0" fontSize={11} />
                    <YAxis yAxisId="left" stroke="#10B981" fontSize={11} tickFormatter={(v) => `${v}M`} />
                    <YAxis yAxisId="right" orientation="right" stroke="#38BDF8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#031F1B',
                        borderColor: '#07845F',
                        borderRadius: '0.75rem',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar yAxisId="left" dataKey="stateDtvMillion" name="State/UT DTV 2024 (Million)" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={36} />
                    <Bar yAxisId="right" dataKey="aqVal" name={`${comparison?.pollutant_queried?.name || 'Pollutant'} (${comparison?.pollutant_queried?.unit || 'µg/m³'})`} fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={36} />
                    <Bar yAxisId="right" dataKey="tempC" name="Live Weather (°C)" fill="#FBBF24" radius={[4, 4, 0, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
