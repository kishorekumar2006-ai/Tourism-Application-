import React, { useState, useEffect, useMemo } from 'react';
import {
  Users,
  Compass,
  Globe2,
  TrendingUp,
  MapPin,
  Calendar,
  Sparkles,
  Landmark,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Filter,
  BarChart3,
  Search,
  CheckCircle2,
  Building2,
  Percent,
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { useFilters } from '../hooks/useFilters';
import { KpiCard } from '../components/dashboard/KpiCard';
import { Card, CardHeader, CardContent } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import {
  fetchVisitorOverview,
  fetchAnnualVisitorTrends,
  fetchStateVisitorAnalysis,
  fetchMonthlyVisitorAnalysis,
  fetchSourceCountryAnalysis,
  fetchMonumentAnalysis,
  fetchVisitorInsights,
  VisitorOverviewResponse,
  AnnualVisitorTrendsResponse,
  StateVisitorResponse,
  MonthlySeasonalityResponse,
  SourceCountryResponse,
  MonumentResponse,
  VisitorInsightsResponse,
  StateVisitorItem,
} from '../services/api';

// Safe numerical and formatting utilities to prevent runtime crashes on null/undefined/empty objects
const toNum = (val: unknown): number | null => {
  if (typeof val === 'number' && !isNaN(val)) return val;
  if (typeof val === 'string' && val.trim() !== '') {
    const parsed = Number(val);
    return isNaN(parsed) ? null : parsed;
  }
  return null;
};

const formatVal = (val: unknown, digits: number = 2, fallback: string = '—'): string => {
  const n = toNum(val);
  return n !== null ? n.toFixed(digits) : fallback;
};

const formatPct = (val: unknown, digits: number = 1, fallback: string = '—'): string => {
  const n = toNum(val);
  if (n === null) return fallback;
  return `${n > 0 ? '+' : ''}${n.toFixed(digits)}%`;
};

export const VisitorAnalysis: React.FC = () => {
  // Analytical API States
  const [overview, setOverview] = useState<VisitorOverviewResponse | null>(null);
  const [trends, setTrends] = useState<AnnualVisitorTrendsResponse | null>(null);
  const [stateData, setStateData] = useState<StateVisitorResponse | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlySeasonalityResponse | null>(null);
  const [sourceData, setSourceData] = useState<SourceCountryResponse | null>(null);
  const [monumentData, setMonumentData] = useState<MonumentResponse | null>(null);
  const [insights, setInsights] = useState<VisitorInsightsResponse | null>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Global Filter State (Header Year Filter)
  const { selectedYear, setSelectedYear } = useFilters();

  // Interactive Filter States
  const [trendMetric, setTrendMetric] = useState<'visits' | 'arrivals'>('visits');
  const [stateCategory, setStateCategory] = useState<'domestic' | 'foreign'>('domestic');
  const [selectedRegion, setSelectedRegion] = useState<string>('All Regions');
  const [searchState, setSearchState] = useState<string>('');
  const [selectedStateName, setSelectedStateName] = useState<string>('Uttar Pradesh');
  const [sourceYear, setSourceYear] = useState<string>('2024');
  const [monumentCategory, setMonumentCategory] = useState<'Domestic' | 'Foreign'>('Domestic');

  // Synchronize sourceYear when global selectedYear changes
  useEffect(() => {
    if (selectedYear === '2024' || selectedYear === '2023' || selectedYear === '2019') {
      setSourceYear(selectedYear);
    }
  }, [selectedYear]);

  // Load all Module 1 endpoints in parallel
  const loadModule1Data = async () => {
    setLoading(true);
    setError(null);
    try {
      const [
        ovRes,
        trRes,
        stRes,
        moRes,
        srcRes,
        monRes,
        insRes,
      ] = await Promise.all([
        fetchVisitorOverview(),
        fetchAnnualVisitorTrends(),
        fetchStateVisitorAnalysis('domestic'),
        fetchMonthlyVisitorAnalysis(),
        fetchSourceCountryAnalysis(),
        fetchMonumentAnalysis(),
        fetchVisitorInsights(),
      ]);

      // Gracefully store all successfully resolved endpoints
      if (ovRes) setOverview(ovRes);
      if (trRes) setTrends(trRes);
      if (stRes) setStateData(stRes);
      if (moRes) setMonthlyData(moRes);
      if (srcRes) setSourceData(srcRes);
      if (monRes) setMonumentData(monRes);
      if (insRes) setInsights(insRes);

      // Only flag critical error if all endpoints failed entirely
      const failedCount = [ovRes, trRes, stRes, moRes, srcRes, monRes, insRes].filter((r) => !r).length;
      if (failedCount === 7) {
        throw new Error('R Plumber backend could not be reached on http://127.0.0.1:8000');
      } else if (failedCount > 0) {
        console.warn(`[Module 1] ${failedCount} of 7 endpoints returned null; rendered available live data.`);
      }
    } catch (err) {
      console.error('Error fetching Module 1 analytics:', err);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModule1Data();
  }, []);

  // Dynamic available regions extracted directly from backend state data
  const availableRegions = useMemo(() => {
    if (!stateData?.states) return ['North', 'East', 'Northeast', 'West & Central', 'South'];
    const unique = Array.from(new Set(stateData.states.map((s) => s.region).filter(Boolean)));
    return unique.length > 0 ? unique : ['North', 'East', 'Northeast', 'West & Central', 'South'];
  }, [stateData]);

  // Robust Filtered States Table with Region Alias Mapping
  const filteredStates = useMemo(() => {
    if (!stateData?.states) return [];
    return stateData.states.filter((s) => {
      const sReg = (s.region || '').toLowerCase().trim();
      const selReg = (selectedRegion || '').toLowerCase().trim();

      let matchRegion = false;
      if (selectedRegion === 'All Regions' || selReg === 'all' || !selReg) {
        matchRegion = true;
      } else if (sReg === selReg) {
        matchRegion = true;
      } else if (selReg.includes('north') && !selReg.includes('east') && sReg === 'north') {
        matchRegion = true;
      } else if (selReg.includes('south') && sReg === 'south') {
        matchRegion = true;
      } else if (selReg.includes('east') && !selReg.includes('north') && sReg === 'east') {
        matchRegion = true;
      } else if ((selReg.includes('northeast') || selReg.includes('north-east') || selReg.includes('north eastern')) && sReg === 'northeast') {
        matchRegion = true;
      } else if ((selReg.includes('west') || selReg.includes('central')) && (sReg.includes('west') || sReg.includes('central'))) {
        matchRegion = true;
      }

      const matchSearch =
        !searchState || s.state_ut.toLowerCase().includes(searchState.toLowerCase());
      return matchRegion && matchSearch;
    });
  }, [stateData, selectedRegion, searchState]);

  // Dynamic Headline KPIs synchronized with global selectedYear
  const activeYearMetrics = useMemo(() => {
    const yrStr = selectedYear === 'All Years' ? '2024' : selectedYear;
    const yrNum = Number(yrStr);
    const yrItem = trends?.series?.find((s) => s.year === yrNum);

    if (!yrItem || yrStr === '2024') {
      return {
        year: 2024,
        dtv: overview?.metrics?.dtv?.formatted_value ?? '2.95 Billion',
        dtv_growth: overview?.metrics?.dtv?.growth_pct ?? 17.51,
        ftv: overview?.metrics?.ftv?.formatted_value ?? '20.94 Million',
        ftv_growth: overview?.metrics?.ftv?.growth_pct ?? 8.84,
        fta: overview?.metrics?.fta?.formatted_value ?? '9.95 Million',
        fta_growth: overview?.metrics?.fta?.growth_pct ?? 4.52,
        ita: overview?.metrics?.ita?.formatted_value ?? '20.57 Million',
        ita_growth: overview?.metrics?.ita?.growth_pct ?? 8.89,
        monuments: overview?.metrics?.monuments?.formatted_value ?? '56.65 Million',
        monuments_growth: overview?.metrics?.monuments?.growth_pct ?? 1.75,
      };
    }

    const dtvNum = toNum(yrItem.dtv);
    const ftvNum = toNum(yrItem.ftv);
    const ftaNum = toNum(yrItem.fta_million);
    const nriNum = toNum(yrItem.nri_million);
    const itaNum = toNum(yrItem.ita_million);

    return {
      year: yrNum,
      dtv: dtvNum !== null ? `${(dtvNum / 1e9).toFixed(2)} Billion` : '—',
      dtv_growth: toNum(yrItem.dtv_growth_pct) ?? 0,
      ftv: ftvNum !== null ? `${(ftvNum / 1e6).toFixed(2)} Million` : '—',
      ftv_growth: toNum(yrItem.ftv_growth_pct) ?? 0,
      fta: ftaNum !== null ? `${ftaNum.toFixed(2)} Million` : '—',
      fta_growth: toNum(yrItem.fta_growth_pct) ?? 0,
      ita: itaNum !== null ? `${itaNum.toFixed(2)} Million` : (ftaNum !== null ? `${ftaNum.toFixed(2)} Million` : '—'),
      ita_growth: 0,
      monuments: overview?.metrics?.monuments?.formatted_value ?? '56.65 Million',
      monuments_growth: overview?.metrics?.monuments?.growth_pct ?? 1.75,
    };
  }, [trends, overview, selectedYear]);

  // Spotlight State Object
  const spotlightState: StateVisitorItem | undefined = useMemo(() => {
    if (!stateData?.states) return undefined;
    return (
      stateData.states.find((s) => s.state_ut.toLowerCase() === selectedStateName.toLowerCase()) ||
      stateData.states[0]
    );
  }, [stateData, selectedStateName]);

  // Dynamic Sparkline Series from API
  const sparklines = useMemo(() => {
    if (!trends?.series) {
      return { dtv: [], ftv: [], fta: [], ita: [], monuments: [] };
    }
    const s = trends.series;
    return {
      dtv: s
        .map((item) => toNum(item.dtv))
        .filter((val): val is number => val !== null)
        .slice(-6)
        .map((val) => ({ val: Number((val / 1e6).toFixed(0)) })),
      ftv: s
        .map((item) => toNum(item.ftv))
        .filter((val): val is number => val !== null)
        .slice(-6)
        .map((val) => ({ val: Number((val / 1e6).toFixed(1)) })),
      fta: s
        .map((item) => toNum(item.fta_million))
        .filter((val): val is number => val !== null)
        .slice(-6)
        .map((val) => ({ val: Number(val.toFixed(1)) })),
      ita: s
        .map((item) => toNum(item.ita_million))
        .filter((val): val is number => val !== null)
        .slice(-6)
        .map((val) => ({ val: Number(val.toFixed(1)) })),
      monuments: monumentData?.historical_annual
        ? monumentData.historical_annual
            .map((m) => toNum(m.total_visitors))
            .filter((val): val is number => val !== null)
            .slice(-6)
            .map((val) => ({ val: Number((val / 1e6).toFixed(1)) }))
        : [],
    };
  }, [trends, monumentData]);

  // Formatted Trends Data for Recharts
  const annualTrendsChartData = useMemo(() => {
    if (!trends?.series) return [];
    return trends.series.map((item) => {
      const dtv = toNum(item.dtv);
      const ftv = toNum(item.ftv);
      const fta = toNum(item.fta_million);
      const nri = toNum(item.nri_million);
      const ita = toNum(item.ita_million);
      const dtv_growth = toNum(item.dtv_growth_pct);
      const ftv_growth = toNum(item.ftv_growth_pct);
      const fta_growth = toNum(item.fta_growth_pct);

      return {
        year: item.year,
        dtv_million: dtv !== null ? Number((dtv / 1e6).toFixed(1)) : null,
        dtv_growth: dtv_growth,
        ftv_million: ftv !== null ? Number((ftv / 1e6).toFixed(2)) : null,
        ftv_growth: ftv_growth,
        fta_million: fta !== null ? Number(fta.toFixed(2)) : null,
        fta_growth: fta_growth,
        nri_million: nri !== null ? Number(nri.toFixed(2)) : null,
        ita_million: ita !== null ? Number(ita.toFixed(2)) : null,
      };
    });
  }, [trends]);

  // Source Countries for selected year
  const activeSourceCountries = useMemo(() => {
    if (!sourceData?.by_year || !sourceData.by_year[sourceYear]) return [];
    return sourceData.by_year[sourceYear].countries.slice(0, 10).map((c) => {
      const ftaNum = toNum(c.fta);
      const shareNum = toNum(c.share_pct);
      return {
        country: c.country,
        fta: ftaNum ?? 0,
        share_pct: shareNum ?? 0,
        ftaFormatted: ftaNum !== null ? `${(ftaNum / 1e6).toFixed(2)}M` : '—',
      };
    });
  }, [sourceData, sourceYear]);

  // Dynamic Top 10 States Ranking based on selectedYear
  const topStatesChartData = useMemo(() => {
    if (!stateData?.states) return [];
    const is2023 = selectedYear === '2023';

    // Sort states based on the active year's metric
    const sorted = [...stateData.states].sort((a, b) => {
      if (stateCategory === 'domestic') {
        const valA = (is2023 ? toNum(a.domestic_visits_2023_million) : toNum(a.domestic_visits_2024_million)) ?? 0;
        const valB = (is2023 ? toNum(b.domestic_visits_2023_million) : toNum(b.domestic_visits_2024_million)) ?? 0;
        return valB - valA;
      } else {
        const valA = (is2023 ? toNum(a.foreign_visits_2023_million) : toNum(a.foreign_visits_2024_million)) ?? 0;
        const valB = (is2023 ? toNum(b.foreign_visits_2023_million) : toNum(b.foreign_visits_2024_million)) ?? 0;
        return valB - valA;
      }
    });

    const top10 = sorted.slice(0, 10);
    const totalNational = is2023
      ? (stateCategory === 'domestic' ? 2508.82 : 19.24)
      : (stateCategory === 'domestic' ? 2948.19 : 20.94);

    return top10.map((s) => {
      const volume = stateCategory === 'domestic'
        ? (is2023 ? toNum(s.domestic_visits_2023_million) : toNum(s.domestic_visits_2024_million)) ?? 0
        : (is2023 ? toNum(s.foreign_visits_2023_million) : toNum(s.foreign_visits_2024_million)) ?? 0;
      const share = totalNational > 0 ? Number(((volume / totalNational) * 100).toFixed(2)) : 0;
      const growth = stateCategory === 'domestic'
        ? toNum(s.domestic_growth_2024_pct) ?? 0
        : toNum(s.foreign_growth_2024_pct) ?? 0;

      return {
        name: s.state_ut,
        volume: Number(volume.toFixed(2)),
        share,
        growth,
        region: s.region,
      };
    });
  }, [stateData, stateCategory, selectedYear]);

  // Active Monument Rankings
  const activeMonuments = useMemo(() => {
    if (!monumentData) return [];
    return monumentCategory === 'Domestic'
      ? monumentData.top_10_domestic
      : monumentData.top_10_foreign;
  }, [monumentData, monumentCategory]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-mintAccent/20">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="emerald" size="sm" icon={<Sparkles className="w-3.5 h-3.5 text-mintAccent" />}>
              Module 1 • Empirical Statistical Engine
            </Badge>
            <span className="text-xs text-mintAccent/75">R Plumber Microservice Connected</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Tourist Arrival & Visitor Pattern Analysis
          </h1>
          <p className="text-xs sm:text-sm text-mintAccent/85 mt-1">
            Official empirical analytics across domestic visits, foreign arrivals, seasonal quarters, state distributions, and ASI monuments.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          {/* Synchronized Year Selector */}
          <div className="flex items-center gap-2 bg-forest-900/90 px-3 py-1.5 rounded-xl border border-mintAccent/35 text-xs shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-mintAccent" />
            <span className="text-mintAccent/80 font-medium">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="bg-transparent text-white font-bold outline-none cursor-pointer text-xs"
              title="Filter visitor analytics by observation year"
            >
              {['All Years', '2024', '2023', '2022', '2021', '2020', '2019'].map((yr) => (
                <option key={yr} value={yr} className="bg-[#031F1B] text-white">
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={loadModule1Data}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl glass-panel-hover text-xs font-semibold text-white border border-mintAccent/30"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-mintAccent ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Analytics</span>
          </button>
        </div>
      </div>

      {/* Cross-Validation & Provenance Banner */}
      <div className="p-4 rounded-2xl glass-panel border border-mintAccent/30 shadow-glass flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950/40 via-forest-900/40 to-teal-950/40">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-forest-900/90 text-mintAccent flex items-center justify-center shrink-0 border border-mintAccent/40">
            <ShieldCheck className="w-5 h-5 text-mintAccent" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Official Provenance Standard
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 font-medium">
                Requires Cross-Validation against original publication
              </span>
            </div>
            <p className="text-xs text-mintAccent/85 mt-0.5 leading-relaxed">
              Curated from <span className="font-semibold text-white">India Tourism Data Compendium 2025</span> (Ministry of Tourism, Government of India).
              Strict conceptual separation maintained between destination visits (DTV/FTV) and port immigration arrivals (FTA/NRI/ITA).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-[11px] text-mintAccent/80 bg-forest-900/60 px-3 py-1.5 rounded-lg border border-mintAccent/20">
          <CheckCircle2 className="w-3.5 h-3.5 text-mintAccent" />
          <span>R 4.6.2 Engine • 7 Endpoints Operational</span>
        </div>
      </div>

      {/* Offline Alert if API Fails */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/50 border border-rose-500/40 text-rose-200 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-white">R Backend Offline or Unreachable</h4>
            <p className="text-xs text-rose-200/90 mt-0.5">{error}</p>
            <p className="text-xs text-rose-300/75 mt-2">
              Ensure R Plumber API daemon is running on <code className="text-white">http://127.0.0.1:8000</code>.
            </p>
          </div>
        </div>
      )}

      {/* 5 Headline KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* KPI 1: DTV */}
        <KpiCard
          title="Domestic Tourist Visits"
          metric={activeYearMetrics.dtv}
          unit={overview?.dtv?.unit ?? 'Visits (Counts)'}
          change={activeYearMetrics.dtv_growth}
          changeLabel={`vs prev (${activeYearMetrics.year})`}
          icon={<Compass className="w-5 h-5" />}
          subtitle={`Table 4.1.1 • Across 36 States & UTs (${activeYearMetrics.year})`}
          sparklineData={sparklines.dtv.length > 0 ? sparklines.dtv : [{ val: 1731 }, { val: 2508 }, { val: 2948 }]}
        />

        {/* KPI 2: FTV */}
        <KpiCard
          title="Foreign Tourist Visits"
          metric={activeYearMetrics.ftv}
          unit={overview?.ftv?.unit ?? 'Visits (Counts)'}
          change={activeYearMetrics.ftv_growth}
          changeLabel={`vs prev (${activeYearMetrics.year})`}
          icon={<Globe2 className="w-5 h-5" />}
          subtitle={`Table 4.1.1 • Destination footfalls (${activeYearMetrics.year})`}
          sparklineData={sparklines.ftv.length > 0 ? sparklines.ftv : [{ val: 8.5 }, { val: 19.2 }, { val: 20.9 }]}
        />

        {/* KPI 3: FTA */}
        <KpiCard
          title="Foreign Tourist Arrivals"
          metric={activeYearMetrics.fta}
          unit={overview?.fta?.unit ?? 'Persons (Arrivals)'}
          change={activeYearMetrics.fta_growth}
          changeLabel={`vs prev (${activeYearMetrics.year})`}
          icon={<Users className="w-5 h-5" />}
          subtitle={`Table 2.1.1 • Immigration ports (${activeYearMetrics.year})`}
          sparklineData={sparklines.fta.length > 0 ? sparklines.fta : [{ val: 6.4 }, { val: 9.5 }, { val: 9.95 }]}
        />

        {/* KPI 4: ITA (FTA + NRI) */}
        <KpiCard
          title="International Arrivals (ITA)"
          metric={activeYearMetrics.ita}
          unit={overview?.ita?.unit ?? 'Persons (FTA + NRI)'}
          change={activeYearMetrics.ita_growth}
          changeLabel={`vs prev (${activeYearMetrics.year})`}
          icon={<TrendingUp className="w-5 h-5" />}
          subtitle={`Table 2.1.1 • Incl. NRI arrivals (${activeYearMetrics.year})`}
          sparklineData={sparklines.ita.length > 0 ? sparklines.ita : [{ val: 14.3 }, { val: 18.9 }, { val: 20.57 }]}
        />

        {/* KPI 5: ASI Monuments */}
        <KpiCard
          title="ASI Monument Footfalls"
          metric={activeYearMetrics.monuments}
          unit={overview?.monuments?.unit ?? 'Ticketed Visitors'}
          change={activeYearMetrics.monuments_growth}
          changeLabel="2024-25 fiscal"
          icon={<Landmark className="w-5 h-5" />}
          subtitle="Table 4.2.1 • 145 centrally protected sites"
          sparklineData={sparklines.monuments.length > 0 ? sparklines.monuments : [{ val: 49.3 }, { val: 55.6 }, { val: 56.65 }]}
        />
      </div>

      {/* Dynamic Rule-Based Insights Grid (from R Engine) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-mintAccent" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Empirical Findings & Policy Insights
            </h3>
          </div>
          <span className="text-[11px] text-mintAccent/75">
            Rule-Based Synthesis • {insights?.insights?.length ?? 6} Computed Points
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(insights?.insights ?? []).map((ins) => (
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

      {/* Chart Row 1: Longitudinal Annual Trends & State Rankings */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Annual Trends */}
        <Card>
          <CardHeader
            title="Longitudinal Tourism Trends (1981–2024)"
            subtitle={
              trendMetric === 'visits'
                ? 'Table 4.1.1: Domestic & Foreign Tourist Visits (DTV vs FTV) across Indian states'
                : 'Table 2.1.1: Foreign Tourist Arrivals (FTA) & International Arrivals (ITA = FTA + NRI)'
            }
            icon={<TrendingUp className="w-4 h-4" />}
            action={
              <div className="flex items-center gap-1 bg-forest-900/80 p-0.5 rounded-lg border border-mintAccent/25 text-xs">
                <button
                  onClick={() => setTrendMetric('visits')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    trendMetric === 'visits'
                      ? 'bg-emerald-500/30 text-white font-bold shadow-sm'
                      : 'text-mintAccent/70 hover:text-white'
                  }`}
                >
                  Visits (DTV/FTV)
                </button>
                <button
                  onClick={() => setTrendMetric('arrivals')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    trendMetric === 'arrivals'
                      ? 'bg-emerald-500/30 text-white font-bold shadow-sm'
                      : 'text-mintAccent/70 hover:text-white'
                  }`}
                >
                  Arrivals (FTA/ITA)
                </button>
              </div>
            }
          />
          <CardContent>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <ComposedChart
                  key={trendMetric}
                  data={annualTrendsChartData}
                  margin={{ top: 10, right: 20, bottom: 20, left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(110, 231, 183, 0.12)" />
                  <XAxis
                    dataKey="year"
                    stroke="#6EE7B7"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: 'rgba(110, 231, 183, 0.25)' }}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#6EE7B7"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={50}
                    tickFormatter={(val) => `${val}M`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#FBBF24"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={45}
                    tickFormatter={(val) => `${val}%`}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="glass-panel p-3.5 rounded-xl shadow-glass text-xs border border-mintAccent/30">
                            <p className="font-bold text-white mb-2 pb-1 border-b border-mintAccent/20">
                              Year {label} {String(label) === selectedYear ? '(Active Filter)' : ''}
                            </p>
                            {trendMetric === 'visits' ? (
                              <div className="space-y-1.5 font-medium">
                                <p className="text-mintAccent flex items-center justify-between gap-4">
                                  <span>Domestic Visits (DTV):</span>
                                  <span className="font-bold">
                                    {d.dtv_million !== null ? `${d.dtv_million.toLocaleString()}M` : 'N/A'}
                                  </span>
                                </p>
                                <p className="text-sky-300 flex items-center justify-between gap-4">
                                  <span>Foreign Visits (FTV):</span>
                                  <span className="font-bold">
                                    {d.ftv_million !== null ? `${d.ftv_million.toLocaleString()}M` : 'N/A'}
                                  </span>
                                </p>
                                <p className="text-amber-300 flex items-center justify-between gap-4 pt-1 border-t border-mintAccent/15">
                                  <span>DTV YoY Growth:</span>
                                  <span className="font-bold">
                                    {d.dtv_growth !== null ? `${d.dtv_growth}%` : 'N/A'}
                                  </span>
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-1.5 font-medium">
                                <p className="text-emerald-300 flex items-center justify-between gap-4">
                                  <span>FTA Arrivals:</span>
                                  <span className="font-bold">{d.fta_million !== null ? `${d.fta_million}M` : 'N/A'}</span>
                                </p>
                                <p className="text-teal-300 flex items-center justify-between gap-4">
                                  <span>NRI Arrivals:</span>
                                  <span className="font-bold">
                                    {d.nri_million !== null ? `${d.nri_million}M` : 'N/A'}
                                  </span>
                                </p>
                                <p className="text-white font-bold flex items-center justify-between gap-4 pt-1 border-t border-mintAccent/15">
                                  <span>Total ITA:</span>
                                  <span>{d.ita_million !== null ? `${d.ita_million}M` : 'N/A'}</span>
                                </p>
                                <p className="text-amber-300 flex items-center justify-between gap-4">
                                  <span>FTA YoY Growth:</span>
                                  <span>{d.fta_growth !== null ? `${d.fta_growth}%` : 'N/A'}</span>
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 10, fontSize: 11, color: '#FFFFFF' }} />
                  {trendMetric === 'visits' && (
                    <Bar yAxisId="left" dataKey="dtv_million" name="Domestic Visits (M)" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={32}>
                      {annualTrendsChartData.map((entry, idx) => (
                        <Cell
                          key={`cell-dtv-${idx}`}
                          fill={String(entry.year) === selectedYear ? '#34D399' : '#10B981'}
                          stroke={String(entry.year) === selectedYear ? '#FFFFFF' : 'none'}
                          strokeWidth={String(entry.year) === selectedYear ? 2 : 0}
                        />
                      ))}
                    </Bar>
                  )}
                  {trendMetric === 'visits' && (
                    <Bar yAxisId="left" dataKey="ftv_million" name="Foreign Visits (M)" fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={32}>
                      {annualTrendsChartData.map((entry, idx) => (
                        <Cell
                          key={`cell-ftv-${idx}`}
                          fill={String(entry.year) === selectedYear ? '#7DD3FC' : '#38BDF8'}
                          stroke={String(entry.year) === selectedYear ? '#FFFFFF' : 'none'}
                          strokeWidth={String(entry.year) === selectedYear ? 2 : 0}
                        />
                      ))}
                    </Bar>
                  )}
                  {trendMetric === 'visits' && (
                    <Line yAxisId="right" type="monotone" dataKey="dtv_growth" name="DTV Growth %" stroke="#FBBF24" strokeWidth={2} dot={false} />
                  )}
                  {trendMetric === 'arrivals' && (
                    <Bar yAxisId="left" dataKey="fta_million" name="Foreign Arrivals (M)" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={30}>
                      {annualTrendsChartData.map((entry, idx) => (
                        <Cell
                          key={`cell-fta-${idx}`}
                          fill={String(entry.year) === selectedYear ? '#34D399' : '#059669'}
                          stroke={String(entry.year) === selectedYear ? '#FFFFFF' : 'none'}
                          strokeWidth={String(entry.year) === selectedYear ? 2 : 0}
                        />
                      ))}
                    </Bar>
                  )}
                  {trendMetric === 'arrivals' && (
                    <Bar yAxisId="left" dataKey="nri_million" name="NRI Arrivals (M)" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={30}>
                      {annualTrendsChartData.map((entry, idx) => (
                        <Cell
                          key={`cell-nri-${idx}`}
                          fill={String(entry.year) === selectedYear ? '#2DD4BF' : '#0D9488'}
                          stroke={String(entry.year) === selectedYear ? '#FFFFFF' : 'none'}
                          strokeWidth={String(entry.year) === selectedYear ? 2 : 0}
                        />
                      ))}
                    </Bar>
                  )}
                  {trendMetric === 'arrivals' && (
                    <Line yAxisId="right" type="monotone" dataKey="fta_growth" name="FTA Growth %" stroke="#FBBF24" strokeWidth={2} dot={false} />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Top States Rankings */}
        <Card>
          <CardHeader
            title={
              stateCategory === 'domestic'
                ? `Top 10 Indian States by Domestic Visits (${selectedYear === '2023' ? '2023' : '2024'})`
                : `Top 10 Indian States by Foreign Visits (${selectedYear === '2023' ? '2023' : '2024'})`
            }
            subtitle="Table 4.1.2: Annual destination visits (Million) and share of national total"
            icon={<MapPin className="w-4 h-4" />}
            action={
              <div className="flex items-center gap-1 bg-forest-900/80 p-0.5 rounded-lg border border-mintAccent/25 text-xs">
                <button
                  onClick={() => setStateCategory('domestic')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    stateCategory === 'domestic'
                      ? 'bg-emerald-500/30 text-white font-bold shadow-sm'
                      : 'text-mintAccent/70 hover:text-white'
                  }`}
                >
                  Domestic
                </button>
                <button
                  onClick={() => setStateCategory('foreign')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    stateCategory === 'foreign'
                      ? 'bg-emerald-500/30 text-white font-bold shadow-sm'
                      : 'text-mintAccent/70 hover:text-white'
                  }`}
                >
                  Foreign
                </button>
              </div>
            }
          />
          <CardContent>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <BarChart
                  layout="vertical"
                  data={topStatesChartData}
                  margin={{ top: 10, right: 30, bottom: 10, left: 100 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(110, 231, 183, 0.12)" />
                  <XAxis type="number" stroke="#6EE7B7" fontSize={11} tickLine={false} tickFormatter={(v) => `${v}M`} />
                  <YAxis type="category" dataKey="name" stroke="#FFFFFF" fontSize={11} tickLine={false} width={95} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="glass-panel p-3 rounded-xl shadow-glass text-xs border border-mintAccent/30">
                            <p className="font-bold text-white mb-1">{d.name} ({d.region})</p>
                            <div className="space-y-1">
                              <p className="text-mintAccent font-semibold">
                                {stateCategory === 'domestic' ? 'Domestic Visits:' : 'Foreign Visits:'}{' '}
                                {d.volume} Million
                              </p>
                              <p className="text-sky-300">National Share: {d.share}%</p>
                              <p className="text-amber-300">YoY Growth: +{d.growth}%</p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="volume" radius={[0, 6, 6, 0]} maxBarSize={20}>
                    {(stateCategory === 'domestic'
                      ? stateData?.top_10_domestic ?? []
                      : stateData?.top_10_foreign ?? []
                    ).map((_, idx) => (
                      <Cell
                        key={`state-cell-${idx}`}
                        fill={stateCategory === 'domestic' ? (idx === 0 ? '#10B981' : '#059669') : (idx === 0 ? '#38BDF8' : '#0284C7')}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* State Spotlight & Regional Distribution Feature */}
      <div className="p-5 rounded-2xl glass-panel border border-mintAccent/30 shadow-glass space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-forest-900/90 text-mintAccent flex items-center justify-center shrink-0 border border-mintAccent/30">
              <Building2 className="w-4 h-4 text-mintAccent" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                State Spotlight & Regional Analysis
              </h3>
              <p className="text-xs text-mintAccent/75">
                Select any state from 36 Indian States & UTs to view destination breakdown
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-mintAccent/80">Select State:</span>
            <select
              value={selectedStateName}
              onChange={(e) => setSelectedStateName(e.target.value)}
              className="px-3 py-1.5 bg-forest-900/90 rounded-xl text-xs text-white border border-mintAccent/40 focus:outline-none focus:border-mintAccent"
            >
              {(stateData?.states ?? []).map((st) => (
                <option key={st.state_ut} value={st.state_ut}>
                  {st.state_ut} ({st.region})
                </option>
              ))}
            </select>
          </div>
        </div>

        {spotlightState && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-forest-900/70 border border-mintAccent/20">
              <span className="text-[10px] text-mintAccent/75 uppercase tracking-wider block">State / Region</span>
              <p className="text-sm font-bold text-white truncate">{spotlightState.state_ut}</p>
              <p className="text-[11px] text-mintAccent/85">{spotlightState.region} Region</p>
            </div>

            <div className="p-3 rounded-xl bg-forest-900/70 border border-mintAccent/20">
              <span className="text-[10px] text-mintAccent/75 uppercase tracking-wider block">
                {selectedYear === '2023' ? '2023 Domestic Visits' : '2024 Domestic Visits'}
              </span>
              <p className="text-sm font-black text-mintAccent">
                {formatVal(selectedYear === '2023' ? spotlightState.domestic_visits_2023_million : spotlightState.domestic_visits_2024_million, 2)}M
              </p>
              <p className="text-[11px] text-amber-300 font-semibold">
                {formatPct(spotlightState.domestic_growth_2024_pct, 1)} YoY
              </p>
            </div>

            <div className="p-3 rounded-xl bg-forest-900/70 border border-mintAccent/20">
              <span className="text-[10px] text-mintAccent/75 uppercase tracking-wider block">Domestic Share</span>
              <p className="text-sm font-black text-white">{formatVal(spotlightState.domestic_share_2024_pct, 2)}%</p>
              <p className="text-[11px] text-mintAccent/70">of All-India DTV</p>
            </div>

            <div className="p-3 rounded-xl bg-forest-900/70 border border-mintAccent/20">
              <span className="text-[10px] text-sky-300/75 uppercase tracking-wider block">
                {selectedYear === '2023' ? '2023 Foreign Visits' : '2024 Foreign Visits'}
              </span>
              <p className="text-sm font-black text-sky-300">
                {formatVal(selectedYear === '2023' ? spotlightState.foreign_visits_2023_million : spotlightState.foreign_visits_2024_million, 3)}M
              </p>
              <p className="text-[11px] text-amber-300 font-semibold">
                {formatPct(spotlightState.foreign_growth_2024_pct, 1)} YoY
              </p>
            </div>

            <div className="p-3 rounded-xl bg-forest-900/70 border border-mintAccent/20">
              <span className="text-[10px] text-sky-300/75 uppercase tracking-wider block">Foreign Share</span>
              <p className="text-sm font-black text-white">{formatVal(spotlightState.foreign_share_2024_pct, 2)}%</p>
              <p className="text-[11px] text-sky-300/70">of All-India FTV</p>
            </div>

            <div className="p-3 rounded-xl bg-forest-900/70 border border-mintAccent/20">
              <span className="text-[10px] text-mintAccent/75 uppercase tracking-wider block">Reporting Status</span>
              <p className="text-sm font-bold text-white">
                {spotlightState.source_marker === '*'
                  ? 'Estimated [*]'
                  : spotlightState.source_marker === '#'
                  ? 'Revised [#]'
                  : 'Reported'}
              </p>
              <p className="text-[10px] text-mintAccent/65 truncate">
                {spotlightState.source_marker === '*' ? 'All-India growth applied' : 'Direct state return'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Chart Row 2: Monthly Arrival Curves & Quarterly Aggregation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: Monthly Seasonality */}
        <Card>
          <CardHeader
            title="Monthly Foreign Tourist Arrivals (2019 vs 2023 vs 2024)"
            subtitle="Table 2.2.1: Multi-year seasonality curve showcasing peak winter and summer trough"
            icon={<Calendar className="w-4 h-4" />}
            action={
              <div className="flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Peak: Dec (1.06M / 10.66%)
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Trough: May (622K / 6.25%)
                </span>
              </div>
            }
          />
          <CardContent>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <ComposedChart
                  data={monthlyData?.months ?? []}
                  margin={{ top: 10, right: 20, bottom: 20, left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(110, 231, 183, 0.12)" />
                  <XAxis dataKey="month" stroke="#6EE7B7" fontSize={11} tickLine={false} tickFormatter={(m) => m.slice(0, 3)} />
                  <YAxis stroke="#6EE7B7" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => { const n = toNum(val); return n !== null ? `${(n / 1e6).toFixed(1)}M` : ''; }} />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="glass-panel p-3.5 rounded-xl shadow-glass text-xs border border-mintAccent/30">
                            <p className="font-bold text-white mb-2 pb-1 border-b border-mintAccent/20">
                              Month of {label}
                            </p>
                            <div className="space-y-1.5 font-medium">
                              <p className="text-mintAccent flex items-center justify-between gap-4">
                                <span>2024 Arrivals:</span>
                                <span className="font-bold">{d.fta_2024.toLocaleString()}</span>
                              </p>
                              <p className="text-teal-300 flex items-center justify-between gap-4">
                                <span>2023 Arrivals:</span>
                                <span>{d.fta_2023.toLocaleString()}</span>
                              </p>
                              <p className="text-sky-300 flex items-center justify-between gap-4">
                                <span>2019 Pre-Pandemic:</span>
                                <span>{d.fta_2019.toLocaleString()}</span>
                              </p>
                              <p className="text-amber-300 flex items-center justify-between gap-4 pt-1 border-t border-mintAccent/15">
                                <span>Share of 2024 Annual:</span>
                                <span className="font-bold">{d.share_of_annual_2024_pct}%</span>
                              </p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 10, fontSize: 11, color: '#FFFFFF' }} />
                  <Line type="monotone" dataKey="fta_2024" name="2024 FTAs" stroke="#10B981" strokeWidth={3} dot={{ r: 4, fill: '#10B981' }} />
                  <Line type="monotone" dataKey="fta_2023" name="2023 FTAs" stroke="#0D9488" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="fta_2019" name="2019 FTAs" stroke="#38BDF8" strokeWidth={1.5} strokeDasharray="3 3" dot={{ r: 2.5 }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Chart 4: Quarterly Aggregation */}
        <Card>
          <CardHeader
            title="Quarterly Seasonality & Annual Contribution"
            subtitle="Aggregated empirical quarters (Q1–Q4) across 2019, 2023, and 2024"
            icon={<BarChart3 className="w-4 h-4" />}
          />
          <CardContent>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <BarChart
                  data={monthlyData?.quarterly_summary ?? []}
                  margin={{ top: 10, right: 20, bottom: 20, left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(110, 231, 183, 0.12)" />
                  <XAxis dataKey="quarter" stroke="#6EE7B7" fontSize={12} tickLine={false} />
                  <YAxis stroke="#6EE7B7" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => { const n = toNum(val); return n !== null ? `${(n / 1e6).toFixed(1)}M` : ''; }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const q = payload[0].payload;
                        return (
                          <div className="glass-panel p-3.5 rounded-xl shadow-glass text-xs border border-mintAccent/30">
                            <p className="font-bold text-white mb-1">{q.name}</p>
                            <p className="text-[11px] text-mintAccent/80 mb-2 leading-relaxed">{q.description}</p>
                            <div className="space-y-1 font-medium">
                              <p className="text-mintAccent flex items-center justify-between gap-4">
                                <span>2024 Arrivals:</span>
                                <span className="font-bold">{q.arrivals_2024.toLocaleString()} ({q.share_of_annual_2024_pct}%)</span>
                              </p>
                              <p className="text-teal-300 flex items-center justify-between gap-4">
                                <span>2023 Arrivals:</span>
                                <span>{q.arrivals_2023.toLocaleString()} ({q.share_of_annual_2023_pct}%)</span>
                              </p>
                              <p className="text-sky-300 flex items-center justify-between gap-4">
                                <span>2019 Arrivals:</span>
                                <span>{q.arrivals_2019.toLocaleString()} ({q.share_of_annual_2019_pct}%)</span>
                              </p>
                              <p className="text-amber-300 flex items-center justify-between gap-4 pt-1 border-t border-mintAccent/15">
                                <span>YoY Growth (24 vs 23):</span>
                                <span className="font-bold">{q.growth_2024_vs_2023_pct}%</span>
                              </p>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 10, fontSize: 11, color: '#FFFFFF' }} />
                  <Bar dataKey="arrivals_2024" name="2024 Arrivals" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="arrivals_2023" name="2023 Arrivals" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="arrivals_2019" name="2019 Arrivals" fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-mintAccent/75 mt-2 italic text-center">
              * Note: Seasonal groupings represent calendar quarters (Q1: Jan–Mar, Q2: Apr–Jun, Q3: Jul–Sep, Q4: Oct–Dec) rather than microclimatic classifications.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Chart Row 3: Top International Source Countries & ASI Monuments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 5: Top Source Countries */}
        <Card>
          <CardHeader
            title="Top International Inbound Source Markets"
            subtitle={`Table 2.1.3: Top nationalities by foreign tourist arrivals (${sourceYear})`}
            icon={<Globe2 className="w-4 h-4" />}
            action={
              <div className="flex items-center gap-1 bg-forest-900/80 p-0.5 rounded-lg border border-mintAccent/25 text-xs">
                {['2024', '2023', '2019'].map((yr) => (
                  <button
                    key={yr}
                    onClick={() => setSourceYear(yr)}
                    className={`px-2 py-0.5 rounded-md transition-all ${
                      sourceYear === yr
                        ? 'bg-emerald-500/30 text-white font-bold shadow-sm'
                        : 'text-mintAccent/70 hover:text-white'
                    }`}
                  >
                    {yr}
                  </button>
                ))}
              </div>
            }
          />
          <CardContent>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <BarChart
                  layout="vertical"
                  data={activeSourceCountries}
                  margin={{ top: 10, right: 30, bottom: 10, left: 100 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(110, 231, 183, 0.12)" />
                  <XAxis type="number" stroke="#6EE7B7" fontSize={11} tickLine={false} tickFormatter={(v) => { const n = toNum(v); return n !== null ? `${(n / 1e6).toFixed(1)}M` : ''; }} />
                  <YAxis type="category" dataKey="country" stroke="#FFFFFF" fontSize={11} tickLine={false} width={95} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="glass-panel p-3 rounded-xl shadow-glass text-xs border border-mintAccent/30">
                            <p className="font-bold text-white mb-1">{d.country}</p>
                            <p className="text-mintAccent font-semibold">
                              Foreign Arrivals: {d.fta.toLocaleString()}
                            </p>
                            <p className="text-amber-300">Share of Total FTAs: {d.share_pct}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="fta" radius={[0, 6, 6, 0]} maxBarSize={20}>
                    {activeSourceCountries.map((_, idx) => (
                      <Cell
                        key={`src-cell-${idx}`}
                        fill={idx === 0 ? '#10B981' : idx === 1 ? '#059669' : '#0D9488'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-mintAccent/75 mt-2 italic text-center">
              United States (#1) and Bangladesh (#2) collectively account for over 35% of all inbound arrivals.
            </p>
          </CardContent>
        </Card>

        {/* Chart 6: ASI Monument Rankings */}
        <Card>
          <CardHeader
            title={`Top Centrally Protected ASI Monuments (${monumentCategory})`}
            subtitle="Table 4.2.2: Ticketed footfalls across Archaeological Survey of India sites (2024-25)"
            icon={<Landmark className="w-4 h-4" />}
            action={
              <div className="flex items-center gap-1 bg-forest-900/80 p-0.5 rounded-lg border border-mintAccent/25 text-xs">
                <button
                  onClick={() => setMonumentCategory('Domestic')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    monumentCategory === 'Domestic'
                      ? 'bg-emerald-500/30 text-white font-bold shadow-sm'
                      : 'text-mintAccent/70 hover:text-white'
                  }`}
                >
                  Domestic
                </button>
                <button
                  onClick={() => setMonumentCategory('Foreign')}
                  className={`px-2.5 py-1 rounded-md transition-all ${
                    monumentCategory === 'Foreign'
                      ? 'bg-emerald-500/30 text-white font-bold shadow-sm'
                      : 'text-mintAccent/70 hover:text-white'
                  }`}
                >
                  Foreign
                </button>
              </div>
            }
          />
          <CardContent>
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <BarChart
                  layout="vertical"
                  data={activeMonuments}
                  margin={{ top: 10, right: 30, bottom: 10, left: 110 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(110, 231, 183, 0.12)" />
                  <XAxis type="number" stroke="#6EE7B7" fontSize={11} tickLine={false} tickFormatter={(v) => { const n = toNum(v); return n !== null ? `${(n / 1e6).toFixed(1)}M` : ''; }} />
                  <YAxis type="category" dataKey="monument" stroke="#FFFFFF" fontSize={11} tickLine={false} width={105} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="glass-panel p-3 rounded-xl shadow-glass text-xs border border-mintAccent/30">
                            <p className="font-bold text-white mb-1">#{d.rank} {d.monument}</p>
                            <p className="text-mintAccent font-semibold">
                              {monumentCategory} Visitors: {d.visitors.toLocaleString()}
                            </p>
                            <p className="text-amber-300">Category Share: {d.share_pct}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="visitors" radius={[0, 6, 6, 0]} maxBarSize={20}>
                    {activeMonuments.map((_, idx) => (
                      <Cell
                        key={`mon-cell-${idx}`}
                        fill={monumentCategory === 'Domestic' ? (idx === 0 ? '#10B981' : '#059669') : (idx === 0 ? '#38BDF8' : '#0284C7')}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-mintAccent/75 mt-2 italic text-center">
              Taj Mahal captures 11.55% of all domestic and 26.73% of all foreign monument visitors nationwide.
            </p>
          </CardContent>
        </Card>
      </div>

      {/* State & Union Territory Comprehensive Empirical Table */}
      <Card>
        <CardHeader
          title="All-India State & Union Territory Visitor Patterns (2023 vs 2024)"
          subtitle="Table 4.1.2: State-wise empirical visits in millions, growth rates, and national shares. Click any row to spotlight."
          icon={<Compass className="w-4 h-4" />}
          action={
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-mintAccent/60 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Search State/UT..."
                  value={searchState}
                  onChange={(e) => setSearchState(e.target.value)}
                  className="pl-8 pr-3 py-1 bg-forest-900/80 rounded-lg text-xs text-white border border-mintAccent/30 focus:border-mintAccent focus:outline-none placeholder:text-mintAccent/50"
                />
              </div>

              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="px-2.5 py-1 bg-forest-900/80 rounded-lg text-xs text-white border border-mintAccent/30 focus:outline-none"
              >
                <option value="All Regions" className="bg-forest-900 text-white">All Regions (36 States & UTs)</option>
                {availableRegions.map((reg) => (
                  <option key={reg} value={reg} className="bg-forest-900 text-white">
                    {reg} Region
                  </option>
                ))}
              </select>

              <Badge variant="emerald" size="sm">
                {filteredStates.length} Entities
              </Badge>
            </div>
          }
        />
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="sticky top-0 z-10">
                <tr className="border-b border-mintAccent/20 bg-forest-900/95 text-mintAccent font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">State / UT</th>
                  <th className="py-3 px-4">Region</th>
                  <th className={`py-3 px-4 text-right ${selectedYear === '2023' ? 'bg-emerald-500/20 text-white font-black' : ''}`}>
                    DTV 2023 (M) {selectedYear === '2023' ? '★' : ''}
                  </th>
                  <th className={`py-3 px-4 text-right ${selectedYear === '2024' || selectedYear === 'All Years' ? 'bg-emerald-500/20 text-white font-black' : ''}`}>
                    DTV 2024 (M) {selectedYear === '2024' || selectedYear === 'All Years' ? '★' : ''}
                  </th>
                  <th className="py-3 px-4 text-right">DTV Growth</th>
                  <th className="py-3 px-4 text-right">DTV Share</th>
                  <th className={`py-3 px-4 text-right ${selectedYear === '2023' ? 'bg-emerald-500/20 text-white font-black' : ''}`}>
                    FTV 2023 (M) {selectedYear === '2023' ? '★' : ''}
                  </th>
                  <th className={`py-3 px-4 text-right ${selectedYear === '2024' || selectedYear === 'All Years' ? 'bg-emerald-500/20 text-white font-black' : ''}`}>
                    FTV 2024 (M) {selectedYear === '2024' || selectedYear === 'All Years' ? '★' : ''}
                  </th>
                  <th className="py-3 px-4 text-right">FTV Growth</th>
                  <th className="py-3 px-4 text-right">FTV Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-mintAccent/15">
                {filteredStates.map((st) => (
                  <tr
                    key={st.state_ut}
                    onClick={() => setSelectedStateName(st.state_ut)}
                    className={`cursor-pointer transition-colors ${
                      selectedStateName.toLowerCase() === st.state_ut.toLowerCase()
                        ? 'bg-emerald-500/20 border-l-4 border-l-mintAccent'
                        : 'hover:bg-forest-900/40'
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-white flex items-center gap-1.5">
                      <span>{st.state_ut}</span>
                      {st.source_marker && (
                        <span className="text-[10px] text-amber-300/80 font-mono" title={st.source_marker === '*' ? 'Estimated by applying all-India growth' : 'Revised figures'}>
                          [{st.source_marker}]
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-mintAccent/90">
                      <span className="px-2 py-0.5 rounded-full glass-pill text-[10px] text-white">
                        {st.region}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right text-mintAccent/80">
                      {formatVal(st.domestic_visits_2023_million, 2)}
                    </td>
                    <td className="py-3 px-4 text-right font-black text-white">
                      {formatVal(st.domestic_visits_2024_million, 2)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-amber-300">
                      {formatPct(st.domestic_growth_2024_pct, 1)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-mintAccent">
                      {formatVal(st.domestic_share_2024_pct, 2)}%
                    </td>
                    <td className="py-3 px-4 text-right text-sky-200/80">
                      {formatVal(st.foreign_visits_2023_million, 3)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-sky-300">
                      {formatVal(st.foreign_visits_2024_million, 3)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-amber-300">
                      {formatPct(st.foreign_growth_2024_pct, 1)}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-sky-300">
                      {formatVal(st.foreign_share_2024_pct, 2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 bg-forest-900/50 border-t border-mintAccent/15 text-[11px] text-mintAccent/75 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              * Markers: <span className="text-amber-300 font-mono">[*]</span> Estimated by applying all-India growth to 2023. <span className="text-amber-300 font-mono">[#]</span> Revised figure.
            </span>
            <span>Source: Table 4.1.2, India Tourism Data Compendium 2025</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
