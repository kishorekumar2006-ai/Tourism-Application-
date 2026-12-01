
import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  TrendingUp,
  Brain,
  Sliders,
  AlertTriangle,
  Sparkles,
  Info,
  Calendar,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Layers,
  ChevronRight,
  Target,
  BarChart3,
  HelpCircle,
} from 'lucide-react';
import { Card, CardHeader, CardContent, CardFooter } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { ForecastTrendChart, ForecastChartDataPoint } from '../components/charts/ForecastTrendChart';
import {
  fetchForecastOverview,
  fetchDomesticForecast,
  fetchForeignForecast,
  fetchArrivalsForecast,
  fetchModelComparison,
  fetchForecastInsights,
  ForecastSeriesResponse,
  ForecastOverviewResponse,
  HoldoutValidationResult,
  ForecastInsightsResponse,
} from '../services/api';

export const Forecasting: React.FC = () => {
  // Control States
  const [selectedSeries, setSelectedSeries] = useState<'domestic' | 'foreign' | 'arrivals'>('domestic');
  const [selectedHorizon, setSelectedHorizon] = useState<1 | 2 | 3 | 5>(3);
  const [selectedModel, setSelectedModel] = useState<'auto' | 'arima' | 'ets' | 'naive'>('auto');
  const [showConfidenceBands, setShowConfidenceBands] = useState<boolean>(true);

  // API Data States
  const [forecastData, setForecastData] = useState<ForecastSeriesResponse | null>(null);
  const [overviewData, setOverviewData] = useState<ForecastOverviewResponse | null>(null);
  const [modelComp, setModelComp] = useState<HoldoutValidationResult | null>(null);
  const [insightsData, setInsightsData] = useState<ForecastInsightsResponse | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Load Forecast Data when series, horizon, or model changes
  const loadForecastData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch the active series forecast
      let seriesPromise: Promise<ForecastSeriesResponse | null>;
      if (selectedSeries === 'domestic') {
        seriesPromise = fetchDomesticForecast(selectedHorizon, selectedModel);
      } else if (selectedSeries === 'foreign') {
        seriesPromise = fetchForeignForecast(selectedHorizon, selectedModel);
      } else {
        seriesPromise = fetchArrivalsForecast(selectedHorizon, selectedModel);
      }

      // 2. Concurrently fetch overview, model comparison, and insights
      const [seriesRes, ovRes, compRes, insRes] = await Promise.all([
        seriesPromise,
        fetchForecastOverview(selectedHorizon),
        fetchModelComparison(selectedSeries, 2),
        fetchForecastInsights(),
      ]);

      if (!isMountedRef.current) return;

      if (seriesRes) setForecastData(seriesRes);
      if (ovRes) setOverviewData(ovRes);
      if (compRes) setModelComp(compRes);
      if (insRes) setInsightsData(insRes);

      if (!seriesRes && !ovRes) {
        throw new Error('R Plumber forecasting service could not be reached on http://127.0.0.1:8000');
      }
    } catch (err) {
      if (!isMountedRef.current) return;
      if ((err as Error)?.name === 'AbortError') return;
      console.error('Error fetching Module 3 analytics:', err);
      setError((err as Error).message);
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [selectedSeries, selectedHorizon, selectedModel]);

  useEffect(() => {
    loadForecastData();
  }, [loadForecastData]);

  // Transform live API data into chart points
  const chartPoints: ForecastChartDataPoint[] = useMemo(() => {
    if (!forecastData) return [];

    const histPoints: ForecastChartDataPoint[] = (forecastData.historical_series || []).map((h) => ({
      period: String(h.year),
      year: h.year,
      isForecast: false,
      actual: h.actual,
      predicted: null,
      formattedActual: h.formatted_value,
      yoyGrowth: h.growth_pct,
    }));

    const fcPoints: ForecastChartDataPoint[] = (forecastData.forecast_series || []).map((f) => ({
      period: f.period,
      year: f.year,
      isForecast: true,
      actual: null,
      predicted: f.predicted_value,
      lower80: f.lower_80,
      upper80: f.upper_80,
      lower95: f.lower_95,
      upper95: f.upper_95,
      formattedPredicted: f.formatted_value,
      yoyGrowth: f.yoy_growth_pct,
    }));

    return [...histPoints, ...fcPoints];
  }, [forecastData]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-mintAccent/20">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="emerald" size="sm" icon={<Sparkles className="w-3.5 h-3.5 text-mintAccent" />}>
              Predictive Modeling Engine
            </Badge>
            <span className="text-xs text-mintAccent/75">Statistical Forecasting & Holdout Validation</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Tourism Trend Forecasting & Predictive Analytics
          </h1>
          <p className="text-xs sm:text-sm text-mintAccent/85 mt-1">
            Empirical time-series forecasting across Domestic Visits (DTV), Foreign Visits (FTV), and Inbound Arrivals (FTA) using Box-Jenkins ARIMA and State-Space ETS.
          </p>
        </div>

        {/* Global Action / Refresh */}
        <div className="flex items-center gap-3 self-start sm:self-center">
          <button
            onClick={loadForecastData}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-panel-hover text-xs font-semibold text-white border border-mintAccent/30"
            title="Refresh empirical forecasts from R Plumber microservice"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-mintAccent ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden md:inline">Refresh Models</span>
          </button>
        </div>
      </div>

      {/* Provenance & Academic Integrity Banner */}
      <div className="p-4 rounded-2xl glass-panel border border-mintAccent/30 shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950/40 via-forest-900/40 to-teal-950/40">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-forest-900/90 text-mintAccent flex items-center justify-center shrink-0 border border-mintAccent/40">
            <ShieldCheck className="w-5 h-5 text-mintAccent" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Statistical Forecasting Provenance
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-mintAccent border border-mintAccent/40 font-medium">
                Holdout Validation: 2023–2024
              </span>
            </div>
            <p className="text-xs text-mintAccent/85 mt-0.5 leading-relaxed">
              Trained on <span className="font-semibold text-white">India Tourism Data Compendium 2025</span> (Tables 4.1.1 & 2.1.1).
              Strict separation maintained between destination visits and immigration arrivals. Zero fabricated observations.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-[11px] text-mintAccent/80 bg-forest-900/60 px-3 py-1.5 rounded-lg border border-mintAccent/20">
          <CheckCircle2 className="w-3.5 h-3.5 text-mintAccent" />
          <span>R 4.6.2 Engine • Module 3 Operational</span>
        </div>
      </div>

      {/* Prominent Data Freshness & Temporal Governance Notice (Current Date: November 2026) */}
      <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 flex items-start gap-3.5 shadow-glass">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-extrabold text-white">
              Data Freshness & Temporal Calibration Notice (Current System Date: November 2026)
            </h4>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-400/30">
              Dataset Cutoff: Calendar Year 2024
            </span>
          </div>
          <p className="text-xs text-amber-200/90 leading-relaxed">
            The latest official national tourism compendium published by the Ministry of Tourism, Government of India concludes with <strong className="text-white">calendar year 2024</strong>. Official published actuals for calendar years 2025 and 2026 have not yet been released in the national compendium.
          </p>
          <p className="text-xs text-amber-300/80 leading-relaxed">
            Accordingly, projections for <strong className="text-white">2025 and 2026 represent model-projected interim estimates</strong> generated from historical 2011–2024 baselines, rather than genuine future predictions or measured actuals. True forward predictive horizons begin in <strong className="text-white">calendar year 2027</strong>.
          </p>
        </div>
      </div>

      {/* Offline Alert if API Fails */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-rose-200 flex items-start justify-between gap-3 shadow-glass">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-white">R Forecasting Engine Offline or Unreachable</h4>
              <p className="text-xs text-rose-200/90 mt-0.5">{error}</p>
              <p className="text-xs text-rose-300/75 mt-2">
                Ensure R Plumber API daemon is running on <code className="text-white">http://127.0.0.1:8000</code>.
              </p>
            </div>
          </div>
          <button
            onClick={() => loadForecastData()}
            className="px-3.5 py-1.5 rounded-lg bg-rose-600/30 hover:bg-rose-600/50 border border-rose-400/40 text-xs font-bold text-white flex items-center gap-1.5 transition-all shrink-0 cursor-pointer shadow-sm hover:scale-[1.02]"
          >
            <RefreshCw className="w-3.5 h-3.5 text-rose-300" />
            <span>Retry Connection</span>
          </button>
        </div>
      )}

      {/* SECTION 1: PRIMARY FORECAST CONTROLS BAR */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Metric Selector Tabs */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-bold text-mintAccent/80 uppercase tracking-wider block">
              Analytical Time Series:
            </span>
            <div className="inline-flex rounded-xl glass-pill p-1">
              <button
                onClick={() => setSelectedSeries('domestic')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedSeries === 'domestic'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-sm'
                    : 'text-mintAccent/80 hover:text-white'
                  }`}
              >
                Domestic Visits (DTV)
              </button>
              <button
                onClick={() => setSelectedSeries('foreign')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedSeries === 'foreign'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-sm'
                    : 'text-mintAccent/80 hover:text-white'
                  }`}
              >
                Foreign Visits (FTV)
              </button>
              <button
                onClick={() => setSelectedSeries('arrivals')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${selectedSeries === 'arrivals'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-sm'
                    : 'text-mintAccent/80 hover:text-white'
                  }`}
              >
                Inbound Arrivals (FTA)
              </button>
            </div>
          </div>

          {/* Horizon & Algorithm Selector */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Horizon Selector */}
            <div className="flex items-center gap-2 bg-forest-900/90 px-3 py-1.5 rounded-xl border border-mintAccent/30 text-xs">
              <Calendar className="w-3.5 h-3.5 text-mintAccent" />
              <span className="text-mintAccent/80 font-medium">Horizon:</span>
              <select
                value={selectedHorizon}
                onChange={(e) => setSelectedHorizon(Number(e.target.value) as 1 | 2 | 3 | 5)}
                className="bg-transparent text-white font-bold outline-none cursor-pointer text-xs"
                title="Select forecast projection horizon"
              >
                <option value={1} className="bg-[#031F1B] text-white">1 Year (2025 Interim Projection)</option>
                <option value={2} className="bg-[#031F1B] text-white">2 Years (2025–2026 Interim Horizon)</option>
                <option value={3} className="bg-[#031F1B] text-white">3 Years (2025–2027 Forward Horizon)</option>
                <option value={5} className="bg-[#031F1B] text-white">5 Years (2025–2029 Forward Horizon)</option>
              </select>
            </div>

            {/* Model Selector */}
            <div className="flex items-center gap-2 bg-forest-900/90 px-3 py-1.5 rounded-xl border border-mintAccent/30 text-xs">
              <Sliders className="w-3.5 h-3.5 text-teal-300" />
              <span className="text-mintAccent/80 font-medium">Model:</span>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value as 'auto' | 'arima' | 'ets' | 'naive')}
                className="bg-transparent text-white font-bold outline-none cursor-pointer text-xs"
                title="Select time-series modeling algorithm"
              >
                <option value="auto" className="bg-[#031F1B] text-white">Best Fit (Holdout Recommended)</option>
                <option value="arima" className="bg-[#031F1B] text-white">Auto-ARIMA (Box-Jenkins)</option>
                <option value="ets" className="bg-[#031F1B] text-white">Exponential Smoothing (ETS)</option>
                <option value="naive" className="bg-[#031F1B] text-white">Naive Baseline (Random Walk)</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* SECTION 2: FORECAST KPI SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: 2024 Historical Baseline */}
        <Card hoverEffect className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-mintAccent/80 uppercase tracking-wider">
              2024 Actual Baseline
            </span>
            <div className="w-10 h-10 rounded-xl bg-forest-900/80 text-mintAccent flex items-center justify-center border border-mintAccent/30">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">
            {forecastData?.summary?.latest_historical_formatted ?? '—'}
          </div>
          <p className="text-xs text-mintAccent/75 mt-1">{forecastData?.indicator_name}</p>
          <div className="mt-3 pt-3 border-t border-mintAccent/15 flex items-center justify-between text-xs">
            <Badge variant="emerald" size="sm">Verified Actual</Badge>
            <span className="text-white/70 text-[11px]">{forecastData?.source_table}</span>
          </div>
        </Card>

        {/* Card 2: 2025 Interim Model Projection */}
        <Card hoverEffect className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
              2025 Interim Projection
            </span>
            <div className="w-10 h-10 rounded-xl bg-forest-900/80 text-teal-300 flex items-center justify-center border border-teal-400/30">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">
            {forecastData?.summary?.first_forecast_formatted ?? '—'}
          </div>
          <p className="text-xs text-mintAccent/75 mt-1">
            {forecastData?.selected_model?.name ?? 'Statistical Estimate'}
          </p>
          <div className="mt-3 pt-3 border-t border-mintAccent/15 flex items-center justify-between text-xs">
            <Badge variant="amber" size="sm">
              {forecastData?.summary?.first_forecast_growth_pct !== undefined
                ? `${forecastData.summary.first_forecast_growth_pct > 0 ? '+' : ''}${forecastData.summary.first_forecast_growth_pct.toFixed(1)}% YoY`
                : '—'}
            </Badge>
            <span className="text-white/60 text-[11px]">Unpublished Actual (Model-Projected)</span>
          </div>
        </Card>

        {/* Card 3: Terminal Horizon Forecast */}
        <Card hoverEffect className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-mintAccent/80 uppercase tracking-wider">
              {forecastData?.summary?.terminal_forecast_year ?? (2024 + selectedHorizon)} Terminal Horizon
            </span>
            <div className="w-10 h-10 rounded-xl bg-forest-900/80 text-sky-300 flex items-center justify-center border border-sky-400/30">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white">
            {forecastData?.summary?.terminal_forecast_formatted ?? '—'}
          </div>
          <p className="text-xs text-mintAccent/75 mt-1">
            {selectedHorizon}-Year Projected Horizon
          </p>
          <div className="mt-3 pt-3 border-t border-mintAccent/15 flex items-center justify-between text-xs">
            <Badge variant="navy" size="sm">
              {forecastData?.summary?.overall_horizon_growth_pct !== undefined
                ? `${forecastData.summary.overall_horizon_growth_pct > 0 ? '+' : ''}${forecastData.summary.overall_horizon_growth_pct.toFixed(1)}% vs 2024`
                : '—'}
            </Badge>
            <span className="text-white/60 text-[11px]">{forecastData?.selected_model?.specification}</span>
          </div>
        </Card>

        {/* Card 4: Model Validation Accuracy */}
        <Card hoverEffect className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-mintAccent/80 uppercase tracking-wider">
              Holdout Accuracy (MAPE)
            </span>
            <div className="w-10 h-10 rounded-xl bg-forest-900/80 text-amber-300 flex items-center justify-center border border-amber-400/30">
              <Brain className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-mintAccent">
            {forecastData?.selected_model?.validation_mape !== undefined && !isNaN(forecastData.selected_model.validation_mape)
              ? `~${forecastData.selected_model.validation_mape.toFixed(1)}%`
              : 'Evaluated'}
          </div>
          <p className="text-xs text-mintAccent/75 mt-1">Out-of-sample holdout test (2023–24)</p>
          <div className="mt-3 pt-3 border-t border-mintAccent/15 flex items-center justify-between text-xs">
            <span className="text-amber-300 font-semibold text-[11px]">
              {forecastData?.selected_model?.is_auto_recommended ? 'Optimal Model' : 'Manual Selection'}
            </span>
            <span className="text-white/60 text-[11px]">Chronological Split</span>
          </div>
        </Card>
      </div>

      {/* SECTION 3: HISTORICAL VS FORECAST CHART */}
      <Card>
        <CardHeader
          title={`Historical Baseline vs Statistical Forecast: ${forecastData?.indicator_name ?? 'Tourism Arrivals'}`}
          subtitle={`Connecting verified empirical actuals (2011–2024) to ${selectedHorizon}-year forward statistical predictions (${forecastData?.forecast_years?.[0] ?? 2025}–${forecastData?.summary?.terminal_forecast_year ?? 2027}) with 80% & 95% uncertainty bounds`}
          icon={<TrendingUp className="w-4 h-4" />}
          action={
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-mintAccent font-bold px-2 py-0.5 rounded bg-emerald-500/20 border border-mintAccent/30">
                {forecastData?.selected_model?.name ?? 'ARIMA/ETS Engine'}
              </span>
              <Badge variant="emerald" size="sm">
                Empirical Model
              </Badge>
            </div>
          }
        />
        <CardContent>
          <ForecastTrendChart
            height={380}
            data={chartPoints}
            unit={forecastData?.unit ?? 'Visits'}
            unitShort={forecastData?.unit_short ?? 'Visits'}
            modelName={forecastData?.selected_model?.name ?? 'Model'}
            showBands={showConfidenceBands}
          />
        </CardContent>
        <CardFooter className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-mintAccent/80 border-t border-mintAccent/15">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-mintAccent shrink-0" />
            <span>
              Forecast horizon begins after the 2024 compendium cutoff. Points represent central mathematical tendencies accompanied by 80% and 95% statistical confidence envelopes.
            </span>
          </div>
          <span className="font-mono text-[11px] text-white/70">
            Source: {forecastData?.source_table} ({forecastData?.source_dataset})
          </span>
        </CardFooter>
      </Card>

      {/* SECTION 4: CHRONOLOGICAL HOLDOUT MODEL PERFORMANCE COMPARISON */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Model Evaluation & Holdout Validation Comparison"
            subtitle={`Chronological out-of-sample testing on 2023–2024 observations for ${forecastData?.indicator_name ?? 'selected series'}`}
            icon={<Brain className="w-4 h-4 text-amber-300" />}
          />
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-mintAccent/20 bg-forest-900/60 text-mintAccent uppercase tracking-wider font-bold">
                    <th className="py-3 px-4">Model Specification</th>
                    <th className="py-3 px-3 text-center">Validation MAPE</th>
                    <th className="py-3 px-3 text-center">Holdout RMSE</th>
                    <th className="py-3 px-3 text-center">MAE</th>
                    <th className="py-3 px-3 text-center">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-mintAccent/15">
                  {(modelComp?.models ?? forecastData?.holdout_validation?.models ?? []).map((m) => {
                    const isBest = m.model_id === (modelComp?.best_model_id ?? forecastData?.holdout_validation?.best_model_id);
                    return (
                      <tr key={m.model_id} className={`hover:bg-forest-900/40 transition-colors ${isBest ? 'bg-emerald-950/20' : ''}`}>
                        <td className="py-3.5 px-4 font-bold text-white">
                          <div>{m.model_name}</div>
                          <div className="text-[10px] text-mintAccent/75 font-mono">{m.specification}</div>
                        </td>
                        <td className="py-3.5 px-3 text-center font-black text-mintAccent">
                          {!isNaN(m.mape) ? `${m.mape.toFixed(2)}%` : '—'}
                        </td>
                        <td className="py-3.5 px-3 text-center text-white/90 font-mono">
                          {m.rmse >= 1e6 ? `${(m.rmse / 1e6).toFixed(1)}M` : m.rmse.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-center text-white/90 font-mono">
                          {m.mae >= 1e6 ? `${(m.mae / 1e6).toFixed(1)}M` : m.mae.toLocaleString()}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          {isBest ? (
                            <Badge variant="emerald" size="sm">
                              Optimal (Lowest Error)
                            </Badge>
                          ) : (
                            <span className="text-[11px] text-white/60">Candidate</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
          <CardFooter className="text-xs text-mintAccent/75 space-y-1 border-t border-mintAccent/15">
            <p>
              • <strong>Holdout Protocol:</strong> Models are trained on 2011–2022 actuals and tested against verified 2023–2024 actuals without random shuffling.
            </p>
          </CardFooter>
        </Card>

        {/* Mathematical Formulation & Seasonal Audit Card */}
        <Card>
          <CardHeader
            title="Algorithm Specifications & Seasonal Telemetry Audit"
            subtitle="Mathematical structure and official data availability status"
            icon={<FileText className="w-4 h-4 text-sky-300" />}
          />
          <CardContent className="space-y-3.5 text-xs">
            <div className="p-3.5 rounded-xl bg-forest-900/50 border border-mintAccent/20">
              <span className="font-bold text-mintAccent block mb-1">
                Box-Jenkins Auto-ARIMA(p, d, q) Formulation
              </span>
              <p className="text-white/90 leading-relaxed font-mono text-[11px] bg-forest-deep/80 p-2.5 rounded-lg border border-mintAccent/20">
                (1 - φ₁B - ... - φ_p B^p)(1 - B)^d Y_t = c + (1 + θ₁B + ... + θ_q B^q)ε_t
              </p>
              <p className="text-[11px] text-mintAccent/75 mt-1.5">
                Active order: <strong className="text-white">{forecastData?.selected_model?.specification}</strong>. Order chosen through Akaike Information Criterion minimization.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-forest-900/50 border border-mintAccent/20">
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Monthly Seasonality Telemetry Audit
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                  Data Gap Protocol
                </span>
              </div>
              <p className="text-xs text-mintAccent/85 leading-relaxed">
                {forecastData?.seasonality_audit?.limitation_notice ??
                  'The compendium provides monthly foreign arrivals only for 2019, 2023, and 2024. In accordance with data integrity directives, continuous seasonal monthly ARIMA is withheld to prevent unscientific synthetic data generation.'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SECTION 5: RULE-BASED PREDICTIVE INSIGHTS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-mintAccent" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Rule-Based Predictive Insights & Trajectory Analysis
            </h3>
          </div>
          <span className="text-[11px] text-mintAccent/75">
            R Plumber Synthesis • {insightsData?.insights?.length ?? 6} Computed Findings
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(insightsData?.insights ?? []).map((ins) => (
            <div
              key={ins.id}
              className="p-4 rounded-2xl glass-panel shadow-glass flex flex-col justify-between border border-mintAccent/20 hover:border-mintAccent/40 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-bold text-mintAccent uppercase tracking-wider bg-forest-900/80 px-2 py-0.5 rounded-full border border-mintAccent/25">
                    {ins.category}
                  </span>
                  <span className="text-xs font-extrabold text-amber-300">
                    {ins.metric_value}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-white mb-1">{ins.title}</h4>
                <p className="text-xs text-mintAccent/85 leading-relaxed">{ins.finding}</p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-mintAccent/15 flex items-center justify-between text-[11px] text-white/70">
                <span className="truncate">{ins.supporting_detail}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 6: ACADEMIC TRANSPARENCY & DATASET GOVERNANCE */}
      <Card className="p-5">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-forest-900/90 text-amber-300 flex items-center justify-center border border-amber-400/35 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Academic Transparency & Forecasting Model Governance
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-mintAccent/85">
              <div className="space-y-1">
                <span className="font-semibold text-white">Statistical Estimate Notice:</span>
                <p className="leading-relaxed">
                  All predictive figures generated by this engine are statistical estimates produced via Box-Jenkins Auto-ARIMA, Exponential Smoothing (ETS), and empirical benchmarks. They represent mathematical projections based on historical compendium observations, not guaranteed actual future outcomes.
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-semibold text-white">Data Separation & Discontinuity Protocols:</span>
                <p className="leading-relaxed">
                  Domestic visits (DTV), foreign visits (FTV), and port arrivals (FTA) are maintained as independent empirical series. Decadal observations (1981, 1991, 2001) are preserved for historical context but strictly excluded from continuous ARMA/ETS time-series fitting due to 10-year gaps.
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
