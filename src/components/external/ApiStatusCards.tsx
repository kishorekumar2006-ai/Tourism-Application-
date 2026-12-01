import React from 'react';
import {
  CloudSun,
  Globe2,
  Database,
  Wind,
  CheckCircle2,
  AlertCircle,
  Clock,
  KeyRound,
  RefreshCw,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import { Card } from '../common/Card';
import { Badge } from '../common/Badge';
import { ExternalApiStatusData, ProviderStatus } from '../../services/api';

interface ApiStatusCardsProps {
  statusData: ExternalApiStatusData | null;
  loading: boolean;
  onRefresh: () => void;
}

export const ApiStatusCards: React.FC<ApiStatusCardsProps> = ({
  statusData,
  loading,
  onRefresh,
}) => {
  const providers = statusData?.providers;

  const renderStatusBadge = (provider?: ProviderStatus) => {
    if (!provider) {
      return (
        <Badge variant="slate" size="sm">
          Checking...
        </Badge>
      );
    }
    if (provider.is_connected) {
      return (
        <Badge variant="emerald" size="sm" icon={<CheckCircle2 className="w-3 h-3 text-emerald-300" />}>
          Verified & Connected
        </Badge>
      );
    }
    if (provider.status === 'not_configured' || provider.status === 'credential_required') {
      return (
        <Badge variant="amber" size="sm" icon={<KeyRound className="w-3 h-3 text-amber-300" />}>
          Credential Required
        </Badge>
      );
    }
    return (
      <Badge variant="rose" size="sm" icon={<AlertCircle className="w-3 h-3 text-rose-300" />}>
        {provider.status.replace(/_/g, ' ')}
      </Badge>
    );
  };

  const cards = [
    {
      id: 'open_meteo',
      title: 'Open-Meteo Weather API',
      subtitle: 'Free & Open-Source Weather Forecasts',
      icon: CloudSun,
      iconColor: 'text-amber-400',
      provider: providers?.open_meteo,
      docsUrl: 'https://open-meteo.com/en/docs',
      authInfo: 'No API Key required (Public Endpoint)',
    },
    {
      id: 'world_bank',
      title: 'World Bank Indicators API',
      subtitle: 'Development Indicators (WDI v2)',
      icon: Globe2,
      iconColor: 'text-teal-400',
      provider: providers?.world_bank,
      docsUrl: 'https://datahelpdesk.worldbank.org/knowledgebase/articles/889392-about-the-indicators-api-documentation',
      authInfo: 'No API Key required (Open Data API)',
    },
    {
      id: 'data_gov',
      title: 'data.gov.in (OGD India)',
      subtitle: 'Open Government Data Platform India',
      icon: Database,
      iconColor: 'text-emerald-400',
      provider: providers?.data_gov,
      docsUrl: 'https://data.gov.in',
      authInfo: 'Requires DATA_GOV_IN_API_KEY in backend-r/.Renviron',
    },
    {
      id: 'xkdr_aqi',
      title: 'India Air Quality (XKDR Forum)',
      subtitle: 'CPCB CAAQMS Historical & Telemetry API',
      icon: Wind,
      iconColor: 'text-sky-400',
      provider: providers?.xkdr_aqi,
      docsUrl: 'https://airquality.xkdr.org',
      authInfo: 'Requires AQI_API_KEY Bearer token in backend-r/.Renviron',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <span>Provider Connectivity & Status Probes</span>
            <span className="text-xs font-normal text-mintAccent/70">
              ({statusData?.summary?.connected_count ?? '—'} of {statusData?.summary?.total_providers ?? 4} Operational)
            </span>
          </h3>
          <p className="text-xs text-mintAccent/70 mt-0.5">
            Real-time ping and authentication verification managed via R Plumber microservice proxy.
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-pill hover:bg-forest-800/60 text-xs font-bold text-mintAccent transition-all disabled:opacity-50 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Probe Gateways</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const p = card.provider;
          return (
            <Card key={card.id} className="p-4 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2 rounded-xl bg-forest-900/80 border border-forest-700/50">
                    <Icon className={`w-5 h-5 ${card.iconColor}`} />
                  </div>
                  {renderStatusBadge(p)}
                </div>

                <div className="mt-3">
                  <h4 className="text-sm font-bold text-white leading-tight">{card.title}</h4>
                  <p className="text-[11px] text-mintAccent/70 mt-0.5">{card.subtitle}</p>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-forest-800/60 text-[11px]">
                <div className="flex items-center justify-between text-mintAccent/80">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Latency:
                  </span>
                  <span className="font-mono text-white">
                    {p?.latency_ms !== null && p?.latency_ms !== undefined ? `${p.latency_ms} ms` : 'N/A'}
                  </span>
                </div>

                <div className="text-[10px] text-mintAccent/60 bg-forest-950/60 p-2 rounded-lg border border-forest-800/40">
                  <span className="font-semibold block text-mintAccent/90">Auth Requirement:</span>
                  <span className="truncate block" title={card.authInfo}>
                    {card.authInfo}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <a
                    href={card.docsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-teal-300 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    <span>Provider Docs</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {(p?.key_configured || ((card.id === 'data_gov' || card.id === 'xkdr_aqi') && p?.is_connected)) && (
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Key Active
                    </span>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
