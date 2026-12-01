import React, { useState, useEffect } from 'react';
import {
  Globe,
  Radio,
  CheckCircle2,
  ShieldCheck,
  Server,
  CloudSun,
  Globe2,
  Database,
  Wind,
} from 'lucide-react';
import { ApiStatusCards } from '../components/external/ApiStatusCards';
import { LiveWeatherWidget } from '../components/external/LiveWeatherWidget';
import { WorldBankEconomicsWidget } from '../components/external/WorldBankEconomicsWidget';
import { DataGovExplorerWidget } from '../components/external/DataGovExplorerWidget';
import { AirQualityTelemetryWidget } from '../components/external/AirQualityTelemetryWidget';
import { fetchExternalApiStatus, ExternalApiStatusData } from '../services/api';

export const ExternalIntegrations: React.FC = () => {
  const [statusData, setStatusData] = useState<ExternalApiStatusData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStatus = async () => {
    setLoading(true);
    const res = await fetchExternalApiStatus(10000);
    if (res && res.success && res.data) {
      setStatusData(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadStatus();
  }, []);

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-mintAccent/80 uppercase tracking-wider mb-1">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Module 4 • Live Intelligence & Data Gateways</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Live External APIs & Intelligence Hub
          </h1>
          <p className="text-xs sm:text-sm text-mintAccent/75 mt-1 max-w-3xl leading-relaxed">
            Multi-source integration layer providing real-time meteorological conditions, World Bank macroeconomic benchmarks, Indian Open Government Data (data.gov.in), and continuous ambient air quality telemetry across Indian tourist destinations.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-mintAccent/90 bg-forest-900/60 px-3 py-1.5 rounded-xl border border-forest-700/50 shadow-xs">
            <Server className="w-3.5 h-3.5 text-emerald-400" />
            <span>R 4.6.2 Plumber Gateway</span>
          </div>
        </div>
      </div>

      {/* Temporal & Architectural Governance Banner */}
      <div className="p-4 rounded-2xl bg-forest-950/70 border border-emerald-500/30 text-mintAccent/85 flex items-start gap-3 shadow-glass">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h4 className="text-xs sm:text-sm font-bold text-white">
            Architectural Separation & Zero Synthetic Data Governance
          </h4>
          <p className="text-xs text-mintAccent/75 leading-relaxed">
            All external API requests are proxied securely through the R backend to protect credentials and enforce schema validation. Live external datasets are strictly isolated from the historical 2011–2024 Tourism Compendium records. When credentials or provider records are unavailable, honest empty states are presented without synthetic or demo filler.
          </p>
        </div>
      </div>

      {/* 1. Status Cards */}
      <ApiStatusCards
        statusData={statusData}
        loading={loading}
        onRefresh={loadStatus}
      />

      {/* 2. Open-Meteo Live Weather & Forecast */}
      <LiveWeatherWidget />

      {/* 3. World Bank Macroeconomic Indicators */}
      <WorldBankEconomicsWidget />

      {/* 4. data.gov.in Open Government Data Explorer */}
      <DataGovExplorerWidget />

      {/* 5. XKDR Forum Ambient Air Quality Telemetry */}
      <AirQualityTelemetryWidget />
    </div>
  );
};
export default ExternalIntegrations;
