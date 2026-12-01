import React, { useState, useEffect, useMemo } from 'react';
import {
  Wind,
  KeyRound,
  AlertTriangle,
  Info,
  MapPin,
  Activity,
  ExternalLink,
  ShieldAlert,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { Card, CardHeader } from '../common/Card';
import { Badge } from '../common/Badge';
import {
  fetchAirQualityStations,
  fetchAirQualityMeasurements,
  AirQualityStationsData,
  AirQualityMeasurementsData,
  AirQualityStationItem,
  SupportedPollutantItem,
} from '../../services/api';

const TOURIST_CIRCUIT_IDS = [
  'site_1393', // Jaipur
  'site_5464', // Agra
  'site_273',  // Varanasi
  'site_5024', // Delhi
  'site_5238', // Kolkata
  'site_6061', // Srinagar
];

export const AirQualityTelemetryWidget: React.FC = () => {
  const [stationsData, setStationsData] = useState<AirQualityStationsData | null>(null);
  const [selectedStation, setSelectedStation] = useState<AirQualityStationItem | null>(null);
  const [stationSearch, setStationSearch] = useState('');
  const [selectedPollutant, setSelectedPollutant] = useState<string>('pm25');
  const [measurementsData, setMeasurementsData] = useState<AirQualityMeasurementsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMeasurements, setLoadingMeasurements] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load stations on mount
  useEffect(() => {
    let isCurrent = true;
    const loadStations = async () => {
      setLoading(true);
      setError(null);
      const res = await fetchAirQualityStations();
      if (!isCurrent) return;
      if (res && res.success && res.data) {
        setStationsData(res.data);
        const allStns = res.data.stations || [];
        if (allStns.length > 0) {
          // Prefer Jaipur tourist hub (site_1393) by default over random alphabetical first entry
          const preferred =
            allStns.find((s) => s.station_id === 'site_1393') ||
            allStns.find((s) => TOURIST_CIRCUIT_IDS.includes(s.station_id)) ||
            allStns[0];
          setSelectedStation(preferred);
        }
      } else {
        setError(res?.error || 'Failed to load air quality stations.');
      }
      setLoading(false);
    };

    loadStations();
    return () => {
      isCurrent = false;
    };
  }, []);

  // Load measurements when station or pollutant changes
  useEffect(() => {
    if (!selectedStation) return;
    let isCurrent = true;
    const loadMeasurements = async () => {
      setLoadingMeasurements(true);
      const res = await fetchAirQualityMeasurements(
        selectedStation.station_id,
        selectedPollutant
      );
      if (!isCurrent) return;
      if (res && res.success && res.data) {
        setMeasurementsData(res.data);
      } else {
        setMeasurementsData(null);
      }
      setLoadingMeasurements(false);
    };

    loadMeasurements();
    return () => {
      isCurrent = false;
    };
  }, [selectedStation?.station_id, selectedPollutant]);

  const stations = stationsData?.stations || [];
  const isConfigured = stationsData?.configured === true;

  // Keep UI fast & clean: show search matches (max 12) when filtering 647 stations, otherwise show key tourist circuits first
  const visibleStations = useMemo(() => {
    if (!stations.length) return [];
    const q = stationSearch.trim().toLowerCase();
    if (q) {
      return stations
        .filter((stn: any) => {
          const city = (stn.city || stn.city_name || '').toLowerCase();
          const state = (stn.state || stn.state_name || '').toLowerCase();
          const name = (stn.station_name || '').toLowerCase();
          const id = (stn.station_id || '').toLowerCase();
          return city.includes(q) || state.includes(q) || name.includes(q) || id.includes(q);
        })
        .slice(0, 12);
    }
    const circuitSet = new Set(TOURIST_CIRCUIT_IDS);
    const circuits = TOURIST_CIRCUIT_IDS
      .map((id) => stations.find((s) => s.station_id === id))
      .filter((s): s is AirQualityStationItem => Boolean(s));
    if (selectedStation && !circuitSet.has(selectedStation.station_id)) {
      circuits.unshift(selectedStation);
    }
    if (circuits.length >= 6) return circuits.slice(0, 6);
    const extra = stations.filter((s) => !circuitSet.has(s.station_id)).slice(0, 6 - circuits.length);
    return [...circuits, ...extra];
  }, [stations, stationSearch, selectedStation]);

  const pollutants: SupportedPollutantItem[] = React.useMemo(() => {
    if (stationsData?.supported_pollutants && Array.isArray(stationsData.supported_pollutants) && stationsData.supported_pollutants.length > 0) {
      return stationsData.supported_pollutants;
    }
    const rawPoll = (stationsData as any)?.pollutants;
    if (rawPoll) {
      if (Array.isArray(rawPoll) && rawPoll.length > 0) return rawPoll;
      if (typeof rawPoll === 'object' && Object.keys(rawPoll).length > 0) {
        return Object.values(rawPoll).map((p: any) => ({
          code: String(p.code || p.name),
          name: String(p.name || p.code),
          unit: String(p.unit || 'µg/m³'),
          national_standard_24hr: p.national_standard_24hr ?? null,
          description: String(p.description || ''),
        }));
      }
    }
    return [
      { code: 'PM2.5', name: 'Fine Particulate (PM2.5)', unit: 'µg/m³', national_standard_24hr: 60, description: 'PM <= 2.5 µm' },
      { code: 'PM10', name: 'Particulate Matter (PM10)', unit: 'µg/m³', national_standard_24hr: 100, description: 'PM <= 10 µm' },
      { code: 'NO2', name: 'Nitrogen Dioxide (NO2)', unit: 'µg/m³', national_standard_24hr: 80, description: 'NO2 emissions' },
      { code: 'SO2', name: 'Sulfur Dioxide (SO2)', unit: 'µg/m³', national_standard_24hr: 80, description: 'SO2 emissions' },
      { code: 'CO', name: 'Carbon Monoxide (CO)', unit: 'mg/m³', national_standard_24hr: 4, description: 'CO emissions' },
      { code: 'Ozone', name: 'Ground Ozone (O3)', unit: 'µg/m³', national_standard_24hr: 100, description: 'Photochemical smog' }
    ];
  }, [stationsData]);

  return (
    <Card className="p-6 space-y-6">
      <CardHeader
        icon={<Wind className="w-5 h-5 text-sky-400" />}
        title="India Air Quality Telemetry (XKDR Forum / CPCB CAAQMS)"
        subtitle="Physical ambient pollutant concentrations for key heritage and urban tourist destinations"
        action={
          isConfigured ? (
            <Badge variant="emerald" size="sm" icon={<CheckCircle2 className="w-3 h-3 text-emerald-300" />}>
              API Key Active
            </Badge>
          ) : (
            <Badge variant="amber" size="sm" icon={<KeyRound className="w-3 h-3 text-amber-300" />}>
              Credential Required
            </Badge>
          )
        }
      />

      {/* Mandatory Scientific Quality Caveat */}
      <div className="p-4 rounded-xl bg-forest-950/70 border border-forest-800/80 text-xs text-mintAccent/80 space-y-1.5">
        <div className="flex items-center gap-2 font-bold text-sky-300">
          <Info className="w-4 h-4 text-sky-400 shrink-0" />
          <span>Scientific Data Quality & Concentration Notice</span>
        </div>
        <p className="text-[11px] leading-relaxed text-mintAccent/75">
          Measurements represent <strong className="text-white">physical pollutant mass concentrations (μg/m³ or mg/m³)</strong> reported by Continuous Ambient Air Quality Monitoring Stations (CAAQMS). They are <strong className="text-white">not composite Air Quality Index (AQI) scores</strong>. Zero values are never imputed for missing readings. Data represents preliminary telemetry subject to CPCB validation.
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-mintAccent/60 text-xs animate-pulse">
          Querying XKDR Forum air quality station directory...
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs">
          {error}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Unconfigured Advisory */}
          {!isConfigured && (
            <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-amber-300">
                <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
                <span>XKDR Air Quality API Key Required for Live Telemetry</span>
              </div>
              <p className="leading-relaxed text-[11px] text-amber-200/90">
                The XKDR Forum air quality platform requires a personal Bearer API token to stream continuous monitoring observations. Currently, <code className="text-white bg-amber-950/80 px-1 py-0.5 rounded">AQI_API_KEY</code> is unconfigured in the R backend environment.
              </p>
              <div className="text-[10px] text-amber-300/80 bg-amber-950/60 p-2.5 rounded-lg border border-amber-600/30 font-mono">
                Setup: Add AQI_API_KEY="your_bearer_token" to backend-r/.Renviron and restart the R Plumber daemon.
              </div>
            </div>
          )}

          {/* Tourist Station Selector */}
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-white uppercase tracking-wider">
                Continuous Ambient Air Quality Stations ({stations.length} Active CPCB Stations):
              </span>
              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  value={stationSearch}
                  onChange={(e) => setStationSearch(e.target.value)}
                  placeholder="Filter 647 stations by city/state..."
                  className="w-full pl-7 pr-3 py-1 rounded-lg bg-forest-950/80 border border-forest-700/60 text-xs text-white placeholder-mintAccent/50 focus:outline-none focus:border-sky-400/80"
                />
                <Search className="w-3.5 h-3.5 text-mintAccent/60 absolute left-2 top-1.5" />
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {visibleStations.map((stn) => {
                const isSelected = selectedStation?.station_id === stn.station_id;
                return (
                  <button
                    key={stn.station_id}
                    onClick={() => setSelectedStation(stn)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-sky-950/60 border-sky-400/60 shadow-xs'
                        : 'bg-forest-950/60 border-forest-800/50 hover:bg-forest-900/60'
                    }`}
                  >
                    <div className="text-xs font-bold text-white truncate">
                      {stn.city || (stn as any).city_name || 'City'}
                    </div>
                    <div className="text-[10px] text-mintAccent/70 truncate">
                      {stn.tourist_hub || stn.station_name || 'Station'}
                    </div>
                    <div className="text-[9px] text-mintAccent/50 font-mono mt-1 truncate">
                      {stn.operator || (stn as any).source || 'CPCB CAAQM'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pollutant Tabs */}
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-white uppercase tracking-wider block">
              Monitored Pollutant Parameter:
            </span>
            <div className="flex items-center gap-1.5 flex-wrap">
              {pollutants.map((pol) => {
                const isSelected = selectedPollutant.toLowerCase() === pol.code.toLowerCase();
                return (
                  <button
                    key={pol.code}
                    onClick={() => setSelectedPollutant(pol.code)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-sky-600 text-white shadow-xs'
                        : 'bg-forest-950/80 text-mintAccent/75 hover:bg-forest-900 hover:text-white border border-forest-800/50'
                    }`}
                  >
                    <span>{pol.name}</span>
                    <span className="text-[10px] opacity-70 ml-1">({pol.unit})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Measurements State */}
          {loadingMeasurements ? (
            <div className="p-4 rounded-xl bg-forest-950/60 border border-forest-800/50 text-xs text-mintAccent/70 animate-pulse">
              Querying XKDR Forum measurements for {selectedStation?.station_name || selectedStation?.station_id}...
            </div>
          ) : isConfigured && measurementsData?.measurements && measurementsData.measurements.length > 0 ? (
            <div className="p-4 rounded-xl bg-forest-950/80 border border-forest-800/60 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-white">
                  Observed Physical Concentration: {selectedStation?.station_name || (selectedStation as any)?.city_name}
                </span>
                <span className="text-[11px] font-mono text-mintAccent/60">
                  {measurementsData.record_count ?? (measurementsData as any).measurements_count ?? measurementsData.measurements.length} observations
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {measurementsData.measurements.slice(0, 4).map((m: any, i: number) => {
                  const ts = m.collected_at || m.timestamp || m.datetime || m.date || 'Recent observation';
                  const val = typeof m.value === 'number' ? m.value.toFixed(2) : String(m.value ?? '—');
                  const pollUnit = typeof measurementsData.pollutant === 'object' ? measurementsData.pollutant?.unit : (measurementsData.unit || 'µg/m³');
                  const unit = m.unit || pollUnit || 'µg/m³';
                  return (
                    <div key={i} className="p-3 rounded-lg bg-forest-900/60 border border-forest-800/40">
                      <span className="text-[10px] text-mintAccent/60 block truncate">{String(ts)}</span>
                      <span className="text-lg font-bold text-white font-mono">
                        {val} <span className="text-xs">{unit}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-forest-950/60 border border-forest-800/50 text-xs text-mintAccent/70 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-sky-400" />
                <span>
                  Station: <strong className="text-white">{selectedStation?.station_name || 'Jaipur Police Comm'}</strong> ({selectedStation?.city || (selectedStation as any)?.city_name || 'India'})
                </span>
              </div>
              <span className="text-[10px] text-mintAccent/50">
                {isConfigured
                  ? `No ${selectedPollutant.toUpperCase()} readings recorded in current window`
                  : `Pollutant: ${selectedPollutant.toUpperCase()} • Credential Required`}
              </span>
            </div>
          )}
        </div>
      )}

      <div className="pt-3 border-t border-forest-800/60 flex items-center justify-between text-[11px] text-mintAccent/60">
        <span>Attribution: Central Pollution Control Board (CPCB) & XKDR Forum</span>
        <a
          href="https://airquality.xkdr.org"
          target="_blank"
          rel="noreferrer"
          className="hover:text-white flex items-center gap-1 transition-colors"
        >
          <span>XKDR Air Quality Portal</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </Card>
  );
};
