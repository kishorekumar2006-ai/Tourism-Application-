import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  FileBarChart2,
  Users,
  Wallet,
  Briefcase,
  TrendingUp,
  CloudSun,
  Wind,
  Leaf,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Image as ImageIcon,
  Globe2,
  Database,
  CheckCircle2,
  Sparkles,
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
import { Card, CardHeader, CardContent } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { useToast } from '../hooks/useToast';
import {
  AdvancedFilterBar,
  AdvancedFiltersState,
  DEFAULT_ADVANCED_FILTERS,
} from '../components/advanced/AdvancedFilterBar';
import { DestinationComparisonPanel } from '../components/advanced/DestinationComparisonPanel';
import { ExportReportToolbar, ExportDatasetKey } from '../components/advanced/ExportReportToolbar';
import {
  fetchVisitorOverview,
  fetchAnnualVisitorTrends,
  fetchStateVisitorAnalysis,
  fetchMonthlyVisitorAnalysis,
  fetchImpactOverview,
  fetchAnnualRevenueAnalysis,
  fetchMonthlyRevenueAnalysis,
  fetchGdpGvaAnalysis,
  fetchEmploymentAnalysis,
  fetchEnvironmentalStatus,
  fetchForecastOverview,
  fetchExternalApiStatus,
  fetchWorldBankIndicators,
  fetchGovData,
  fetchDestinationWeather,
  fetchModule5Catalog,
  fetchDestinationComparison,
  fetchExportCsvBlob,
  fetchExportExcelBlob,
  VisitorOverviewResponse,
  AnnualVisitorTrendsResponse,
  StateVisitorResponse,
  MonthlySeasonalityResponse,
  ImpactOverviewResponse,
  AnnualRevenueResponse,
  MonthlyRevenueResponse,
  GdpGvaResponse,
  EmploymentResponse,
  EnvironmentalStatusResponse,
  ForecastOverviewResponse,
  ExternalApiStatusData,
  WorldBankData,
  GovDataPayload,
  DestinationWeatherData,
  Module5CatalogResponse,
  Module5ComparisonResponse,
} from '../services/api';
import {
  captureChartContainerAsPng,
  exportChartContainerAsPng,
  exportObjectsToCsv,
  generateTourismRPdfReport,
  triggerBlobDownload,
} from '../utils/exporters';

export const AdvancedDashboard: React.FC = () => {
  const { addToast } = useToast();

  // Filter & Comparison Controls
  const [filters, setFilters] = useState<AdvancedFiltersState>(DEFAULT_ADVANCED_FILTERS);
  const [selectedCompareDests, setSelectedCompareDests] = useState<string[]>([
    'Jaipur',
    'Agra',
    'Delhi',
    'Goa (Panaji)',
  ]);
  const [comparePollutant, setComparePollutant] = useState<string>('pm25');
  const [exportDataset, setExportDataset] = useState<ExportDatasetKey>('state_visits');
  const [exportingState, setExportingState] = useState<string | null>(null);

  // Loading & Resilience States
  const [loadingCore, setLoadingCore] = useState<boolean>(true);
  const [coreReady, setCoreReady] = useState<boolean>(false);
  const [loadingCompare, setLoadingCompare] = useState<boolean>(false);
  const [coreError, setCoreError] = useState<string | null>(null);
  const [externalWarning, setExternalWarning] = useState<string | null>(null);
  const [externalRetrievedUtc, setExternalRetrievedUtc] = useState<string | null>(null);

  // Module 1–5 Data States
  const [visitorOverview, setVisitorOverview] = useState<VisitorOverviewResponse | null>(null);
  const [annualTrends, setAnnualTrends] = useState<AnnualVisitorTrendsResponse | null>(null);
  const [stateData, setStateData] = useState<StateVisitorResponse | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlySeasonalityResponse | null>(null);
  const [impactOverview, setImpactOverview] = useState<ImpactOverviewResponse | null>(null);
  const [annualFee, setAnnualFee] = useState<AnnualRevenueResponse | null>(null);
  const [monthlyFee, setMonthlyFee] = useState<MonthlyRevenueResponse | null>(null);
  const [gdpGva, setGdpGva] = useState<GdpGvaResponse | null>(null);
  const [employment, setEmployment] = useState<EmploymentResponse | null>(null);
  const [envStatus, setEnvStatus] = useState<EnvironmentalStatusResponse | null>(null);
  const [forecastOverview, setForecastOverview] = useState<ForecastOverviewResponse | null>(null);
  const [apiStatus, setApiStatus] = useState<ExternalApiStatusData | null>(null);
  const [worldBank, setWorldBank] = useState<WorldBankData | null>(null);
  const [govData, setGovData] = useState<GovDataPayload | null>(null);
  const [activeWeather, setActiveWeather] = useState<DestinationWeatherData | null>(null);
  const [catalog, setCatalog] = useState<Module5CatalogResponse | null>(null);
  const [comparison, setComparison] = useState<Module5ComparisonResponse | null>(null);

  // Chart Refs for PNG Export & PDF Embedding
  const visitorChartRef = useRef<HTMLDivElement | null>(null);
  const economicChartRef = useRef<HTMLDivElement | null>(null);
  const comparisonChartRef = useRef<HTMLDivElement | null>(null);

  const loadAllModules = useCallback(async () => {
    setLoadingCore(true);
    setCoreError(null);
    setExternalWarning(null);

    // Phase 1: Fast local R CSV & statistical forecast modules (paint KPIs immediately)
    const [
      vOvRes,
      vAnnRes,
      vStateRes,
      vMonthRes,
      iOvRes,
      iFeeRes,
      iMoFeeRes,
      iGdpRes,
      iEmpRes,
      iEnvRes,
      fcOvRes,
      catRes,
    ] = await Promise.allSettled([
      fetchVisitorOverview(25000),
      fetchAnnualVisitorTrends(25000),
      fetchStateVisitorAnalysis('domestic', 25000),
      fetchMonthlyVisitorAnalysis(25000),
      fetchImpactOverview(25000),
      fetchAnnualRevenueAnalysis(25000),
      fetchMonthlyRevenueAnalysis(25000),
      fetchGdpGvaAnalysis(25000),
      fetchEmploymentAnalysis(25000),
      fetchEnvironmentalStatus(25000),
      fetchForecastOverview(3, 30000),
      fetchModule5Catalog(20000),
    ]);

    const val = <T,>(r: PromiseSettledResult<T | null>): T | null =>
      r.status === 'fulfilled' ? r.value : null;

    const vOv = val(vOvRes);
    const vAnn = val(vAnnRes);
    const vSt = val(vStateRes);
    const vMo = val(vMonthRes);
    const iOv = val(iOvRes);
    const iFee = val(iFeeRes);
    const iMoFee = val(iMoFeeRes);
    const iGdp = val(iGdpRes);
    const iEmp = val(iEmpRes);
    const iEnv = val(iEnvRes);
    const fcOv = val(fcOvRes);
    const cat = val(catRes);

    setVisitorOverview(vOv);
    setAnnualTrends(vAnn);
    setStateData(vSt);
    setMonthlyData(vMo);
    setImpactOverview(iOv);
    setAnnualFee(iFee);
    setMonthlyFee(iMoFee);
    setGdpGva(iGdp);
    setEmployment(iEmp);
    setEnvStatus(iEnv);
    setForecastOverview(fcOv);
    setCatalog(cat);

    if (!vOv && !iOv && !fcOv) {
      setCoreError('R Plumber analytics backend could not be reached on http://127.0.0.1:8000.');
    }

    setLoadingCore(false);
    setCoreReady(true);

    // Phase 2: External live telemetry fetched after local modules settle (prevents single-threaded R Plumber queuing timeouts)
    const [extStatRes, wbRes, govRes, wthrRes] = await Promise.allSettled([
      fetchExternalApiStatus(25000),
      fetchWorldBankIndicators(2005, 2024, 30000),
      fetchGovData(undefined, 8, 0, 25000),
      fetchDestinationWeather(26.9196, 75.7878, 'Jaipur', 'Asia/Kolkata', 25000),
    ]);

    // External APIs are gracefully isolated — failure never bricks the dashboard
    const extStat = val(extStatRes);
    const wb = val(wbRes);
    const gov = val(govRes);
    const wthr = val(wthrRes);

    setApiStatus(extStat?.success ? extStat.data : null);
    setWorldBank(wb?.success ? wb.data : null);
    setGovData(gov?.success ? gov.data : null);
    setActiveWeather(wthr?.success ? wthr.data : null);
    setExternalRetrievedUtc(new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC');

    const extIssues: string[] = [];
    if (!extStat?.success) extIssues.push('Provider Status Probe');
    if (!wb?.success) extIssues.push('World Bank WDI');
    if (!gov?.success) extIssues.push('data.gov.in');
    if (!wthr?.success) extIssues.push('Open-Meteo Weather');
    if (extIssues.length > 0) {
      setExternalWarning(
        `Some external feeds were temporarily unavailable (${extIssues.join(', ')}); compendium & forecasting modules remain fully operational.`
      );
    }
  }, []);

  const loadComparison = useCallback(async () => {
    if (selectedCompareDests.length === 0) {
      setComparison(null);
      return;
    }
    setLoadingCompare(true);
    const res = await fetchDestinationComparison(selectedCompareDests, comparePollutant);
    setComparison(res);
    setLoadingCompare(false);
  }, [selectedCompareDests, comparePollutant]);

  // Reload live weather card if user selects a specific destination filter
  useEffect(() => {
    if (filters.destination === 'All Destinations' || !catalog?.destinations) return;
    const match = catalog.destinations.find((d) => d.name === filters.destination);
    if (!match) return;
    let active = true;
    fetchDestinationWeather(match.latitude, match.longitude, match.name).then((res) => {
      if (active && res?.success && res.data) {
        setActiveWeather(res.data);
      }
    });
    return () => {
      active = false;
    };
  }, [filters.destination, catalog]);

  useEffect(() => {
    loadAllModules();
  }, [loadAllModules]);

  useEffect(() => {
    if (!coreReady) return;
    loadComparison();
  }, [coreReady, loadComparison]);

  const handleToggleCompareDestination = (name: string) => {
    setSelectedCompareDests((prev) => {
      if (prev.includes(name)) {
        return prev.length > 1 ? prev.filter((x) => x !== name) : prev;
      }
      if (prev.length >= 5) {
        addToast('Maximum 5 Destinations', 'Deselect a destination before adding another.', 'info');
        return prev;
      }
      return [...prev, name];
    });
  };

  // --- Filter-Reactive Derived Analytics ---
  const filteredStates = useMemo(() => {
    const raw = stateData?.states || [];
    if (filters.state === 'All States') return raw;
    return raw.filter((s) => s.state_ut.toLowerCase() === filters.state.toLowerCase());
  }, [stateData, filters.state]);

  const selectedStateRow = useMemo(() => {
    if (filters.state === 'All States') return null;
    return stateData?.states?.find((s) => s.state_ut.toLowerCase() === filters.state.toLowerCase()) || null;
  }, [stateData, filters.state]);

  const selectedYearNum = filters.year !== 'All Years' ? Number(filters.year) : null;

  const yearMatchedTrend = useMemo(() => {
    if (!selectedYearNum || !annualTrends?.series) return null;
    return annualTrends.series.find((r) => r.year === selectedYearNum) || null;
  }, [annualTrends, selectedYearNum]);

  const yearMatchedFee = useMemo(() => {
    if (!selectedYearNum || !annualFee?.series) return null;
    return annualFee.series.find((r) => r.year === selectedYearNum) || null;
  }, [annualFee, selectedYearNum]);

  const filteredMonthlyRows = useMemo(() => {
    const rows = monthlyData?.months || [];
    if (filters.month === 'All Months') return rows;
    return rows.filter((m) => m.month.toLowerCase() === filters.month.toLowerCase());
  }, [monthlyData, filters.month]);

  const monthlyFeeRow = useMemo(() => {
    if (filters.month === 'All Months' || !monthlyFee?.months) return null;
    return monthlyFee.months.find((m) => m.month.toLowerCase() === filters.month.toLowerCase()) || null;
  }, [monthlyFee, filters.month]);

  // Longitudinal & Category-Safe Chart Series
  const primaryChartData = useMemo(() => {
    if (filters.state !== 'All States') {
      return filteredStates.map((s) => ({
        label: s.state_ut,
        dom2023: s.domestic_visits_2023_million,
        dom2024: s.domestic_visits_2024_million,
        for2023: s.foreign_visits_2023_million,
        for2024: s.foreign_visits_2024_million,
      }));
    }
    const series = (annualTrends?.series || []).filter((d) => d.year >= 2011);
    const feeSeries = annualFee?.series || [];
    return series
      .filter((d) => !selectedYearNum || d.year === selectedYearNum)
      .map((d) => {
        const f = feeSeries.find((r) => r.year === d.year);
        return {
          label: String(d.year),
          dtvMillion: d.dtv !== null ? Number((d.dtv / 1e6).toFixed(1)) : null,
          ftvMillion: d.ftv !== null ? Number((d.ftv / 1e6).toFixed(2)) : null,
          ftaMillion: d.fta_million !== null ? Number(d.fta_million.toFixed(2)) : null,
          nriMillion: d.nri_million !== null ? Number(d.nri_million.toFixed(2)) : null,
          itaMillion: d.ita_million !== null ? Number(d.ita_million.toFixed(2)) : null,
          feeUsdMillion: f ? f.fee_usd_million : null,
        };
      });
  }, [filters.state, filteredStates, annualTrends, annualFee, selectedYearNum]);

  const showSourceSection = (target: string) =>
    filters.source === 'All Sources' || filters.source.toLowerCase().includes(target.toLowerCase());

  const filteredEnvIndicators = useMemo(() => {
    const list = envStatus?.indicators || [];
    if (filters.envIndicator === 'All Available' || !filters.envIndicator.includes('Gap Audit')) {
      return list;
    }
    return list;
  }, [envStatus, filters.envIndicator]);

  // --- Export Handlers ---
  const buildBackendFilterQuery = () => ({
    dataset: exportDataset,
    state: filters.state,
    destination: filters.destination,
    year: filters.year,
    month: filters.month,
    category: filters.category,
    source: filters.source,
    env_indicator: filters.envIndicator,
    compare: selectedCompareDests.join(','),
    pollutant: comparePollutant,
  });

  const handleExportCsv = async () => {
    setExportingState('csv');
    try {
      const blob = await fetchExportCsvBlob(buildBackendFilterQuery());
      const stamp = new Date().toISOString().slice(0, 10);
      if (blob) {
        triggerBlobDownload(blob, `tourismr_${exportDataset}_${stamp}.csv`);
        addToast('CSV Exported', `Filtered ${exportDataset} CSV downloaded with units and provenance.`, 'success');
      } else {
        // Resilient client-side fallback from loaded state if R export route unreachable
        const rows = filteredStates.map((s) => ({
          state_ut: s.state_ut,
          region: s.region,
          domestic_visits_2023_million: s.domestic_visits_2023_million,
          domestic_visits_2024_million: s.domestic_visits_2024_million,
          foreign_visits_2023_million: s.foreign_visits_2023_million,
          foreign_visits_2024_million: s.foreign_visits_2024_million,
        }));
        exportObjectsToCsv(
          `tourismr_filtered_${stamp}.csv`,
          [
            { key: 'state_ut', label: 'State / UT' },
            { key: 'region', label: 'Region' },
            { key: 'domestic_visits_2023_million', label: 'Domestic Visits 2023 (Million)' },
            { key: 'domestic_visits_2024_million', label: 'Domestic Visits 2024 (Million)' },
            { key: 'foreign_visits_2023_million', label: 'Foreign Visits 2023 (Million)' },
            { key: 'foreign_visits_2024_million', label: 'Foreign Visits 2024 (Million)' },
          ],
          rows,
          {
            source: 'India Tourism Data Compendium 2025 (Table 4.1.2)',
            observationDateOrPeriod: 'CY 2023–2024',
            retrievedAtUtc: externalRetrievedUtc || new Date().toISOString(),
          }
        );
        addToast('Client CSV Exported', 'Downloaded filtered dataset CSV locally.', 'success');
      }
    } finally {
      setExportingState(null);
    }
  };

  const handleExportExcel = async () => {
    setExportingState('excel');
    try {
      const blob = await fetchExportExcelBlob(buildBackendFilterQuery());
      if (blob && blob.size > 500) {
        const stamp = new Date().toISOString().slice(0, 10);
        triggerBlobDownload(blob, `tourismr_report_workbook_${stamp}.xlsx`);
        addToast('Excel Workbook Exported', 'Multi-sheet native .xlsx workbook generated by R.', 'success');
      } else {
        addToast('Excel Export Failed', 'Could not generate .xlsx workbook from R backend.', 'error');
      }
    } finally {
      setExportingState(null);
    }
  };

  const handleExportPdf = async () => {
    setExportingState('pdf');
    try {
      const chartImages: Array<{ title: string; subtitle: string; dataUrl: string }> = [];
      const cap1 = await captureChartContainerAsPng(
        visitorChartRef.current,
        filters.state !== 'All States' ? `State Performance: ${filters.state}` : 'Longitudinal Tourism Visits & Arrivals (2011–2024)',
        'Compendium 2025 Tables 2.1.1 & 4.1.1 / 4.1.2'
      );
      if (cap1) chartImages.push({ title: 'Visitor & Revenue Analytics', subtitle: `Active Year Filter: ${filters.year} | State Filter: ${filters.state}`, dataUrl: cap1 });

      const cap2 = await captureChartContainerAsPng(
        economicChartRef.current,
        'Monthly Arrivals Seasonality & Earnings Distribution',
        'Compendium 2025 Tables 2.2.1 & 2.9.2'
      );
      if (cap2) chartImages.push({ title: 'Seasonality Distribution', subtitle: `Month Filter: ${filters.month}`, dataUrl: cap2 });

      const cap3 = await captureChartContainerAsPng(
        comparisonChartRef.current,
        'Multi-Destination Comparison (State DTV vs Live Weather & Air Quality)',
        'Compendium 2025 + Open-Meteo + XKDR CPCB'
      );
      if (cap3) chartImages.push({ title: 'Destination Comparison Chart', subtitle: `Compared: ${selectedCompareDests.join(', ')}`, dataUrl: cap3 });

      const filename = generateTourismRPdfReport({
        filters: {
          state: filters.state,
          destination: filters.destination,
          year: filters.year,
          month: filters.month,
          category: filters.category,
          source: filters.source,
          envIndicator: filters.envIndicator,
        },
        visitorOverview,
        impactOverview,
        envStatus,
        forecastOverview,
        apiStatus,
        worldBank,
        govData,
        comparison,
        chartImages,
      });
      addToast('PDF Report Generated', `${filename} downloaded successfully.`, 'success');
    } catch (err) {
      addToast('PDF Generation Error', (err as Error).message, 'error');
    } finally {
      setExportingState(null);
    }
  };

  return (
    <div className="space-y-7 animate-in fade-in duration-200 pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-mintAccent/85 uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Module 5 • Unified Decision Intelligence & Academic Reporting</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Advanced Analytics, Comparison & Export Hub
          </h1>
          <p className="text-xs sm:text-sm text-mintAccent/80 mt-1 max-w-3xl leading-relaxed">
            Unified command view integrating historical Compendium statistics (Modules 1–2), ARIMA/ETS forecasts (Module 3), and live external telemetry (Module 4) with multi-dimensional filtering and publication-ready exports.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 print:hidden">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              loadAllModules();
              loadComparison();
            }}
            isLoading={loadingCore}
            icon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Refresh All Feeds
          </Button>
        </div>
      </div>

      {/* Provenance & Temporal Distinction Banner */}
      <div className="p-4 rounded-2xl bg-[#031F1B]/90 border border-emerald-500/30 flex items-start gap-3 text-xs shadow-glass">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-mintAccent/85">
          <p className="font-bold text-white">
            Empirical Integrity & Temporal Demarcation Notice
          </p>
          <p className="leading-relaxed">
            Historical tourism statistics reflect official <strong className="text-white">India Tourism Data Compendium 2025</strong> records ending in CY 2024 (and FY 2024–25 for ASI monuments). Statistical projections cover 2025–2027, while live external observations carry explicit UTC retrieval timestamps ({externalRetrievedUtc || 'Checking...'}). Incompatible metrics (DTV/FTV vs. FTA/ITA, INR vs. USD, World Bank CY 2020 receipts vs. MoT CY 2024 FEE) are kept strictly separate.
          </p>
        </div>
      </div>

      {/* Resilient Error / External Degradation Banners */}
      {coreError && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <p className="font-bold text-white">R Backend Core Service Unavailable</p>
              <p>{coreError}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={loadAllModules}>Retry</Button>
        </div>
      )}

      {externalWarning && (
        <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/35 text-xs text-amber-200 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{externalWarning}</span>
        </div>
      )}

      {/* Export Controls Toolbar */}
      <ExportReportToolbar
        selectedDataset={exportDataset}
        onSelectDataset={setExportDataset}
        onExportCsv={handleExportCsv}
        onExportExcel={handleExportExcel}
        onExportPdf={handleExportPdf}
        onPrintPreview={() => window.print()}
        exportingState={exportingState}
      />

      {/* Advanced Filter Bar (All 7 Filter Dimensions) */}
      <AdvancedFilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_ADVANCED_FILTERS)}
        catalog={catalog}
      />

      {/* Unified KPI Synthesis Cards (9 Cards covering all requested domains) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loadingCore ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="p-5">
              <Skeleton className="h-24 w-full" />
            </Card>
          ))
        ) : (
          <>
            {/* 1. DTV */}
            <Card className="p-4 border border-emerald-500/20">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-emerald-400" /> Domestic Visits (DTV)</span>
                <Badge variant="emerald" size="sm">{selectedStateRow ? selectedStateRow.state_ut : `CY ${selectedYearNum || 2024}`}</Badge>
              </div>
              <div className="mt-2 text-2xl font-extrabold text-white">
                {selectedStateRow
                  ? `${selectedStateRow.domestic_visits_2024_million?.toFixed(2)} Million`
                  : yearMatchedTrend?.dtv !== null && yearMatchedTrend?.dtv !== undefined
                  ? `${(yearMatchedTrend.dtv / 1e9).toFixed(2)} Billion`
                  : visitorOverview?.dtv?.formatted_value || 'No verified data'}
              </div>
              <p className="text-[11px] text-mintAccent/70 mt-1">
                {selectedStateRow
                  ? `State/UT YoY: +${selectedStateRow.domestic_growth_2024_pct}% • National Share: ${selectedStateRow.domestic_share_2024_pct}%`
                  : 'Unit: Visits (Counts) • Source: Compendium Table 4.1.1'}
              </p>
            </Card>

            {/* 2. FTV */}
            <Card className="p-4 border border-sky-500/20">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><Globe2 className="w-3.5 h-3.5 text-sky-400" /> Foreign Visits (FTV)</span>
                <Badge variant="navy" size="sm">{selectedStateRow ? selectedStateRow.state_ut : `CY ${selectedYearNum || 2024}`}</Badge>
              </div>
              <div className="mt-2 text-2xl font-extrabold text-white">
                {selectedStateRow
                  ? `${selectedStateRow.foreign_visits_2024_million?.toFixed(3)} Million`
                  : yearMatchedTrend?.ftv !== null && yearMatchedTrend?.ftv !== undefined
                  ? `${(yearMatchedTrend.ftv / 1e6).toFixed(2)} Million`
                  : visitorOverview?.ftv?.formatted_value || 'No verified data'}
              </div>
              <p className="text-[11px] text-mintAccent/70 mt-1">
                {selectedStateRow
                  ? `State/UT YoY: ${selectedStateRow.foreign_growth_2024_pct}% • National Share: ${selectedStateRow.foreign_share_2024_pct}%`
                  : 'Unit: Visits across states • Source: Compendium Table 4.1.1'}
              </p>
            </Card>

            {/* 3. FTA */}
            <Card className="p-4 border border-amber-500/20">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><FileBarChart2 className="w-3.5 h-3.5 text-amber-400" /> Foreign Arrivals (FTA)</span>
                <Badge variant="amber" size="sm">{filters.month !== 'All Months' ? filters.month : `CY ${selectedYearNum || 2024}`}</Badge>
              </div>
              <div className="mt-2 text-2xl font-extrabold text-white">
                {filters.month !== 'All Months' && filteredMonthlyRows[0]
                  ? `${Number(filteredMonthlyRows[0].fta_2024).toLocaleString()} FTAs`
                  : yearMatchedTrend?.fta_million !== null && yearMatchedTrend?.fta_million !== undefined
                  ? `${yearMatchedTrend.fta_million.toFixed(2)} Million`
                  : visitorOverview?.fta?.formatted_value || 'No verified data'}
              </div>
              <p className="text-[11px] text-mintAccent/70 mt-1">
                Immigration checkpost entries (distinct from FTV) • Table {filters.month !== 'All Months' ? '2.2.1' : '2.1.1'}
              </p>
            </Card>

            {/* 4. Tourism Revenue (INR & USD separate) */}
            <Card className="p-4 border border-emerald-500/20">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5 text-emerald-400" /> Foreign Exchange Earnings</span>
                <Badge variant="emerald" size="sm">INR & USD Separate</Badge>
              </div>
              <div className="mt-2 flex items-baseline gap-3">
                <span className="text-xl font-extrabold text-white">
                  {filters.month !== 'All Months' && monthlyFeeRow
                    ? `₹${Number(monthlyFeeRow.fee_2024_inr_crore).toLocaleString()} Cr`
                    : yearMatchedFee
                    ? `₹${Number(yearMatchedFee.fee_inr_crore).toLocaleString()} Cr`
                    : impactOverview?.metrics?.fee_inr?.formatted_value || '—'}
                </span>
                <span className="text-sm font-bold text-teal-300">
                  {yearMatchedFee
                    ? `($${Number(yearMatchedFee.fee_usd_million).toLocaleString()} M)`
                    : impactOverview?.metrics?.fee_usd?.formatted_value || ''}
                </span>
              </div>
              <p className="text-[11px] text-mintAccent/70 mt-1">
                MoT Compendium Table {filters.month !== 'All Months' ? '2.9.2' : '2.9.1'} • Separate from World Bank CY 2020 ($13.413B)
              </p>
            </Card>

            {/* 5. TSA GDP / GVA Contribution */}
            <Card className="p-4 border border-teal-500/20">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-teal-400" /> Tourism GDP & GVA Share</span>
                <Badge variant="slate" size="sm">{gdpGva?.latest_period || '2023-24 P'}</Badge>
              </div>
              <div className="mt-2 text-lg font-extrabold text-white">
                Direct: {impactOverview?.metrics?.tourism_gdp?.direct_share_pct ?? '—'}% <span className="text-mintAccent/75 text-sm font-semibold">| Total: {impactOverview?.metrics?.tourism_gdp?.total_share_pct ?? '—'}%</span>
              </div>
              <p className="text-[11px] text-mintAccent/70 mt-1">
                GVA Direct: {impactOverview?.metrics?.tourism_gva?.direct_share_pct ?? '—'}% | Multiplier: {impactOverview?.metrics?.tourism_gdp?.multiplier ?? '—'} • Table 7.4.1
              </p>
            </Card>

            {/* 6. Tourism Employment */}
            <Card className="p-4 border border-teal-500/20">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><Briefcase className="w-3.5 h-3.5 text-teal-400" /> Tourism Employment</span>
                <Badge variant="slate" size="sm">{employment?.latest_period || '2023-24 P'}</Badge>
              </div>
              <div className="mt-2 text-lg font-extrabold text-white">
                Direct: {impactOverview?.metrics?.tourism_employment?.direct_jobs_million ?? '—'}M <span className="text-mintAccent/75 text-sm font-semibold">| Total: {impactOverview?.metrics?.tourism_employment?.total_jobs_million ?? '—'}M</span>
              </div>
              <p className="text-[11px] text-mintAccent/70 mt-1">
                13.34% Total Workforce Share (Direct + Indirect) • Table 7.4.2
              </p>
            </Card>

            {/* 7. Forecasting Baseline & Horizon */}
            <Card className="p-4 border border-indigo-500/25">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5 text-indigo-400" /> Statistical Forecasts (2025–2027)</span>
                <Badge variant="slate" size="sm">Module 3</Badge>
              </div>
              <div className="mt-2 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-mintAccent/75">DTV Terminal (2027):</span>
                  <span className="font-bold text-white">
                    {forecastOverview?.domestic?.terminal_forecast || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mintAccent/75">FTV Terminal (2027):</span>
                  <span className="font-bold text-sky-300">
                    {forecastOverview?.foreign_visits?.terminal_forecast || '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mintAccent/75">FTA Terminal (2027):</span>
                  <span className="font-bold text-amber-300">
                    {forecastOverview?.foreign_arrivals?.terminal_forecast || '—'}
                  </span>
                </div>
              </div>
            </Card>

            {/* 8. Live Weather + External Air Feed */}
            <Card className="p-4 border border-sky-500/25">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><CloudSun className="w-3.5 h-3.5 text-amber-400" /> Live Weather ({activeWeather?.destination || 'Jaipur'})</span>
                <Badge variant={activeWeather ? 'emerald' : 'amber'} size="sm">{activeWeather ? 'Live External' : 'Unavailable'}</Badge>
              </div>
              {activeWeather?.current ? (
                <>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-white">{activeWeather.current.temperature_c}°C</span>
                    <span className="text-xs font-semibold text-emerald-300">{activeWeather.current.weather_condition}</span>
                  </div>
                  <p className="text-[11px] text-mintAccent/70 mt-1">
                    Humidity: {activeWeather.current.relative_humidity_pct}% | Wind: {activeWeather.current.wind_speed_kmh} km/h | Open-Meteo
                  </p>
                </>
              ) : (
                <p className="text-xs text-amber-300 mt-3 italic">External weather source unavailable.</p>
              )}
            </Card>

            {/* 9. Environmental Status & World Bank / OGD Check */}
            <Card className="p-4 border border-amber-500/25">
              <div className="flex items-center justify-between text-xs text-mintAccent/80">
                <span className="font-bold flex items-center gap-1.5"><Leaf className="w-3.5 h-3.5 text-emerald-400" /> Sustainability & External APIs</span>
                <Badge variant="amber" size="sm">{envStatus?.available_count ?? 0}/4 Compendium</Badge>
              </div>
              <div className="mt-2 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-mintAccent/75">External Providers:</span>
                  <span className="font-bold text-emerald-400">
                    {apiStatus?.summary ? `${apiStatus.summary.connected_count} / ${apiStatus.summary.total_providers} Connected` : 'Check Pending'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mintAccent/75">World Bank GDP (2024):</span>
                  <span className="font-bold text-white">{worldBank?.summary ? `${(worldBank.summary as any).national_gdp_growth_2024}` : 'Unavailable'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-mintAccent/75">Compendium Env Gaps:</span>
                  <span className="font-bold text-amber-300">{envStatus?.missing_or_gap_count ?? 4} Unmeasured</span>
                </div>
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Section A: Interactive Filtered Primary Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Historical Series OR Selected State Breakdown */}
        {showSourceSection('Compendium') && (
          <Card>
            <CardHeader
              icon={<FileBarChart2 className="w-5 h-5" />}
              title={
                filters.state !== 'All States'
                  ? `${filters.state}: Domestic vs. Foreign Tourism Visits (2023–2024)`
                  : 'Annual Tourism Scale: Visits (DTV/FTV) & Arrivals (FTA) (2011–2024)'
              }
              subtitle={
                filters.state !== 'All States'
                  ? 'Compendium Table 4.1.2 (Million Visits)'
                  : `Category Filter: ${filters.category} • Separate Metrics Never Summed`
              }
              action={
                <button
                  onClick={() =>
                    exportChartContainerAsPng(
                      visitorChartRef.current,
                      'TourismR Filtered Visitor Analytics',
                      'India Tourism Data Compendium 2025 (Tables 2.1.1, 4.1.1, 4.1.2)',
                      `tourismr_visitor_chart_${new Date().toISOString().slice(0, 10)}.png`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs text-mintAccent"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>
              }
            />
            <CardContent>
              <div ref={visitorChartRef} className="h-72 w-full">
                {primaryChartData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-xs text-mintAccent/60">
                    No observations match the selected Year / State filters.
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    {filters.state !== 'All States' ? (
                      <BarChart data={primaryChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(110, 231, 183, 0.12)" vertical={false} />
                        <XAxis dataKey="label" stroke="#A7F3D0" fontSize={11} />
                        <YAxis stroke="#10B981" fontSize={11} tickFormatter={(v) => `${v}M`} />
                        <Tooltip contentStyle={{ backgroundColor: '#031F1B', borderColor: '#07845F', borderRadius: '0.75rem', fontSize: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        <Bar dataKey="dom2023" name="DTV 2023 (Million)" fill="#059669" radius={[4, 4, 0, 0]} maxBarSize={40} />
                        <Bar dataKey="dom2024" name="DTV 2024 (Million)" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                        <Bar dataKey="for2024" name="FTV 2024 (Million)" fill="#38BDF8" radius={[4, 4, 0, 0]} maxBarSize={40} />
                      </BarChart>
                    ) : (
                      <ComposedChart data={primaryChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(110, 231, 183, 0.12)" vertical={false} />
                        <XAxis dataKey="label" stroke="#A7F3D0" fontSize={11} />
                        <YAxis yAxisId="left" stroke="#10B981" fontSize={11} tickFormatter={(v) => `${v}M`} />
                        <YAxis yAxisId="right" orientation="right" stroke="#38BDF8" fontSize={11} tickFormatter={(v) => `${v}M`} />
                        <Tooltip contentStyle={{ backgroundColor: '#031F1B', borderColor: '#07845F', borderRadius: '0.75rem', fontSize: '12px' }} />
                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                        {(filters.category === 'All Categories' || filters.category.startsWith('DTV')) && (
                          <Bar yAxisId="left" dataKey="dtvMillion" name="DTV (Million Visits)" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={24} />
                        )}
                        {(filters.category === 'All Categories' || filters.category.startsWith('FTV')) && (
                          <Line yAxisId="right" type="monotone" dataKey="ftvMillion" name="FTV (Million Visits)" stroke="#38BDF8" strokeWidth={2} />
                        )}
                        {(filters.category === 'All Categories' || filters.category.startsWith('FTA')) && (
                          <Line yAxisId="right" type="monotone" dataKey="ftaMillion" name="FTA (Million Arrivals)" stroke="#FBBF24" strokeWidth={2} />
                        )}
                        {filters.category.startsWith('NRI') && (
                          <Line yAxisId="right" type="monotone" dataKey="nriMillion" name="NRI (Million Arrivals)" stroke="#A78BFA" strokeWidth={2} />
                        )}
                        {filters.category.startsWith('ITA') && (
                          <Line yAxisId="right" type="monotone" dataKey="itaMillion" name="ITA (Million Arrivals)" stroke="#F472B6" strokeWidth={2} />
                        )}
                      </ComposedChart>
                    )}
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Chart 2: Monthly Seasonality & FEE Revenue Distribution */}
        <Card>
          <CardHeader
            icon={<Wallet className="w-5 h-5" />}
            title="Monthly FTA Arrivals Seasonality Across Baseline Years"
            subtitle={`Active Month Filter: ${filters.month} • Source: Compendium Table 2.2.1 (Inbound Arrivals)`}
            action={
              <button
                onClick={() =>
                  exportChartContainerAsPng(
                    economicChartRef.current,
                    'Monthly Tourism Arrivals Seasonality (2019 vs 2023 vs 2024)',
                    'India Tourism Data Compendium 2025 (Table 2.2.1)',
                    `tourismr_seasonality_${new Date().toISOString().slice(0, 10)}.png`
                  )
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs text-mintAccent"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>PNG</span>
              </button>
            }
          />
          <CardContent>
            <div ref={economicChartRef} className="h-72 w-full">
              {filteredMonthlyRows.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-mintAccent/60">
                  No monthly arrival records available.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredMonthlyRows} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(110, 231, 183, 0.12)" vertical={false} />
                    <XAxis dataKey="month" stroke="#A7F3D0" fontSize={10} tickFormatter={(m) => String(m).slice(0, 3)} />
                    <YAxis stroke="#38BDF8" fontSize={11} tickFormatter={(v) => `${(Number(v) / 1e5).toFixed(0)}L`} />
                    <Tooltip contentStyle={{ backgroundColor: '#031F1B', borderColor: '#07845F', borderRadius: '0.75rem', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="fta_2019" name="FTA 2019" fill="#64748B" radius={[3, 3, 0, 0]}>
                      {filteredMonthlyRows.map((_, i) => <Cell key={i} />)}
                    </Bar>
                    <Bar dataKey="fta_2023" name="FTA 2023" fill="#0EA5E9" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="fta_2024" name="FTA 2024" fill="#10B981" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Section B: Multi-Destination Comparison */}
      <DestinationComparisonPanel
        availableDestinations={catalog?.destinations || []}
        selectedDestinations={selectedCompareDests}
        onToggleDestination={handleToggleCompareDestination}
        selectedPollutant={comparePollutant}
        onChangePollutant={setComparePollutant}
        comparison={comparison}
        loading={loadingCompare}
        onRefresh={loadComparison}
        chartContainerRef={comparisonChartRef}
      />

      {/* Section C: Filtered State/UT Dataset Table & Sustainability Gap Table */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Card className="xl:col-span-2">
          <CardHeader
            icon={<Database className="w-5 h-5" />}
            title="Filtered State & UT Tourism Visits Table (CY 2023–2024)"
            subtitle={`${filteredStates.length} States/UTs matching active filter • Unit: Million Visits (Table 4.1.2)`}
          />
          <CardContent className="p-0 overflow-x-auto max-h-96">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#031F1B]/95 text-mintAccent uppercase tracking-wider text-[10px] sticky top-0 border-b border-white/10">
                <tr>
                  <th className="p-3">State / UT</th>
                  <th className="p-3">Region</th>
                  <th className="p-3 text-right">DTV 2023 (M)</th>
                  <th className="p-3 text-right">DTV 2024 (M)</th>
                  <th className="p-3 text-right">FTV 2024 (M)</th>
                  <th className="p-3 text-right">DTV Share %</th>
                  <th className="p-3">Source Marker</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredStates.map((st) => (
                  <tr key={st.state_ut} className="hover:bg-white/5">
                    <td className="p-3 font-bold text-white">{st.state_ut}</td>
                    <td className="p-3 text-mintAccent/75">{st.region}</td>
                    <td className="p-3 text-right font-mono">{st.domestic_visits_2023_million?.toFixed(3)}</td>
                    <td className="p-3 text-right font-mono text-emerald-300 font-bold">{st.domestic_visits_2024_million?.toFixed(3)}</td>
                    <td className="p-3 text-right font-mono text-sky-300">{st.foreign_visits_2024_million?.toFixed(3)}</td>
                    <td className="p-3 text-right font-mono">{st.domestic_share_2024_pct?.toFixed(2)}%</td>
                    <td className="p-3 text-mintAccent/60">{st.source_marker || 'Published'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Sustainability & External Live Environmental Snapshot */}
        <Card>
          <CardHeader
            icon={<Wind className="w-5 h-5 text-sky-400" />}
            title="Environmental Data & Live Feeds"
            subtitle="Transparent gap governance & OGD/CPCB status"
          />
          <CardContent className="space-y-3 text-xs">
            {filteredEnvIndicators.map((ind) => (
              <div key={ind.indicator_key} className="p-3 rounded-xl bg-[#031F1B]/80 border border-white/10 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white">{ind.category}</span>
                  <Badge variant="amber" size="sm">{ind.status_label}</Badge>
                </div>
                <p className="text-[11px] text-mintAccent/70 leading-snug">{ind.missing_data_limitations}</p>
              </div>
            ))}

            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active data.gov.in OGD Feed
                </span>
                <Badge variant={govData?.configured ? 'emerald' : 'amber'} size="sm">
                  {govData?.configured ? 'Live' : 'Key Required'}
                </Badge>
              </div>
              <p className="text-[11px] text-mintAccent/80">
                {(govData as any)?.dataset_title || 'Real time Air Quality Index from various locations'} ({govData?.resource_id || '3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69'})
              </p>
              <p className="text-[10px] text-mintAccent/60 font-mono">
                Records available: {(govData as any)?.pagination?.total_records ?? 'Live'} • Retrieved: {externalRetrievedUtc}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdvancedDashboard;
