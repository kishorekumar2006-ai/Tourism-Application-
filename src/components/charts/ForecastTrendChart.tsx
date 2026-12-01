import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Brain } from 'lucide-react';

export interface ForecastChartDataPoint {
  period: string;
  year: number;
  isForecast: boolean;
  actual?: number | null;
  predicted?: number | null;
  lower80?: number | null;
  upper80?: number | null;
  lower95?: number | null;
  upper95?: number | null;
  formattedActual?: string;
  formattedPredicted?: string;
  yoyGrowth?: number | null;
}

interface ForecastTrendChartProps {
  height?: number;
  data?: ForecastChartDataPoint[];
  unit?: string;
  unitShort?: string;
  modelName?: string;
  showBands?: boolean;
}

export const ForecastTrendChart: React.FC<ForecastTrendChartProps> = ({
  height = 380,
  data,
  unit = 'Visits',
  unitShort = 'Visits',
  modelName = 'Selected Statistical Model',
  showBands = true,
}) => {
  const [internalShowBands, setInternalShowBands] = useState<boolean>(showBands);

  // If live data is provided from API
  if (data && data.length > 0) {
    // Find the transition point (last historical year, e.g. 2024)
    const lastHist = [...data].filter((d) => !d.isForecast).pop();
    const transitionYear = lastHist?.year ?? 2024;
    const transitionVal = lastHist?.actual ?? null;

    const formattedChartData = data.map((d) => {
      const isTransition = d.year === transitionYear;
      return {
        ...d,
        // Actual line is plotted only up to transition
        historicalLine: !d.isForecast ? d.actual : undefined,
        // Forecast line connects from transition year to forecast points
        forecastLine: d.isForecast ? d.predicted : (isTransition ? transitionVal : undefined),
        // Confidence interval lines/bounds
        upper95Bound: (d.isForecast || isTransition) && internalShowBands
          ? (d.isForecast ? d.upper95 : transitionVal)
          : undefined,
        lower95Bound: (d.isForecast || isTransition) && internalShowBands
          ? (d.isForecast ? d.lower95 : transitionVal)
          : undefined,
        upper80Bound: (d.isForecast || isTransition) && internalShowBands
          ? (d.isForecast ? d.upper80 : transitionVal)
          : undefined,
        lower80Bound: (d.isForecast || isTransition) && internalShowBands
          ? (d.isForecast ? d.lower80 : transitionVal)
          : undefined,
      };
    });

    const formatYAxis = (v: number) => {
      if (v >= 1e9) return `${(v / 1e9).toFixed(1)}B`;
      if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
      if (v >= 1e3) return `${(v / 1e3).toFixed(0)}k`;
      return String(v);
    };

    return (
      <div className="space-y-3">
        {/* Chart Header Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-mintAccent font-semibold">Active Algorithm:</span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-mintAccent font-bold border border-mintAccent/30">
              {modelName}
            </span>
            <span className="text-white/60 text-[11px]">({unit})</span>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer text-white font-medium select-none">
              <input
                type="checkbox"
                checked={internalShowBands}
                onChange={(e) => setInternalShowBands(e.target.checked)}
                className="rounded accent-emerald-500 w-4 h-4 cursor-pointer"
              />
              <span className="text-xs text-mintAccent/90">Show 80% & 95% Prediction Bounds</span>
            </label>
          </div>
        </div>

        {/* Recharts Container */}
        <div style={{ width: '100%', height }}>
          <ResponsiveContainer>
            <ComposedChart data={formattedChartData} margin={{ top: 15, right: 25, bottom: 20, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(110, 231, 183, 0.12)" />
              <XAxis dataKey="period" stroke="#6EE7B7" fontSize={11} tickLine={false} />
              <YAxis
                stroke="#6EE7B7"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={formatYAxis}
              />

              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload as ForecastChartDataPoint & {
                      forecastLine?: number;
                      upper95Bound?: number;
                      lower95Bound?: number;
                    };
                    return (
                      <div className="glass-panel p-3.5 rounded-xl shadow-glass text-xs border border-mintAccent/30 min-w-[220px]">
                        <div className="flex items-center justify-between gap-3 border-b border-mintAccent/20 pb-1.5 mb-2">
                          <span className="font-bold text-white">Period: {label}</span>
                          {item.isForecast ? (
                            item.year <= 2026 ? (
                              <span className="bg-amber-400/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold border border-amber-400/30">
                                Interim Projection (2024 Baseline)
                              </span>
                            ) : (
                              <span className="bg-sky-400/20 text-sky-300 text-[10px] px-2 py-0.5 rounded-full font-bold border border-sky-400/30">
                                Future Predictive Forecast
                              </span>
                            )
                          ) : (
                            <span className="bg-emerald-500/20 text-mintAccent text-[10px] px-2 py-0.5 rounded-full font-semibold border border-mintAccent/30">
                              Verified Actual
                            </span>
                          )}
                        </div>

                        {!item.isForecast && item.actual !== undefined && item.actual !== null && (
                          <div className="space-y-1">
                            <p className="text-white font-bold flex items-center justify-between">
                              <span className="text-mintAccent/80">Historical Value:</span>
                              <span className="text-white font-extrabold">{item.formattedActual ?? item.actual.toLocaleString()}</span>
                            </p>
                            {item.yoyGrowth !== null && item.yoyGrowth !== undefined && (
                              <p className="text-[11px] text-mintAccent flex items-center justify-between">
                                <span>YoY Growth:</span>
                                <span>{item.yoyGrowth > 0 ? '+' : ''}{item.yoyGrowth.toFixed(1)}%</span>
                              </p>
                            )}
                          </div>
                        )}

                        {item.isForecast && (
                          <div className="space-y-1.5 mt-1 font-medium">
                            <p className="text-teal-300 font-extrabold flex items-center justify-between">
                              <span>Point Forecast:</span>
                              <span className="text-white font-black">{item.formattedPredicted ?? item.predicted?.toLocaleString()}</span>
                            </p>
                            {item.yoyGrowth !== null && item.yoyGrowth !== undefined && (
                              <p className="text-[11px] text-amber-300 flex items-center justify-between">
                                <span>Projected Growth:</span>
                                <span>{item.yoyGrowth > 0 ? '+' : ''}{item.yoyGrowth.toFixed(1)}%</span>
                              </p>
                            )}
                            {internalShowBands && item.lower95 !== undefined && item.upper95 !== undefined && (
                              <div className="pt-1.5 border-t border-mintAccent/15 text-[10px] space-y-0.5">
                                <p className="text-mintAccent/75 flex items-center justify-between">
                                  <span>80% CI:</span>
                                  <span>[{formatYAxis(item.lower80 ?? 0)} – {formatYAxis(item.upper80 ?? 0)}]</span>
                                </p>
                                <p className="text-sky-300/80 flex items-center justify-between">
                                  <span>95% CI:</span>
                                  <span>[{formatYAxis(item.lower95 ?? 0)} – {formatYAxis(item.upper95 ?? 0)}]</span>
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />

              <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 12, fontSize: 12, color: '#FFFFFF' }} />

              {/* Boundary marker for forecast origin */}
              <ReferenceLine
                x={String(transitionYear)}
                stroke="#FBBF24"
                strokeDasharray="4 4"
                label={{
                  value: `Baseline Cutoff (${transitionYear})`,
                  position: 'insideTopLeft',
                  fill: '#FBBF24',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              />

              {/* Historical Actuals Line */}
              <Line
                type="monotone"
                dataKey="historicalLine"
                name="Historical Actual (Verified)"
                stroke="#10B981"
                strokeWidth={3}
                dot={{ r: 4, fill: '#10B981', stroke: '#064E3B', strokeWidth: 1.5 }}
              />

              {/* Forecast Point Line */}
              <Line
                type="monotone"
                dataKey="forecastLine"
                name={`Statistical Forecast (${modelName})`}
                stroke="#38BDF8"
                strokeWidth={3}
                strokeDasharray="6 4"
                dot={{ r: 5, fill: '#38BDF8', stroke: '#0C4A6E', strokeWidth: 2 }}
              />

              {/* Upper 95% Bound */}
              {internalShowBands && (
                <Line
                  type="monotone"
                  dataKey="upper95Bound"
                  name="95% Upper Bound (CI)"
                  stroke="rgba(56, 189, 248, 0.45)"
                  strokeWidth={1.5}
                  strokeDasharray="2 2"
                  dot={false}
                />
              )}

              {/* Lower 95% Bound */}
              {internalShowBands && (
                <Line
                  type="monotone"
                  dataKey="lower95Bound"
                  name="95% Lower Bound (CI)"
                  stroke="rgba(56, 189, 248, 0.45)"
                  strokeWidth={1.5}
                  strokeDasharray="2 2"
                  dot={false}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  // Empty state when no verified data is available
  return (
    <div style={{ width: '100%', height }} className="flex flex-col items-center justify-center p-6 text-center rounded-2xl border border-mintAccent/20 bg-forest-900/40">
      <Brain className="w-10 h-10 text-mintAccent/40 mb-3" />
      <p className="text-sm font-semibold text-white">No Verified Forecast Projections Available</p>
      <p className="text-xs text-mintAccent/70 max-w-sm mt-1">
        Connect to R Plumber forecasting engine to generate empirical time-series projections with confidence intervals.
      </p>
    </div>
  );
};
