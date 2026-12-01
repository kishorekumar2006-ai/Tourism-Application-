import React, { useState, useEffect } from 'react';
import {
  Users,
  Compass,
  Globe2,
  Wallet,
  Briefcase,
  TrendingUp,
  MapPin,
  Leaf,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  Landmark,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { KpiCard } from '../components/dashboard/KpiCard';
import { SdgCard } from '../components/dashboard/SdgBadge';
import { Card, CardHeader, CardContent } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Skeleton } from '../components/common/Skeleton';
import { AnnualArrivalsChart } from '../components/charts/AnnualArrivalsChart';
import { TopDestinationsChart } from '../components/charts/TopDestinationsChart';
import { StateDistributionChart } from '../components/charts/StateDistributionChart';
import { SDG_DETAILS } from '../constants/academic';
import {
  fetchVisitorOverview,
  fetchAnnualVisitorTrends,
  fetchStateVisitorAnalysis,
  fetchMonumentAnalysis,
  fetchImpactOverview,
  fetchEnvironmentalStatus,
  VisitorOverviewResponse,
  AnnualVisitorTrendItem,
  StateVisitorItem,
  MonumentRankingItem,
  ImpactOverviewResponse,
  EnvironmentalStatusResponse,
} from '../services/api';

export const Overview: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [visitorOverview, setVisitorOverview] = useState<VisitorOverviewResponse | null>(null);
  const [impactOverview, setImpactOverview] = useState<ImpactOverviewResponse | null>(null);
  const [annualTrends, setAnnualTrends] = useState<AnnualVisitorTrendItem[]>([]);
  const [stateData, setStateData] = useState<StateVisitorItem[]>([]);
  const [monuments, setMonuments] = useState<MonumentRankingItem[]>([]);
  const [envStatus, setEnvStatus] = useState<EnvironmentalStatusResponse | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [vOv, iOv, aTr, stRes, monRes, envRes] = await Promise.all([
        fetchVisitorOverview(),
        fetchImpactOverview(),
        fetchAnnualVisitorTrends(),
        fetchStateVisitorAnalysis(),
        fetchMonumentAnalysis(),
        fetchEnvironmentalStatus(),
      ]);

      if (vOv) setVisitorOverview(vOv);
      if (iOv) setImpactOverview(iOv);
      if (aTr?.series) setAnnualTrends(aTr.series);
      if (stRes?.states) setStateData(stRes.states);
      if (monRes?.top_10_domestic) setMonuments(monRes.top_10_domestic);
      if (envRes) setEnvStatus(envRes);

      if (!vOv && !iOv) {
        throw new Error('R Plumber backend could not be reached. Ensure R Plumber is running on port 8000.');
      }
    } catch (err) {
      console.error('Error fetching Overview analytics:', err);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Hero Welcome Header in Dark Emerald Glassmorphism */}
      <div className="relative overflow-hidden rounded-3xl glass-panel p-6 sm:p-8 lg:p-10 shadow-glass border border-mintAccent/25">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald" size="md" icon={<Sparkles className="w-3.5 h-3.5 text-mintAccent" />}>
              Empirical Tourism Analytics Platform
            </Badge>
            <span className="text-xs text-mintAccent/80 font-medium">
              R Programming Capstone • India Tourism Data Compendium 2025
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Discover Tourism. Measure Impact. Build Sustainability.
          </h1>

          <p className="text-sm sm:text-base text-mintAccent/90 leading-relaxed max-w-2xl">
            An empirical analytical platform delivering rigorous spatio-temporal visitor patterns, macroeconomic satellite accounts, and statistical time-series forecasting across India.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3.5">
            <Link to="/visitor-analysis">
              <Button variant="primary" size="md" icon={<ArrowRight className="w-4 h-4" />} iconPosition="right">
                Explore Visitor Patterns
              </Button>
            </Link>
            <Link to="/sustainability">
              <Button variant="outline" size="md" className="bg-forest-900/60 hover:bg-forest-900/90 text-white border-mintAccent/30">
                Economic & Sustainability Impact
              </Button>
            </Link>
            <Link to="/forecasting">
              <Button variant="outline" size="md" className="bg-forest-900/60 hover:bg-forest-900/90 text-white border-mintAccent/30">
                Predictive Forecasting (2025–2027)
              </Button>
            </Link>
          </div>
        </div>

        {/* Ambient emerald radial glow */}
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
      </div>

      {/* Backend Offline Banner if Error */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <p className="font-bold text-white">R Analytics Engine Offline or Unreachable</p>
              <p className="text-rose-300/90">{error}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={loadData} icon={<RefreshCw className="w-3.5 h-3.5" />}>
            Retry
          </Button>
        </div>
      )}

      {/* 5 Primary Verified National KPI Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
              National Key Performance Indicators (2024 Verified Baseline)
            </h2>
            <p className="text-xs text-mintAccent/80">
              Official empirical metrics curated from India Tourism Data Compendium 2025 (Ministry of Tourism, Government of India)
            </p>
          </div>
          <Badge variant="emerald" size="sm" icon={<ShieldCheck className="w-3 h-3 text-emerald-400" />}>
            Compendium Verified
          </Badge>
        </div>

        {loading && !visitorOverview ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="glass-panel p-5 rounded-2xl border border-white/10 space-y-3">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-36" />
                <Skeleton className="h-3 w-20" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <KpiCard
              title="Domestic Tourist Visits"
              metric={visitorOverview?.dtv?.formatted_value ?? '2.95 Billion'}
              unit="Visits"
              change={visitorOverview?.dtv?.growth_pct ?? 17.51}
              changeLabel="vs 2023 YoY"
              icon={<Compass className="w-5 h-5 text-emerald-400" />}
              subtitle="Across 36 States & UTs (Table 4.1.1)"
            />

            <KpiCard
              title="Foreign Tourist Visits"
              metric={visitorOverview?.ftv?.formatted_value ?? '20.94 Million'}
              unit="Visits"
              change={visitorOverview?.ftv?.growth_pct ?? 8.84}
              changeLabel="vs 2023 YoY"
              icon={<Globe2 className="w-5 h-5 text-teal-300" />}
              subtitle="State destination visits (Table 4.1.1)"
            />

            <KpiCard
              title="Foreign Tourist Arrivals"
              metric={visitorOverview?.fta?.formatted_value ?? '9.95 Million'}
              unit="Arrivals"
              change={visitorOverview?.fta?.growth_pct ?? 4.52}
              changeLabel="vs 2023 YoY"
              icon={<Users className="w-5 h-5 text-sky-400" />}
              subtitle="Immigration port arrivals (Table 2.1.1)"
            />

            <KpiCard
              title="Foreign Exchange Earnings"
              metric={impactOverview?.metrics?.fee_inr?.formatted_value ?? '₹2,93,033 Cr'}
              unit="INR"
              change={impactOverview?.metrics?.fee_inr?.growth_pct ?? 10.14}
              changeLabel="vs 2023 YoY"
              icon={<Wallet className="w-5 h-5 text-amber-300" />}
              subtitle={`${impactOverview?.metrics?.fee_usd?.formatted_value ?? '$35,016 Million'} USD (Table 2.9.1)`}
            />

            <KpiCard
              title="Tourism Employment"
              metric={impactOverview?.metrics?.tourism_employment ? `${impactOverview.metrics.tourism_employment.total_jobs_million} Million` : '84.63 Million'}
              unit="Jobs"
              change={impactOverview?.metrics?.tourism_employment?.total_share_pct ?? 13.34}
              changeLabel="of national workforce"
              icon={<Briefcase className="w-5 h-5 text-emerald-300" />}
              subtitle="Direct + Indirect (Table 7.4.2)"
            />
          </div>
        )}
      </div>

      {/* Main Glass Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Annual Tourist Arrival Trends */}
        <Card>
          <CardHeader
            title="Annual Longitudinal Tourism Trends (2011–2024)"
            subtitle="Domestic visits (DTV), foreign visits (FTV), and immigration arrivals (FTA)"
            icon={<TrendingUp className="w-4 h-4 text-emerald-400" />}
            action={
              <Link to="/visitor-analysis">
                <Button variant="ghost" size="sm" className="text-xs text-mintAccent hover:text-white">
                  Visitor Details &rarr;
                </Button>
              </Link>
            }
          />
          <CardContent>
            <AnnualArrivalsChart data={annualTrends} height={300} />
          </CardContent>
        </Card>

        {/* Chart 2: Top ASI Heritage Monuments */}
        <Card>
          <CardHeader
            title="Top Centrally Protected ASI Monuments"
            subtitle="Empirical ticketed domestic and foreign footfalls (Table 4.2.1)"
            icon={<Landmark className="w-4 h-4 text-sky-400" />}
            action={
              <Badge variant="emerald" size="sm">
                Top 8 Monuments
              </Badge>
            }
          />
          <CardContent>
            <TopDestinationsChart data={monuments} height={300} />
          </CardContent>
        </Card>

        {/* Chart 3: State-wise Tourism Distribution */}
        <Card>
          <CardHeader
            title="State-wise Tourism Distribution (2024)"
            subtitle="Top Indian states by domestic and foreign tourist visits (Table 4.1.2)"
            icon={<Compass className="w-4 h-4 text-teal-400" />}
            action={
              <Link to="/visitor-analysis">
                <Button variant="ghost" size="sm" className="text-xs text-mintAccent hover:text-white">
                  All 36 States &rarr;
                </Button>
              </Link>
            }
          />
          <CardContent>
            <StateDistributionChart data={stateData} height={300} />
          </CardContent>
        </Card>

        {/* Chart 4: Environmental Data-Readiness Summary */}
        <Card>
          <CardHeader
            title="Environmental Data Availability Status"
            subtitle="UNWTO SF-MST & SEEA-TSA data-readiness audit (Table 12)"
            icon={<Leaf className="w-4 h-4 text-emerald-400" />}
            action={
              <Link to="/sustainability">
                <Button variant="ghost" size="sm" className="text-xs text-mintAccent hover:text-white">
                  Diagnostic Details &rarr;
                </Button>
              </Link>
            }
          />
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-forest-900/60 border border-mintAccent/20 flex items-center justify-between">
                <div>
                  <span className="text-xs text-mintAccent/80 font-medium">Data-Readiness Diagnostic</span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-2xl font-extrabold text-amber-300">
                      {envStatus?.available_count ?? 0} / {envStatus?.total_indicators_assessed ?? 4}
                    </span>
                    <span className="text-xs text-mintAccent/70">Categories Measured</span>
                    <Badge variant="amber" size="sm">Telemetry Required</Badge>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs text-mintAccent/80 font-medium">Data Gap Protocols</span>
                  <p className="text-sm font-bold text-white mt-0.5">Active (No Synthetic Data)</p>
                </div>
              </div>

              {/* Four Categories Status */}
              <div className="space-y-2.5 text-xs">
                <div className="p-2.5 rounded-lg bg-forest-deep/60 border border-white/5 flex items-center justify-between">
                  <span className="font-semibold text-white">1. Energy Consumption</span>
                  <Badge variant="rose" size="sm">Not Available in Compendium</Badge>
                </div>

                <div className="p-2.5 rounded-lg bg-forest-deep/60 border border-white/5 flex items-center justify-between">
                  <span className="font-semibold text-white">2. Water Withdrawal & Consumption</span>
                  <Badge variant="rose" size="sm">Not Available in Compendium</Badge>
                </div>

                <div className="p-2.5 rounded-lg bg-forest-deep/60 border border-white/5 flex items-center justify-between">
                  <span className="font-semibold text-white">3. Municipal Solid Waste Generation</span>
                  <Badge variant="rose" size="sm">Not Available in Compendium</Badge>
                </div>

                <div className="p-2.5 rounded-lg bg-forest-deep/60 border border-white/5 flex items-center justify-between">
                  <span className="font-semibold text-white">4. Greenhouse Gas (GHG) Emissions</span>
                  <Badge variant="rose" size="sm">Not Available in Compendium</Badge>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/25 text-[11px] text-amber-200/90 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p>
                  Official compendium publication lacks operational telemetry for per-visitor utility consumption. In adherence to research ethics, synthetic metrics are strictly excluded.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Highlights & Top-performing Monuments Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Empirical Macroeconomic & Visitor Observations"
            subtitle="Verified statistical findings derived from official Ministry of Tourism records"
            icon={<Sparkles className="w-4 h-4 text-mintAccent" />}
          />
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-mintAccent/20 bg-forest-900/50">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs uppercase tracking-wider mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Domestic Tourism Surge
                </div>
                <p className="text-xs text-white/85 leading-relaxed">
                  Domestic Tourist Visits expanded to 2.95 Billion in 2024 (+17.51% YoY), with Uttar Pradesh leading national visits at 646.8 Million (21.94% share).
                </p>
              </div>

              <div className="p-4 rounded-xl border border-mintAccent/20 bg-forest-900/50">
                <div className="flex items-center gap-2 text-sky-300 font-bold text-xs uppercase tracking-wider mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-400" /> Foreign Visits Recovery
                </div>
                <p className="text-xs text-white/85 leading-relaxed">
                  Foreign Tourist Visits reached 20.94 Million (+8.84% YoY). Maharashtra (3.70M) and West Bengal (3.48M) hosted the largest international shares.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-mintAccent/20 bg-forest-900/50">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-amber-400" /> Foreign Exchange Surge
                </div>
                <p className="text-xs text-white/85 leading-relaxed">
                  Foreign Exchange Earnings reached an all-time record of ₹2,93,033 Crore ($35,016 Million) in 2024, demonstrating +358% surge over the 2021 pandemic trough.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-mintAccent/20 bg-forest-900/50">
                <div className="flex items-center gap-2 text-teal-300 font-bold text-xs uppercase tracking-wider mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-400" /> Vital Employment Engine
                </div>
                <p className="text-xs text-white/85 leading-relaxed">
                  Direct and indirect tourism livelihoods supported 84.63 Million jobs in 2023-24, representing 13.34% of total national employment (1 in every 7.5 Indian jobs).
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Top Centrally Protected Monuments Table */}
        <Card>
          <CardHeader
            title="Top ASI Heritage Footfalls"
            subtitle="Verified ticketed visits (2024)"
            icon={<Landmark className="w-4 h-4 text-mintAccent" />}
          />
          <CardContent className="p-0">
            <div className="divide-y divide-mintAccent/15">
              {(monuments.slice(0, 5)).map((mon) => (
                <div key={mon.monument} className="p-3.5 flex items-center justify-between hover:bg-forest-900/40 transition-colors">
                  <div className="min-w-0 pr-2">
                    <p className="text-xs font-bold text-white truncate">#{mon.rank} {mon.monument}</p>
                    <p className="text-[11px] text-mintAccent/70 truncate">Table 4.2.1</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-black text-white">
                      {(mon.visitors / 1e6).toFixed(2)}M visits
                    </p>
                    <span className="text-[10px] font-bold text-emerald-400">
                      {mon.share_pct}% share
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SDG Contribution Section */}
      <div>
        <div className="mb-4">
          <h2 className="text-base sm:text-lg font-bold text-white">
            United Nations Sustainable Development Goals (SDG) Alignment
          </h2>
          <p className="text-xs text-mintAccent/80">
            Empirical framework mapping Ministry of Tourism metrics to UN 2030 sustainability objectives
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SDG_DETAILS.map((sdg) => (
            <SdgCard
              key={sdg.goalNumber}
              goalNumber={sdg.goalNumber}
              title={sdg.title}
              subtitle={sdg.subtitle}
              targetText={sdg.target}
              metricHighlight={sdg.tourismMetric}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
