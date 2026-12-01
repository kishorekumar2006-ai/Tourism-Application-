/**
 * TourismR Analytics Platform - R Backend API Service
 * Connects the React frontend to the R Plumber microservice backend.
 * Provides data inspection, inventory, quality audit, and preview methods.
 */

export interface HealthResponse {
  status: string;
  service: string;
  r_version: string;
  timestamp: string;
  uptime_seconds?: number;
}

export interface ApiInfoResponse {
  project_name: string;
  backend_technology: string;
  api_version: string;
  r_version: string;
  timestamp: string;
  endpoints: Array<{ path: string; method: string; description: string }>;
  modules: {
    visitor_analysis: string;
    sustainability_analysis: string;
    tourism_forecasting: string;
  };
}

export interface DatasetStatusResponse {
  status: string;
  loading_status: string;
  raw_datasets_count: number;
  processed_reports_ready: boolean;
  total_records_ingested: number;
  data_directory: string;
  verification_requirement: string;
  timestamp: string;
}

export interface DatasetInventoryItem {
  dataset_name: string;
  record_count: number;
  column_count: number;
  file_size_bytes: number;
  temporal_coverage: string;
  format_type: string;
  measurement_unit: string;
  original_source: string;
  source_table: string;
  verification_status: string;
}

export interface DatasetInventoryResponse {
  status: string;
  count: number;
  inventory: DatasetInventoryItem[];
  timestamp: string;
}

export interface DatasetQualityItem {
  dataset_name: string;
  record_count: number;
  column_count: number;
  missing_value_count: number;
  missing_fields_detail: string;
  duplicate_count: number;
  year_coverage: string;
  validation_status: string;
  warning_count: number;
  quality_notes: string;
  original_source: string;
  verification_status: string;
  inspected_at: string;
}

export interface DatasetQualityResponse {
  status: string;
  count: number;
  quality_reports: DatasetQualityItem[];
  timestamp: string;
}

export interface DatasetPreviewData {
  filename: string;
  total_records: number;
  total_columns: number;
  preview_rows_count: number;
  columns: string[];
  data_types: Record<string, string>;
  sample_data: Array<Record<string, any>>;
}

export interface DatasetPreviewResponse {
  status: string;
  preview: DatasetPreviewData;
  available_datasets: string[];
  timestamp: string;
}

export interface BackendConnectionStatus {
  isConnected: boolean;
  isChecking: boolean;
  error: string | null;
  health: HealthResponse | null;
  info: ApiInfoResponse | null;
  lastChecked: string | null;
}

// In the browser, prefer same-origin proxy ('') to eliminate CORS/PNA network boundaries;
// otherwise fall back to explicit environment URL or http://127.0.0.1:8000
const API_BASE_URL: string =
  typeof window !== 'undefined'
    ? ''
    : (import.meta.env.VITE_R_API_URL as string) || 'http://127.0.0.1:8000';

/**
 * Returns the currently configured R Plumber API base URL.
 */
export const getApiBaseUrl = (): string => API_BASE_URL || (typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1:8000');

/**
 * Resilient HTTP fetcher with automatic direct fallback.
 * First tries the same-origin Vite proxy path; if that fails or times out in browser,
 * attempts direct connection to the R Plumber server at http://127.0.0.1:8000.
 */
export async function fetchWithProxyFallback(
  path: string,
  init?: RequestInit,
  timeoutMs: number = 30000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const primaryUrl = `${API_BASE_URL}${path}`;
  try {
    const res = await fetch(primaryUrl, {
      ...init,
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok && res.status >= 502 && res.status <= 504 && API_BASE_URL === '' && typeof window !== 'undefined') {
      // Vite proxy gateway error / daemon unreachable via proxy: fall back to direct R Plumber daemon
      throw new Error(`Proxy gateway error ${res.status}`);
    }
    return res;
  } catch (err) {
    clearTimeout(timer);
    // If in the browser and primary relative proxy request failed or timed out, try direct R Plumber daemon
    if (API_BASE_URL === '' && typeof window !== 'undefined') {
      const fallbackController = new AbortController();
      const fallbackTimer = setTimeout(() => fallbackController.abort(), Math.min(timeoutMs, 15000));
      try {
        const directRes = await fetch(`http://127.0.0.1:8000${path}`, {
          ...init,
          signal: fallbackController.signal,
        });
        clearTimeout(fallbackTimer);
        return directRes;
      } catch {
        clearTimeout(fallbackTimer);
      }
    }
    throw err;
  }
}

/**
 * Checks connectivity to the R Plumber backend via GET /health.
 */
export async function checkBackendHealth(timeoutMs: number = 15000): Promise<HealthResponse | null> {
  try {
    const res = await fetchWithProxyFallback('/health', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Fetches R API metadata and module specification status via GET /api/info.
 */
export async function fetchApiInfo(timeoutMs: number = 15000): Promise<ApiInfoResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/info`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    return null;
  }
}

/**
 * Fetches dataset loading status via GET /api/datasets/status.
 */
export async function fetchDatasetsStatus(timeoutMs: number = 15000): Promise<DatasetStatusResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/datasets/status`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    return null;
  }
}

/**
 * Fetches full dataset inventory catalog via GET /api/datasets/inventory.
 */
export async function fetchDatasetInventory(timeoutMs: number = 15000): Promise<DatasetInventoryResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/datasets/inventory`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    return null;
  }
}

/**
 * Fetches data quality report via GET /api/datasets/quality.
 */
export async function fetchDatasetQuality(timeoutMs: number = 15000): Promise<DatasetQualityResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/datasets/quality`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    return null;
  }
}

/**
 * Fetches sample rows preview for a dataset via GET /api/datasets/preview.
 */
export async function fetchDatasetPreview(
  datasetName?: string,
  n: number = 5,
  timeoutMs: number = 4000
): Promise<DatasetPreviewResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const query = new URLSearchParams();
    if (datasetName) query.append('dataset', datasetName);
    query.append('n', String(n));

    const res = await fetch(`${API_BASE_URL}/api/datasets/preview?${query.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    return null;
  }
}

/**
 * Safe helper to probe overall backend health.
 */
export async function probeBackend(): Promise<BackendConnectionStatus> {
  const now = new Date().toISOString();
  try {
    const health = await checkBackendHealth(2500);
    if (!health || health.status !== 'ok') {
      return {
        isConnected: false,
        isChecking: false,
        error: 'R Plumber API unreachable on ' + API_BASE_URL,
        health: null,
        info: null,
        lastChecked: now,
      };
    }

    const info = await fetchApiInfo(2500);
    return {
      isConnected: true,
      isChecking: false,
      error: null,
      health,
      info,
      lastChecked: now,
    };
  } catch (e) {
    return {
      isConnected: false,
      isChecking: false,
      error: (e as Error).message,
      health: null,
      info: null,
      lastChecked: now,
    };
  }
}

// ==============================================================================
// MODULE 1: VISITOR PATTERN ANALYSIS INTERFACES & METHODS
// ==============================================================================

export interface VisitorKpiItem {
  code: string;
  name: string;
  year?: number;
  period?: string;
  value: number;
  formatted_value: string;
  unit: string;
  previous_year_value?: number;
  growth_pct?: number;
  source_table: string;
  description: string;
  availability_note?: string;
  domestic_visitors?: number;
  foreign_visitors?: number;
  monuments_covered?: number;
}

export interface VisitorOverviewResponse {
  status: string;
  observation_year: number;
  dtv: VisitorKpiItem;
  ftv: VisitorKpiItem;
  fta: VisitorKpiItem;
  nri: VisitorKpiItem;
  ita: VisitorKpiItem;
  monuments: VisitorKpiItem;
  metrics: {
    dtv: VisitorKpiItem;
    ftv: VisitorKpiItem;
    fta: VisitorKpiItem;
    nri: VisitorKpiItem;
    ita: VisitorKpiItem;
    monuments: VisitorKpiItem;
  };
  provenance: {
    source: string;
    source_tables?: string[];
    verification_status: string;
    notes: string;
  };
}

export interface AnnualVisitorTrendItem {
  year: number;
  dtv: number | null;
  dtv_growth_pct: number | null;
  ftv: number | null;
  ftv_growth_pct: number | null;
  fta_million: number | null;
  fta_growth_pct: number | null;
  nri_million: number | null;
  ita_million: number | null;
}

export interface AnnualVisitorTrendsResponse {
  status: string;
  count: number;
  year_range: [number, number];
  series: AnnualVisitorTrendItem[];
  provenance: {
    source: string;
    units: {
      dtv: string;
      ftv: string;
      fta_million: string;
      nri_million: string;
      ita_million: string;
    };
    verification_status: string;
    notes?: string;
  };
}

export interface StateVisitorItem {
  state_ut: string;
  region: string;
  domestic_visits_2023_million: number;
  foreign_visits_2023_million: number;
  domestic_visits_2024_million: number;
  foreign_visits_2024_million: number;
  domestic_growth_2024_pct: number;
  foreign_growth_2024_pct: number;
  domestic_share_2024_pct: number;
  foreign_share_2024_pct: number;
  source_marker?: string | null;
}

export interface RegionalSummaryItem {
  region: string;
  states_count: number;
  domestic_visits_2024_million: number;
  foreign_visits_2024_million: number;
  domestic_share_pct: number;
  foreign_share_pct: number;
}

export interface StateVisitorResponse {
  status: string;
  total_states_covered: number;
  national_totals_million: {
    domestic_2024: number;
    foreign_2024: number;
    domestic_2023: number;
    foreign_2023: number;
    national_domestic_growth_pct: number;
    national_foreign_growth_pct: number;
  };
  regional_breakdown: RegionalSummaryItem[];
  top_10_domestic: Array<{
    state_ut: string;
    region: string;
    domestic_visits_2024_million: number;
    domestic_visits_growth_2024_pct: number;
    domestic_share_2024_pct: number;
  }>;
  lowest_10_domestic: Array<{
    state_ut: string;
    region: string;
    domestic_visits_2024_million: number;
    domestic_visits_growth_2024_pct: number;
    domestic_share_2024_pct: number;
  }>;
  top_10_foreign: Array<{
    state_ut: string;
    region: string;
    foreign_visits_2024_million: number;
    foreign_visits_growth_2024_pct: number;
    foreign_share_2024_pct: number;
  }>;
  lowest_10_foreign: Array<{
    state_ut: string;
    region: string;
    foreign_visits_2024_million: number;
    foreign_visits_growth_2024_pct: number;
    foreign_share_2024_pct: number;
  }>;
  states: StateVisitorItem[];
  provenance: {
    source: string;
    source_note: string;
    verification_status: string;
  };
}

export interface QuarterlyData {
  quarter: string;
  name: string;
  months: string[];
  unit: string;
  arrivals_2024: number;
  share_of_annual_2024_pct: number;
  arrivals_2023: number;
  share_of_annual_2023_pct: number;
  arrivals_2019: number;
  share_of_annual_2019_pct: number;
  growth_2024_vs_2023_pct: number;
  growth_2024_vs_2019_pct: number;
  share_pct: number;
  description: string;
  available_years: number[];
}

export interface MonthlySeasonalityMonth {
  month: string;
  fta_2019: number;
  fta_2023: number;
  fta_2024: number;
  growth_2024_vs_2023_pct: number;
  growth_2024_vs_2019_pct: number;
  share_of_annual_2024_pct: number;
}

export interface MonthlySeasonalityResponse {
  status: string;
  annual_fta_totals: {
    fta_2024: number;
    fta_2023: number;
    fta_2019: number;
    recovery_vs_2019_pct: number;
    unit: string;
  };
  peak_month: {
    month: string;
    arrivals_2024: number;
    share_pct: number;
    unit: string;
  };
  trough_month: {
    month: string;
    arrivals_2024: number;
    share_pct: number;
    unit: string;
  };
  q1_winter_peak: QuarterlyData;
  q2_summer_low: QuarterlyData;
  q3_monsoon: QuarterlyData;
  q4_peak_holiday: QuarterlyData;
  quarterly_seasonality: {
    q1_winter_peak: QuarterlyData;
    q2_summer_low: QuarterlyData;
    q3_monsoon: QuarterlyData;
    q4_peak_holiday: QuarterlyData;
  };
  quarterly_summary: QuarterlyData[];
  scientific_note: string;
  months: MonthlySeasonalityMonth[];
  provenance: {
    source: string;
    source_note: string;
    verification_status: string;
  };
}

export interface SourceCountryItem {
  rank: number;
  country: string;
  fta: number;
  share_pct: number;
}

export interface SourceCountryResponse {
  status: string;
  available_years: number[];
  by_year: Record<string, {
    year: number;
    total_top15_fta: number;
    top15_share_of_india_fta_pct: number;
    countries: SourceCountryItem[];
  }>;
  longitudinal_top5: Array<{
    country: string;
    history: Array<{
      year: number;
      rank: number;
      fta: number;
      share_pct: number;
    }>;
  }>;
  provenance: {
    source: string;
    source_note: string;
    verification_status: string;
  };
}

export interface MonumentRankingItem {
  rank: number;
  monument: string;
  visitors: number;
  share_pct: number;
}

export interface MonumentResponse {
  status: string;
  monument_count_covered: number;
  latest_period: string;
  historical_annual: Array<{
    period: string;
    monuments_covered: number;
    domestic_visitors: number | null;
    foreign_visitors: number | null;
    total_visitors: number;
  }>;
  top_10_domestic: MonumentRankingItem[];
  top_10_foreign: MonumentRankingItem[];
  provenance: {
    source: string;
    source_note: string;
    verification_status: string;
  };
}

export interface VisitorInsightItem {
  id: string;
  category: string;
  title: string;
  finding: string;
  metric_label: string;
  metric_value: string;
  supporting_detail: string;
  sdg_alignment: string;
}

export interface VisitorInsightsResponse {
  status: string;
  count: number;
  insights: VisitorInsightItem[];
  generated_at: string;
  provenance: {
    source: string;
    verification_status: string;
  };
}

/**
 * Fetches national headline visitor overview KPIs via GET /api/visitor/overview.
 */
export async function fetchVisitorOverview(timeoutMs: number = 15000): Promise<VisitorOverviewResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/visitor/overview`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/visitor/overview returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/visitor/overview failed:', err);
    return null;
  }
}

/**
 * Fetches longitudinal annual visitor trends (1981–2024) via GET /api/visitor/annual-trends.
 */
export async function fetchAnnualVisitorTrends(timeoutMs: number = 15000): Promise<AnnualVisitorTrendsResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/visitor/annual-trends`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/visitor/annual-trends returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/visitor/annual-trends failed:', err);
    return null;
  }
}

/**
 * Fetches state and UT visitor patterns (2023–2024) via GET /api/visitor/state-analysis.
 */
export async function fetchStateVisitorAnalysis(
  category: 'domestic' | 'foreign' = 'domestic',
  timeoutMs: number = 15000
): Promise<StateVisitorResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/visitor/state-analysis?category=${category}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/visitor/state-analysis returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/visitor/state-analysis failed:', err);
    return null;
  }
}

/**
 * Fetches monthly seasonality and quarterly aggregations via GET /api/visitor/monthly-seasonality.
 */
export async function fetchMonthlyVisitorAnalysis(timeoutMs: number = 15000): Promise<MonthlySeasonalityResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/visitor/monthly-seasonality`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/visitor/monthly-seasonality returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/visitor/monthly-seasonality failed:', err);
    return null;
  }
}

/**
 * Fetches top inbound source countries breakdown via GET /api/visitor/source-countries.
 */
export async function fetchSourceCountryAnalysis(timeoutMs: number = 15000): Promise<SourceCountryResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/visitor/source-countries`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/visitor/source-countries returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/visitor/source-countries failed:', err);
    return null;
  }
}

/**
 * Fetches centrally protected ASI heritage monument footfalls via GET /api/visitor/monuments.
 */
export async function fetchMonumentAnalysis(timeoutMs: number = 15000): Promise<MonumentResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/visitor/monuments`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/visitor/monuments returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/visitor/monuments failed:', err);
    return null;
  }
}

/**
 * Fetches factual rule-based visitor insights via GET /api/visitor/insights.
 */
export async function fetchVisitorInsights(timeoutMs: number = 15000): Promise<VisitorInsightsResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${API_BASE_URL}/api/visitor/insights`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/visitor/insights returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/visitor/insights failed:', err);
    return null;
  }
}

// ==============================================================================
// MODULE 2: ECONOMIC & SUSTAINABILITY IMPACT INTERFACES & METHODS
// ==============================================================================

export interface ImpactOverviewResponse {
  status: string;
  reporting_periods: {
    fee_year: number;
    gdp_gva_period: string;
    employment_period: string;
  };
  metrics: {
    fee_inr: {
      code: string;
      name: string;
      year: number;
      value: number;
      formatted_value: string;
      unit: string;
      previous_year_value: number;
      growth_pct: number;
      source_table: string;
      description: string;
    };
    fee_usd: {
      code: string;
      name: string;
      year: number;
      value: number;
      formatted_value: string;
      unit: string;
      previous_year_value: number;
      growth_pct: number;
      source_table: string;
      description: string;
    };
    tourism_gdp: {
      code: string;
      name: string;
      period: string;
      direct_value_inr_crore: number;
      direct_share_pct: number;
      total_share_pct: number;
      multiplier: number;
      national_gdp_inr_crore: number;
      unit: string;
      source_table: string;
      description: string;
    };
    tourism_gva: {
      code: string;
      name: string;
      period: string;
      direct_value_inr_crore: number;
      direct_share_pct: number;
      total_share_pct: number;
      national_gva_inr_crore: number;
      unit: string;
      source_table: string;
      description: string;
    };
    tourism_employment: {
      code: string;
      name: string;
      period: string;
      direct_jobs_million: number;
      direct_share_pct: number;
      total_jobs_million: number;
      total_share_pct: number;
      national_jobs_million: number;
      unit: string;
      source_table: string;
      description: string;
    };
    environmental_status: {
      code: string;
      name: string;
      indicators_assessed: number;
      available_in_compendium: number;
      missing_count: number;
      diagnostic_mode: boolean;
      status_summary: string;
      recommendation: string;
    };
  };
  provenance: {
    source: string;
    source_tables: string[];
    verification_status: string;
    notes: string;
  };
}

export interface AnnualRevenueSeriesItem {
  year: number;
  fee_inr_crore: number;
  fee_growth_inr_pct: number | null;
  fee_usd_million: number;
  fee_growth_usd_pct: number | null;
}

export interface AnnualRevenueResponse {
  status: string;
  count: number;
  year_range: [number, number];
  latest_2024: {
    year: number;
    fee_inr_crore: number;
    fee_usd_million: number;
    growth_inr_pct: number;
    growth_usd_pct: number;
    recovery_vs_2019_inr_pct: number;
    recovery_vs_2019_usd_pct: number;
  };
  highest_year: {
    year: number;
    fee_inr_crore: number;
    fee_usd_million: number;
  };
  lowest_year_series: {
    year: number;
    fee_inr_crore: number;
    fee_usd_million: number;
  };
  pandemic_trough: {
    year: number;
    fee_inr_crore: number;
    fee_usd_million: number;
  };
  series: AnnualRevenueSeriesItem[];
  units: {
    inr: string;
    usd: string;
  };
  provenance: {
    source: string;
    source_note: string;
    verification_status: string;
  };
}

export interface GdpGvaSeriesItem {
  period: string;
  is_provisional: boolean;
  is_revised: boolean;
  total_gva_inr_crore: number;
  total_gdp_inr_crore: number;
  tourism_direct_gva_inr_crore: number;
  tourism_direct_gdp_inr_crore: number;
  tourism_direct_gva_share_pct: number;
  tourism_direct_gdp_share_pct: number;
  tourism_direct_indirect_gva_share_pct: number;
  tourism_direct_indirect_gdp_share_pct: number;
  indirect_gva_share_pct: number;
  indirect_gdp_share_pct: number;
  gva_gdp_multiplier: number;
  total_tourism_gdp_inr_crore: number;
}

export interface GdpGvaResponse {
  status: string;
  count: number;
  latest_period: string;
  latest_metrics: {
    period: string;
    is_provisional: boolean;
    national_gdp_inr_crore: number;
    national_gva_inr_crore: number;
    tourism_direct_gdp_inr_crore: number;
    tourism_direct_gva_inr_crore: number;
    tourism_direct_gdp_share_pct: number;
    tourism_direct_gva_share_pct: number;
    tourism_direct_indirect_gdp_share_pct: number;
    tourism_direct_indirect_gva_share_pct: number;
    gva_gdp_multiplier: number;
    indirect_gdp_share_pct: number;
    indirect_gva_share_pct: number;
    total_tourism_gdp_inr_crore: number;
  };
  series: GdpGvaSeriesItem[];
  provenance: {
    source: string;
    source_note: string;
    verification_status: string;
  };
}

export interface EmploymentSeriesItem {
  period: string;
  is_provisional: boolean;
  is_revised: boolean;
  total_employment_economy_million: number;
  tourism_direct_employment_million: number;
  tourism_direct_employment_share_pct: number;
  tourism_direct_indirect_employment_million: number;
  tourism_direct_indirect_employment_share_pct: number;
  tourism_indirect_employment_million: number;
  indirect_share_pct: number;
  employment_multiplier: number;
}

export interface EmploymentResponse {
  status: string;
  count: number;
  latest_period: string;
  latest_metrics: {
    period: string;
    is_provisional: boolean;
    national_jobs_million: number;
    direct_jobs_million: number;
    direct_share_pct: number;
    total_jobs_million: number;
    total_share_pct: number;
    indirect_jobs_million: number;
    indirect_share_pct: number;
    employment_multiplier: number;
    unit: string;
  };
  series: EmploymentSeriesItem[];
  provenance: {
    source: string;
    source_note: string;
    verification_status: string;
  };
}

export interface EnvironmentalIndicatorAuditItem {
  indicator_key: string;
  category: string;
  indicator_name: string;
  sdg_alignment: string;
  status: string;
  status_label: string;
  reporting_reference: string;
  source_reference: string;
  missing_data_limitations: string;
  additional_data_required: string;
  measurement_unit: string;
  next_step: string;
  do_not: string;
  framework: string;
  action_plan: string;
  has_empirical_measurements: boolean;
}

export interface EnvironmentalStatusResponse {
  status: string;
  total_indicators_assessed: number;
  total_indicators_tracked: number;
  available_count: number;
  measured_count: number;
  partial_count: number;
  additional_data_required_count: number;
  missing_or_gap_count: number;
  scientific_integrity_notice: string;
  indicators: EnvironmentalIndicatorAuditItem[];
  provenance: {
    source: string;
    reporting_reference?: string;
    verification_status: string;
    notes: string;
  };
}

export interface ImpactInsightItem {
  id: string;
  category: string;
  title: string;
  finding: string;
  metric_label: string;
  metric_value: string;
  supporting_detail: string;
  sdg_alignment: string;
}

export interface ImpactInsightsResponse {
  status: string;
  count: number;
  insights: ImpactInsightItem[];
  generated_at: string;
  provenance: {
    source: string;
    verification_status: string;
  };
}

/**
 * Fetches headline economic & sustainability overview KPIs via GET /api/impact/overview.
 */
export async function fetchImpactOverview(timeoutMs: number = 15000): Promise<ImpactOverviewResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}/api/impact/overview`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/impact/overview returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/impact/overview failed:', err);
    return null;
  }
}

export interface MonthlyRevenueItem {
  month: string;
  fee_2019_inr_crore: number;
  fee_2023_inr_crore: number;
  fee_2024_inr_crore: number;
  growth_2024_vs_2023_pct: number;
  growth_2024_vs_2019_pct: number;
  share_of_annual_2024_pct: number;
}

export interface MonthlyRevenueResponse {
  status: string;
  months: MonthlyRevenueItem[];
}

export async function fetchMonthlyRevenueAnalysis(timeoutMs: number = 15000): Promise<MonthlyRevenueResponse | null> {
  try {
    const res = await fetchWithProxyFallback('/api/impact/revenue/monthly', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn('[API] /api/impact/revenue/monthly failed:', err);
    return null;
  }
}

/**
 * Fetches longitudinal annual Foreign Exchange Earnings (1991–2024) via GET /api/impact/revenue/annual.
 */
export async function fetchAnnualRevenueAnalysis(timeoutMs: number = 15000): Promise<AnnualRevenueResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}/api/impact/revenue/annual`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/impact/revenue/annual returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/impact/revenue/annual failed:', err);
    return null;
  }
}

/**
 * Fetches Tourism Satellite Account GVA & GDP contribution series via GET /api/impact/gdp-gva.
 */
export async function fetchGdpGvaAnalysis(timeoutMs: number = 15000): Promise<GdpGvaResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}/api/impact/gdp-gva`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/impact/gdp-gva returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/impact/gdp-gva failed:', err);
    return null;
  }
}

/**
 * Fetches tourism direct and indirect employment series via GET /api/impact/employment.
 */
export async function fetchEmploymentAnalysis(timeoutMs: number = 15000): Promise<EmploymentResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}/api/impact/employment`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/impact/employment returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/impact/employment failed:', err);
    return null;
  }
}

/**
 * Fetches environmental indicator availability audit via GET /api/impact/sustainability/status.
 */
export async function fetchEnvironmentalStatus(timeoutMs: number = 15000): Promise<EnvironmentalStatusResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}/api/impact/sustainability/status`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/impact/sustainability/status returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/impact/sustainability/status failed:', err);
    return null;
  }
}

/**
 * Fetches rule-based factual economic & sustainability findings via GET /api/impact/insights.
 */
export async function fetchImpactInsights(timeoutMs: number = 15000): Promise<ImpactInsightsResponse | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}/api/impact/insights`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      console.warn(`[API] /api/impact/insights returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    clearTimeout(timer);
    console.warn('[API] /api/impact/insights failed:', err);
    return null;
  }
}

// ==============================================================================
// MODULE 3: TOURISM FORECASTING & PREDICTIVE ANALYTICS TYPES & CLIENT FUNCTIONS
// ==============================================================================

export interface ForecastSummaryItem {
  indicator: string;
  unit: string;
  latest_actual_2024: string;
  forecast_2025: string;
  forecast_2025_growth: number;
  terminal_forecast: string;
  terminal_growth_vs_2024: number;
  selected_model: string;
  specification: string;
  validation_rmse: number;
  validation_mape: number;
}

export interface ForecastOverviewResponse {
  status: string;
  horizon: number;
  forecast_period: string;
  domestic: ForecastSummaryItem;
  foreign_visits: ForecastSummaryItem;
  foreign_arrivals: ForecastSummaryItem;
  methodology: {
    framework: string;
    validation: string;
    disclaimer: string;
  };
  provenance: {
    source: string;
    source_tables: string[];
    verification_status: string;
  };
}

export interface ForecastHistoricalPoint {
  year: number;
  period: string;
  actual: number;
  formatted_value: string;
  growth_pct: number | null;
  is_forecast: boolean;
}

export interface ForecastProjectedPoint {
  year: number;
  period: string;
  predicted_value: number;
  formatted_value: string;
  yoy_growth_pct: number;
  lower_80: number;
  upper_80: number;
  lower_95: number;
  upper_95: number;
  is_forecast: boolean;
}

export interface ModelValidationEntry {
  model_id: string;
  model_name: string;
  specification: string;
  rmse: number;
  mae: number;
  mape: number;
  aic: number | null;
  bic: number | null;
  holdout_predictions: number[];
  holdout_actuals: number[];
  description: string;
}

export interface HoldoutValidationResult {
  status: string;
  series_type: string;
  indicator_name: string;
  unit: string;
  validation_protocol: string;
  training_period: string;
  holdout_period: string;
  holdout_years: number[];
  best_model_id: string;
  best_model_name: string;
  selection_criterion: string;
  models: ModelValidationEntry[];
  methodology_notes: string;
  provenance: {
    source: string;
    source_table: string;
    verification_status: string;
  };
}

export interface ForecastSeriesResponse {
  status: string;
  series_type: string;
  indicator_name: string;
  unit: string;
  unit_short: string;
  source_table: string;
  source_dataset: string;
  coverage_note: string;
  forecast_horizon: number;
  forecast_years: number[];
  model_choice: string;
  selected_model: {
    id: string;
    name: string;
    specification: string;
    is_auto_recommended: boolean;
    validation_rmse: number;
    validation_mae: number;
    validation_mape: number;
    aic: number | null;
    bic: number | null;
  };
  summary: {
    latest_historical_year: number;
    latest_historical_value: number;
    latest_historical_formatted: string;
    first_forecast_year: number;
    first_forecast_value: number;
    first_forecast_formatted: string;
    first_forecast_growth_pct: number;
    terminal_forecast_year: number;
    terminal_forecast_value: number;
    terminal_forecast_formatted: string;
    overall_horizon_growth_pct: number;
  };
  historical_series: ForecastHistoricalPoint[];
  forecast_series: ForecastProjectedPoint[];
  holdout_validation: HoldoutValidationResult;
  seasonality_audit: {
    monthly_data_available: boolean;
    compendium_status: string;
    limitation_notice: string;
  };
  academic_disclaimer: string;
  generated_at: string;
}

export interface ForecastHistoricalTimelineItem {
  year: number;
  is_decadal_milestone: boolean;
  is_pandemic_shock: boolean;
  dtv_visits: number | null;
  dtv_visits_formatted: string | null;
  dtv_growth_pct: number | null;
  ftv_visits: number | null;
  ftv_visits_formatted: string | null;
  ftv_growth_pct: number | null;
  fta_arrivals_million: number | null;
  fta_growth_pct: number | null;
}

export interface ForecastHistoricalTrendsResponse {
  status: string;
  records_count: number;
  cagr_analysis: {
    domestic_pre_pandemic_cagr_2014_2019: number;
    domestic_post_pandemic_cagr_2021_2024: number;
    structural_break_year: number;
    pandemic_drop_2020: {
      dtv_drop_pct: number;
      ftv_drop_pct: number;
      fta_drop_pct: number;
    };
  };
  timeline: ForecastHistoricalTimelineItem[];
  provenance: {
    source: string;
    source_tables: string[];
    verification_status: string;
  };
}

export interface ForecastInsightItem {
  id: string;
  category: string;
  title: string;
  finding: string;
  metric_label: string;
  metric_value: string;
  supporting_detail: string;
  sdg_alignment: string;
}

export interface ForecastInsightsResponse {
  status: string;
  count: number;
  insights: ForecastInsightItem[];
  generated_at: string;
  provenance: {
    source: string;
    verification_status: string;
  };
}

/**
 * Fetches multi-series forecast overview via GET /api/forecast/overview.
 */
export async function fetchForecastOverview(horizon: number = 3, timeoutMs: number = 30000): Promise<ForecastOverviewResponse | null> {
  try {
    const res = await fetchWithProxyFallback(`/api/forecast/overview?horizon=${horizon}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) {
      console.warn(`[API] /api/forecast/overview returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/forecast/overview failed:', err);
    }
    return null;
  }
}

/**
 * Fetches Domestic Tourist Visits (DTV) forecast via GET /api/forecast/domestic.
 */
export async function fetchDomesticForecast(
  horizon: number = 3,
  model: string = 'auto',
  timeoutMs: number = 30000
): Promise<ForecastSeriesResponse | null> {
  try {
    const res = await fetchWithProxyFallback(`/api/forecast/domestic?horizon=${horizon}&model=${encodeURIComponent(model)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) {
      console.warn(`[API] /api/forecast/domestic returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/forecast/domestic failed:', err);
    }
    return null;
  }
}

/**
 * Fetches Foreign Tourist Visits (FTV) forecast via GET /api/forecast/foreign.
 */
export async function fetchForeignForecast(
  horizon: number = 3,
  model: string = 'auto',
  timeoutMs: number = 30000
): Promise<ForecastSeriesResponse | null> {
  try {
    const res = await fetchWithProxyFallback(`/api/forecast/foreign?horizon=${horizon}&model=${encodeURIComponent(model)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) {
      console.warn(`[API] /api/forecast/foreign returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/forecast/foreign failed:', err);
    }
    return null;
  }
}

/**
 * Fetches Foreign Tourist Arrivals (FTA) inbound forecast via GET /api/forecast/arrivals.
 */
export async function fetchArrivalsForecast(
  horizon: number = 3,
  model: string = 'auto',
  timeoutMs: number = 30000
): Promise<ForecastSeriesResponse | null> {
  try {
    const res = await fetchWithProxyFallback(`/api/forecast/arrivals?horizon=${horizon}&model=${encodeURIComponent(model)}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) {
      console.warn(`[API] /api/forecast/arrivals returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/forecast/arrivals failed:', err);
    }
    return null;
  }
}

/**
 * Fetches model comparison and holdout validation results via GET /api/forecast/model-comparison.
 */
export async function fetchModelComparison(
  series: string = 'domestic',
  holdout: number = 2,
  timeoutMs: number = 30000
): Promise<HoldoutValidationResult | null> {
  try {
    const res = await fetchWithProxyFallback(`/api/forecast/model-comparison?series=${encodeURIComponent(series)}&holdout=${holdout}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) {
      console.warn(`[API] /api/forecast/model-comparison returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/forecast/model-comparison failed:', err);
    }
    return null;
  }
}

/**
 * Fetches historical multi-series trends & structural break records via GET /api/forecast/historical-trends.
 */
export async function fetchForecastHistoricalTrends(timeoutMs: number = 30000): Promise<ForecastHistoricalTrendsResponse | null> {
  try {
    const res = await fetchWithProxyFallback('/api/forecast/historical-trends', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) {
      console.warn(`[API] /api/forecast/historical-trends returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/forecast/historical-trends failed:', err);
    }
    return null;
  }
}

/**
 * Fetches factual predictive insights via GET /api/forecast/insights.
 */
export async function fetchForecastInsights(timeoutMs: number = 30000): Promise<ForecastInsightsResponse | null> {
  try {
    const res = await fetchWithProxyFallback('/api/forecast/insights', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) {
      console.warn(`[API] /api/forecast/insights returned HTTP ${res.status}`);
      return null;
    }
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/forecast/insights failed:', err);
    }
    return null;
  }
}

// ==============================================================================
// MODULE 4: EXTERNAL API INTEGRATIONS INTERFACES & CLIENTS
// ==============================================================================

export interface ExternalApiResponse<T = any> {
  success: boolean;
  data: T;
  source: string;
  data_status: 'available' | 'not_configured' | 'rate_limited' | 'provider_error' | 'archived_unavailable';
  error: string | null;
  timestamp: string;
}

export interface ProviderStatus {
  name: string;
  is_connected: boolean;
  requires_key: boolean;
  key_configured: boolean;
  status: string;
  latency_ms: number | null;
  endpoint: string;
  attribution: string;
  message: string;
  checked_at: string;
}

export interface ExternalApiStatusData {
  summary: {
    total_providers: number;
    connected_count: number;
    unconfigured_count: number;
    rate_limited_count: number;
  };
  providers: {
    open_meteo: ProviderStatus;
    world_bank: ProviderStatus;
    data_gov: ProviderStatus;
    xkdr_aqi: ProviderStatus;
  };
}

export interface DestinationItem {
  name: string;
  state_or_region: string;
  country: string;
  latitude: number;
  longitude: number;
  elevation: number;
  timezone: string;
  feature_code: string;
}

export interface DestinationSearchData {
  query: string;
  results_count: number;
  source: string;
  destinations: DestinationItem[];
}

export interface DailyForecastItem {
  date: string;
  weather_code: number;
  weather_condition: string;
  temp_max_c: number;
  temp_min_c: number;
  precipitation_probability_pct: number;
  precipitation_sum_mm: number;
  sunrise: string;
  sunset: string;
}

export interface DestinationWeatherData {
  destination: string;
  coordinates: {
    latitude: number;
    longitude: number;
    elevation: number;
  };
  timezone: string;
  current: {
    timestamp?: string;
    time?: string;
    temperature_c: number;
    apparent_temperature_c: number;
    relative_humidity_pct: number;
    wind_speed_kmh: number;
    wind_direction_deg: number;
    precipitation_mm: number;
    weather_code: number;
    weather_condition: string;
    is_day: boolean;
  };
  daily_forecast: DailyForecastItem[];
  forecast_days_count: number;
  attribution: string;
}

export interface WorldBankIndicatorSeries {
  year: number;
  value: number | null;
  formatted: string;
}

export interface WorldBankIndicatorItem {
  code: string;
  name: string;
  category: string;
  available: boolean;
  status: string;
  unit: string;
  latest_observation_year: number | null;
  latest_value: number | null;
  data_points_count: number;
  note: string;
  series: WorldBankIndicatorSeries[];
}

export interface WorldBankData {
  country: string;
  observation_window: {
    start_year: number;
    end_year: number;
  };
  summary: {
    total_indicators_assessed: number;
    available_indicators_count: number;
    unavailable_or_archived_count: number;
    national_gdp_growth_2024: number | null;
    services_employment_share_2024: number | null;
    international_arrivals_latest: number | null;
    international_receipts_usd_latest: number | null;
  };
  indicators: Record<string, WorldBankIndicatorItem>;
  caveats: {
    macro_vs_direct_tourism: string;
    reporting_lag: string;
    zero_imputation_rule: string;
  };
}

export interface GovDataCatalogItem {
  resource_id: string;
  title: string;
  department: string;
  category: string;
  description: string;
  updated_date: string;
  license: string;
}

export interface GovDataPayload {
  configured: boolean;
  resource_id: string;
  resource_title: string;
  records_retrieved: number;
  total_records: number | null;
  offset: number;
  limit: number;
  fields: Array<{ id: string; name: string; type: string }>;
  records: Array<Record<string, any>>;
  catalog: GovDataCatalogItem[];
  attribution: string;
  setup_guide: string;
}

export interface AirQualityStationItem {
  station_id: string;
  station_name: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  operator: string;
  tourist_hub: string;
}

export interface SupportedPollutantItem {
  code: string;
  name: string;
  unit: string;
  national_standard_24hr: number | null;
  description: string;
}

export interface AirQualityStationsData {
  configured: boolean;
  total_stations: number;
  stations: AirQualityStationItem[];
  supported_pollutants: SupportedPollutantItem[];
  attribution: string;
  setup_guide: string;
}

export interface AirQualityMeasurementPoint {
  timestamp?: string;
  collected_at?: string;
  value: number;
  unit?: string;
}

export interface AirQualityMeasurementsData {
  configured: boolean;
  station_id: string;
  station_name: string;
  pollutant?: string | { code: string; name: string; unit: string; description?: string };
  unit?: string;
  record_count?: number;
  measurements_count?: number;
  measurements: AirQualityMeasurementPoint[];
  scientific_caveats: {
    raw_concentration_rule: string;
    composite_aqi_distinction: string;
    no_zero_imputation: string;
    preliminary_notice: string;
  };
  attribution: string;
  setup_guide: string;
}

export interface ExternalOverviewData {
  summary: {
    providers_total: number;
    providers_connected: number;
    providers_unconfigured: number;
  };
  sample_weather?: DestinationWeatherData;
  world_bank_summary?: WorldBankData['summary'];
  air_quality_stations_count?: number;
  data_gov_catalog_count?: number;
}

/**
 * Fetches status probes across all 4 external API providers via GET /api/external/status.
 */
export async function fetchExternalApiStatus(timeoutMs: number = 10000): Promise<ExternalApiResponse<ExternalApiStatusData> | null> {
  try {
    const res = await fetchWithProxyFallback('/api/external/status', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/external/status failed:', err);
    }
    return null;
  }
}

/**
 * Searches Indian tourist destinations using Open-Meteo Geocoding via GET /api/external/destinations/search.
 */
export async function searchDestinations(query: string, limit: number = 5, timeoutMs: number = 8000): Promise<ExternalApiResponse<DestinationSearchData> | null> {
  try {
    const res = await fetchWithProxyFallback(`/api/external/destinations/search?q=${encodeURIComponent(query)}&limit=${limit}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/external/destinations/search failed:', err);
    }
    return null;
  }
}

/**
 * Fetches live weather & 7-day forecast for coordinates via GET /api/external/weather.
 */
export async function fetchDestinationWeather(
  latitude: number,
  longitude: number,
  name: string = 'Destination',
  timezone: string = 'Asia/Kolkata',
  timeoutMs: number = 10000
): Promise<ExternalApiResponse<DestinationWeatherData> | null> {
  try {
    const res = await fetchWithProxyFallback(
      `/api/external/weather?lat=${latitude}&lon=${longitude}&name=${encodeURIComponent(name)}&timezone=${encodeURIComponent(timezone)}`,
      { method: 'GET', headers: { Accept: 'application/json' } },
      timeoutMs
    );
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/external/weather failed:', err);
    }
    return null;
  }
}

/**
 * Fetches World Bank indicators for India via GET /api/external/world-bank.
 */
export async function fetchWorldBankIndicators(
  startYear: number = 2000,
  endYear: number = 2024,
  timeoutMs: number = 15000
): Promise<ExternalApiResponse<WorldBankData> | null> {
  try {
    const res = await fetchWithProxyFallback(
      `/api/external/world-bank?start_year=${startYear}&end_year=${endYear}`,
      { method: 'GET', headers: { Accept: 'application/json' } },
      timeoutMs
    );
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/external/world-bank failed:', err);
    }
    return null;
  }
}

/**
 * Fetches data.gov.in records or catalog via GET /api/external/gov-data.
 */
export async function fetchGovData(
  resourceId?: string,
  limit: number = 10,
  offset: number = 0,
  timeoutMs: number = 10000
): Promise<ExternalApiResponse<GovDataPayload> | null> {
  try {
    const query = resourceId ? `resource_id=${encodeURIComponent(resourceId)}&limit=${limit}&offset=${offset}` : `limit=${limit}&offset=${offset}`;
    const res = await fetchWithProxyFallback(
      `/api/external/gov-data?${query}`,
      { method: 'GET', headers: { Accept: 'application/json' } },
      timeoutMs
    );
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/external/gov-data failed:', err);
    }
    return null;
  }
}

/**
 * Fetches air quality monitoring stations via GET /api/external/air-quality/stations.
 */
export async function fetchAirQualityStations(
  state?: string,
  city?: string,
  timeoutMs: number = 10000
): Promise<ExternalApiResponse<AirQualityStationsData> | null> {
  try {
    const params = new URLSearchParams();
    if (state) params.set('state', state);
    if (city) params.set('city', city);
    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await fetchWithProxyFallback(
      `/api/external/air-quality/stations${qs}`,
      { method: 'GET', headers: { Accept: 'application/json' } },
      timeoutMs
    );
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/external/air-quality/stations failed:', err);
    }
    return null;
  }
}

/**
 * Fetches air quality pollutant measurements via GET /api/external/air-quality/measurements.
 */
export async function fetchAirQualityMeasurements(
  stationId: string = 'site_jaipur_police_comm',
  pollutant: string = 'pm25',
  from?: string,
  to?: string,
  timeoutMs: number = 10000
): Promise<ExternalApiResponse<AirQualityMeasurementsData> | null> {
  try {
    const params = new URLSearchParams({
      station: stationId,
      pollutant,
    });
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    const res = await fetchWithProxyFallback(
      `/api/external/air-quality/measurements?${params.toString()}`,
      { method: 'GET', headers: { Accept: 'application/json' } },
      timeoutMs
    );
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/external/air-quality/measurements failed:', err);
    }
    return null;
  }
}

/**
 * Fetches executive overview of external intelligence via GET /api/external/overview.
 */
export async function fetchExternalOverview(timeoutMs: number = 15000): Promise<ExternalApiResponse<ExternalOverviewData> | null> {
  try {
    const res = await fetchWithProxyFallback('/api/external/overview', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/external/overview failed:', err);
    }
    return null;
  }
}

// ==============================================================================
// MODULE 5: ADVANCED DASHBOARD, DESTINATION COMPARISON & EXPORT CLIENTS
// ==============================================================================

export interface Module5DestinationEntry {
  id: string;
  name: string;
  state_ut: string;
  region: string;
  category: string;
  latitude: number;
  longitude: number;
  aq_station_id: string;
  aq_city_match: string;
  asi_monuments: string[];
  asi_city_note: string;
}

export interface Module5CatalogResponse {
  status: string;
  destinations: Module5DestinationEntry[];
  states_uts: string[];
  regions: string[];
  years: number[];
  months: string[];
  visitor_categories: string[];
  data_sources: string[];
  environmental_indicators: string[];
  provenance: {
    source: string;
    generated_at: string;
  };
}

export interface Module5DestinationComparisonItem {
  matched: boolean;
  id?: string;
  name?: string;
  requested_name?: string;
  error?: string;
  category?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  state_tourism?: {
    available: boolean;
    geographic_scope?: string;
    state_ut?: string;
    region?: string;
    year?: number;
    domestic_visits_2024_million?: number;
    foreign_visits_2024_million?: number;
    domestic_visits_2023_million?: number;
    foreign_visits_2023_million?: number;
    domestic_growth_2024_pct?: number;
    foreign_growth_2024_pct?: number;
    domestic_share_2024_pct?: number;
    foreign_share_2024_pct?: number;
    source_marker?: string | null;
    unit?: string;
    source?: string;
    reason?: string;
  };
  asi_monuments?: {
    available: boolean;
    period: string;
    monuments_count: number;
    domestic_monument_visits_2024_25: number | null;
    foreign_monument_visits_2024_25: number | null;
    records: Array<{
      monument: string;
      category: string;
      rank: number;
      visitors: number;
      share_within_category_pct: number;
      period: string;
    }>;
    unit: string;
    note: string;
    source: string;
  };
  weather?: {
    status: string;
    temperature_c?: number;
    apparent_temperature_c?: number;
    relative_humidity_pct?: number;
    wind_speed_kmh?: number;
    precipitation_mm?: number;
    weather_condition?: string;
    elevation_m?: number;
    forecast_today_max_c?: number | null;
    forecast_today_min_c?: number | null;
    observed_time?: string;
    retrieved_at_utc?: string;
    source?: string;
    error?: string;
  };
  air_quality?: {
    status: string;
    station_id?: string | null;
    station_name?: string | null;
    pollutant?: string;
    unit?: string;
    latest_value?: number | null;
    observations_count?: number;
    observed_at?: string | null;
    retrieved_at_utc?: string;
    source?: string;
    caveat?: string;
    note?: string;
    error?: string;
  };
  infrastructure?: {
    cpcb_stations_in_city: number;
    cpcb_stations_in_state: number;
    compendium_top10_asi_monuments_in_city: number;
    hotel_accommodation_capacity: string;
    carrying_capacity_water_waste: string;
  };
}

export interface Module5ComparisonResponse {
  status: string;
  compared_count: number;
  pollutant_queried: {
    code: string;
    name: string;
    unit: string;
  };
  retrieved_at_utc: string;
  comparability_rules: {
    geographic_scope_rule: string;
    metric_separation_rule: string;
    temporal_separation_rule: string;
  };
  destinations: Module5DestinationComparisonItem[];
}

export interface Module5FilterQuery {
  dataset?: string;
  state?: string;
  destination?: string;
  year?: string;
  month?: string;
  category?: string;
  source?: string;
  env_indicator?: string;
  compare?: string;
  pollutant?: string;
}

/**
 * Fetches filter options & destination registry via GET /api/module5/catalog.
 */
export async function fetchModule5Catalog(timeoutMs: number = 10000): Promise<Module5CatalogResponse | null> {
  try {
    const res = await fetchWithProxyFallback('/api/module5/catalog', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/module5/catalog failed:', err);
    }
    return null;
  }
}

/**
 * Compares selected Indian tourist destinations via GET /api/module5/destination-compare.
 */
export async function fetchDestinationComparison(
  destinations: string[],
  pollutant: string = 'pm25',
  timeoutMs: number = 25000
): Promise<Module5ComparisonResponse | null> {
  try {
    const params = new URLSearchParams({
      destinations: destinations.join(','),
      pollutant,
    });
    const res = await fetchWithProxyFallback(`/api/module5/destination-compare?${params.toString()}`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    }, timeoutMs);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    if ((err as Error)?.name !== 'AbortError') {
      console.warn('[API] /api/module5/destination-compare failed:', err);
    }
    return null;
  }
}

function buildModule5QueryString(filters: Module5FilterQuery): string {
  const params = new URLSearchParams();
  if (filters.dataset) params.set('dataset', filters.dataset);
  if (filters.state) params.set('state', filters.state);
  if (filters.destination) params.set('destination', filters.destination);
  if (filters.year) params.set('year', filters.year);
  if (filters.month) params.set('month', filters.month);
  if (filters.category) params.set('category', filters.category);
  if (filters.source) params.set('source', filters.source);
  if (filters.env_indicator) params.set('env_indicator', filters.env_indicator);
  if (filters.compare) params.set('compare', filters.compare);
  if (filters.pollutant) params.set('pollutant', filters.pollutant);
  return params.toString();
}

/**
 * Downloads filtered CSV dataset directly from R backend GET /api/export/csv.
 */
export async function fetchExportCsvBlob(filters: Module5FilterQuery, timeoutMs: number = 25000): Promise<Blob | null> {
  try {
    const qs = buildModule5QueryString(filters);
    const res = await fetchWithProxyFallback(`/api/export/csv?${qs}`, { method: 'GET' }, timeoutMs);
    if (!res.ok) return null;
    return await res.blob();
  } catch (err) {
    console.warn('[API] /api/export/csv failed:', err);
    return null;
  }
}

/**
 * Downloads multi-sheet native XLSX workbook from R backend GET /api/export/excel.
 */
export async function fetchExportExcelBlob(filters: Module5FilterQuery, timeoutMs: number = 30000): Promise<Blob | null> {
  try {
    const qs = buildModule5QueryString(filters);
    const res = await fetchWithProxyFallback(`/api/export/excel?${qs}`, { method: 'GET' }, timeoutMs);
    if (!res.ok) return null;
    return await res.blob();
  } catch (err) {
    console.warn('[API] /api/export/excel failed:', err);
    return null;
  }
}
