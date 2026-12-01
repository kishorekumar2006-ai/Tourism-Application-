import React, { useState, useEffect, useMemo } from 'react';
import {
  Globe2,
  TrendingUp,
  AlertTriangle,
  Info,
  Calendar,
  Layers,
  ExternalLink,
  ShieldAlert,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Card, CardHeader } from '../common/Card';
import { Badge } from '../common/Badge';
import {
  fetchWorldBankIndicators,
  WorldBankData,
  WorldBankIndicatorItem,
} from '../../services/api';

export const WorldBankEconomicsWidget: React.FC = () => {
  const [wbData, setWbData] = useState<WorldBankData | null>(null);
  const [selectedIndicator, setSelectedIndicator] = useState<string>('NY.GDP.MKTP.KD.ZG');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    const loadWb = async () => {
      setLoading(true);
      setError(null);
      const res = await fetchWorldBankIndicators(2005, 2024);
      if (!isCurrent) return;
      if (res && res.success && res.data) {
        setWbData(res.data);
      } else {
        setError(res?.error || 'Failed to fetch World Bank indicators.');
      }
      setLoading(false);
    };

    loadWb();
    return () => {
      isCurrent = false;
    };
  }, []);

  const indicators = wbData?.indicators || {};
  const currentItem: WorldBankIndicatorItem | undefined = indicators[selectedIndicator];

  // Chart data points excluding NAs
  const chartData = useMemo(() => {
    if (!currentItem || !currentItem.series || !Array.isArray(currentItem.series)) return [];
    return currentItem.series
      .filter((d: any) => (d.has_data !== undefined ? d.has_data : true) && (d.scaled_value ?? d.value) !== null && (d.scaled_value ?? d.value) !== undefined)
      .map((d: any) => ({
        year: d.year,
        value: d.scaled_value ?? d.value,
        formatted: d.formatted,
      }));
  }, [currentItem]);

  return (
    <Card className="p-6 space-y-6">
      <CardHeader
        icon={<Globe2 className="w-5 h-5 text-teal-400" />}
        title="World Bank Development Indicators (India Macroeconomic Context)"
        subtitle="Independent cross-validation of national economic and employment metrics via World Development Indicators (WDI)"
        action={
          <Badge variant="emerald" size="sm">
            Official WDI v2 API
          </Badge>
        }
      />

      {/* Scientific Governance Notice */}
      <div className="p-4 rounded-xl bg-forest-950/70 border border-forest-800/80 text-xs text-mintAccent/80 space-y-1.5">
        <div className="flex items-center gap-2 font-bold text-teal-300">
          <Info className="w-4 h-4 text-teal-400 shrink-0" />
          <span>Macroeconomic vs. Direct Tourism Distinction</span>
        </div>
        <p className="text-[11px] leading-relaxed text-mintAccent/75">
          World Bank indicators represent <strong className="text-white">whole-of-economy macroeconomic aggregates</strong> (National GDP growth, aggregate services sector employment share, and balance-of-payments travel credits). They must be analyzed alongside, rather than substituted for, India Ministry of Tourism Direct Gross Value Added (TDGVA) compendium figures.
        </p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-mintAccent/60 text-xs animate-pulse">
          Querying World Bank API for India macroeconomic indicators...
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs">
          {error}
        </div>
      ) : wbData ? (
        <div className="space-y-6">
          {/* Indicator Selection Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {Object.values(indicators).map((item) => {
              const isSelected = selectedIndicator === item.code;
              return (
                <button
                  key={item.code}
                  onClick={() => setSelectedIndicator(item.code)}
                  className={`p-3.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'bg-teal-950/50 border-teal-400/60 shadow-xs'
                      : 'bg-forest-950/50 border-forest-800/50 hover:bg-forest-900/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-mono text-mintAccent/60">{item.code}</span>
                      {item.available ? (
                        <span className="text-emerald-400 font-semibold">Active</span>
                      ) : (
                        <span className="text-amber-400 font-semibold">Archived</span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-white mt-1 line-clamp-2">
                      {item.name}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-forest-800/60">
                    {item.available && ((item as any).latest_observation_value ?? item.latest_value) !== null && ((item as any).latest_observation_value ?? item.latest_value) !== undefined ? (
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="text-sm font-extrabold text-white truncate">
                          {(item as any).latest_observation_formatted ||
                            item.series?.find((s) => s.year === item.latest_observation_year)?.formatted ||
                            String((item as any).latest_observation_value ?? item.latest_value)}
                        </span>
                        <span className="text-[10px] text-mintAccent/60 shrink-0">
                          CY {item.latest_observation_year}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-amber-300/80 italic">
                        {item.status === 'archived_unavailable' || (item as any).meta?.expected_status === 'archived_unavailable'
                          ? 'Retired by WB'
                          : 'No data'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Indicator Detail & Recharts Line Chart */}
          {currentItem && currentItem.available ? (
            <div className="p-5 rounded-2xl bg-forest-950/80 border border-forest-800/60 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white">{currentItem.name}</h4>
                    <span className="text-xs font-mono text-teal-300">({currentItem.code})</span>
                  </div>
                  <p className="text-xs text-mintAccent/70 mt-0.5">
                    {(currentItem as any).reporting_note || currentItem.note || (currentItem as any).meta?.reporting_note || ''}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-mintAccent/60 block">Unit of Measure</span>
                  <span className="text-xs font-bold text-white">{currentItem.unit}</span>
                </div>
              </div>

              {/* Chart */}
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#07845F" opacity={0.15} />
                    <XAxis
                      dataKey="year"
                      stroke="#A7F3D0"
                      opacity={0.6}
                      tick={{ fill: '#A7F3D0', fontSize: 11 }}
                    />
                    <YAxis
                      stroke="#A7F3D0"
                      opacity={0.6}
                      tick={{ fill: '#A7F3D0', fontSize: 11 }}
                      domain={['auto', 'auto']}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#031F1B',
                        borderColor: '#07845F',
                        borderRadius: '0.75rem',
                        color: '#fff',
                        fontSize: '12px',
                      }}
                      formatter={(val: number) => [`${val} (${currentItem.unit})`, currentItem.name]}
                      labelFormatter={(label) => `Calendar Year: ${label}`}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#2DD4BF"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: '#14B8A6' }}
                      activeDot={{ r: 5, fill: '#5EEAD4' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Data Summary & Reporting Lag Caveat */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-3 border-t border-forest-800/60">
                <div className="p-2.5 rounded-lg bg-forest-900/60 border border-forest-800/40">
                  <span className="text-[10px] text-mintAccent/60 block">Available Time Horizon</span>
                  <span className="font-bold text-white">
                    {chartData[0]?.year} – {chartData[chartData.length - 1]?.year}
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-forest-900/60 border border-forest-800/40">
                  <span className="text-[10px] text-mintAccent/60 block">Observations Recorded</span>
                  <span className="font-bold text-white">{chartData.length} annual records</span>
                </div>
                <div className="p-2.5 rounded-lg bg-forest-900/60 border border-forest-800/40">
                  <span className="text-[10px] text-mintAccent/60 block">Latest Observed Value</span>
                  <span className="font-bold text-emerald-400">
                    {chartData[chartData.length - 1]?.formatted} (CY {chartData[chartData.length - 1]?.year})
                  </span>
                </div>
              </div>
            </div>
          ) : currentItem && !currentItem.available ? (
            <div className="p-6 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs space-y-2">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Indicator Unavailable or Retired by World Bank</span>
              </div>
              <p className="leading-relaxed">
                World Bank indicator <code className="text-white bg-amber-950/60 px-1 py-0.5 rounded">{currentItem.code}</code> ({currentItem.name}) returned an archive status code (Error 175) from the World Bank API.
              </p>
              <p className="text-amber-300/80 text-[11px]">
                In accordance with scientific research standards, TourismR refuses to substitute synthetic values or convert missing observations to zero. This indicator is preserved in the audit catalog with an honest unavailable status.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="pt-3 border-t border-forest-800/60 flex items-center justify-between text-[11px] text-mintAccent/60">
        <span>Attribution: World Bank World Development Indicators (CC-BY 4.0)</span>
        <a
          href="https://data.worldbank.org/country/india"
          target="_blank"
          rel="noreferrer"
          className="hover:text-white flex items-center gap-1 transition-colors"
        >
          <span>World Bank India Country Portal</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </Card>
  );
};
