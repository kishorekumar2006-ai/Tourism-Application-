import React from 'react';
import {
  Compass,
  BarChart3,
  TrendingUp,
  Leaf,
  Code2,
  Award,
  Sparkles,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { Card, CardHeader, CardContent } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { SDG_DETAILS } from '../constants/academic';

export const About: React.FC = () => {
  const techStack = [
    { category: 'Frontend UI/UX', items: ['React 19', 'TypeScript', 'Tailwind CSS', 'Vite', 'Recharts', 'jsPDF + AutoTable'] },
    { category: 'External Live APIs', items: ['Open-Meteo Weather', 'World Bank WDI', 'data.gov.in OGD', 'XKDR Forum AQI'] },
    { category: 'R Statistical Backend', items: ['R v4.6.2 (Operational)', 'Plumber REST API', 'forecast / dplyr / readr', 'writexl / httr'] },
    { category: 'Design Architecture', items: ['Emerald Glassmorphism', '39 REST Endpoints', 'Provenance & Gap Audits', 'WCAG Compliant'] },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl glass-panel text-white p-6 sm:p-10 shadow-glass border border-mintAccent/25">
        <div className="relative z-10 max-w-3xl space-y-3.5">
          <Badge variant="emerald" size="sm" icon={<Sparkles className="w-3.5 h-3.5 text-mintAccent" />}>
            R Programming Capstone Project
          </Badge>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
            TourismR — Sustainable Tourism Impact & Visitor Pattern Analytics System
          </h1>

          <p className="text-sm sm:text-base text-mintAccent/90 leading-relaxed">
            An academic analytics platform developed to study spatio-temporal visitor patterns, tourism economic indicators, and ecological sustainability parameters across Indian destinations.
          </p>
        </div>

        {/* Ambient radial glow */}
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
      </div>

      {/* Problem Statement & Project Objectives (Free of invented claims) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Problem Statement */}
        <Card className="p-6">
          <div className="flex items-center gap-2 text-rose-300 font-bold text-xs uppercase tracking-wider mb-2.5">
            <Target className="w-4 h-4 text-rose-400" /> Problem Statement
          </div>
          <h3 className="text-lg font-bold text-white mb-3">
            Balancing Visitor Footfalls and Carrying Capacity in India
          </h3>
          <div className="text-xs sm:text-sm text-white/85 leading-relaxed space-y-3">
            <p>
              Tourism plays a vital role in regional economic growth, cultural exchange, and employment across Indian states. However, tourist flows frequently display high geographical and temporal concentration around prominent heritage sites, hill stations, and coastal corridors.
            </p>
            <p>
              Without unified data analytics and predictive modeling tools, destination managers and policymakers face challenges in monitoring carrying capacity thresholds, mitigating resource stress (such as municipal water draw, energy demand, and solid waste), and promoting balanced dispersal to emerging cultural destinations.
            </p>
          </div>
        </Card>

        {/* Project Objectives */}
        <Card className="p-6">
          <div className="flex items-center gap-2 text-mintAccent font-bold text-xs uppercase tracking-wider mb-2.5">
            <Award className="w-4 h-4 text-mintAccent" /> Key Capstone Objectives
          </div>
          <h3 className="text-lg font-bold text-white mb-3">
            Data-Driven Analysis & Sustainable Modeling
          </h3>
          <ul className="text-xs sm:text-sm text-white/85 space-y-2.5">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-mintAccent mt-2 shrink-0" />
              <span><strong>Spatio-Temporal Analysis:</strong> Analyze historical tourist flow patterns across domestic and international categories across Indian states.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-mintAccent mt-2 shrink-0" />
              <span><strong>Economic Valuation:</strong> Synthesize tourism expenditure indicators, foreign exchange earnings, and employment relationships.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-mintAccent mt-2 shrink-0" />
              <span><strong>Ecological Monitoring:</strong> Benchmark per-visitor resource footprints (energy, water, waste, and carbon) to support sustainable tourism policies.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-mintAccent mt-2 shrink-0" />
              <span><strong>Predictive Modeling:</strong> Formulate time-series forecasting models (SARIMA and ETS) to project future visitor volumes and guide capacity planning.</span>
            </li>
          </ul>
        </Card>
      </div>

      {/* The 3 Core Analytical Domains (No Module 1/2/3 prefix) */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4">
          Core Analytical Domains
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card hoverEffect className="p-5 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-forest-900/80 text-mintAccent flex items-center justify-center mb-3 border border-mintAccent/30 shadow-glass">
                <BarChart3 className="w-5 h-5" />
              </div>
              <Badge variant="emerald" size="sm" className="mb-2">
                Domain 1
              </Badge>
              <h4 className="text-base font-bold text-white">
                Visitor Patterns
              </h4>
              <p className="text-xs text-mintAccent/80 mt-2 leading-relaxed">
                Evaluates multi-year arrivals across domestic and foreign visitor streams, destination categories (heritage, coastal, spiritual, hill station), and seasonal cycles.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-mintAccent/15 text-[11px] text-white/70">
              R implementation: <code>dplyr</code>, <code>readr</code>, <code>visitor_analysis.R</code>
            </div>
          </Card>

          <Card hoverEffect className="p-5 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-forest-900/80 text-teal-300 flex items-center justify-center mb-3 border border-teal-400/30 shadow-glass">
                <Leaf className="w-5 h-5" />
              </div>
              <Badge variant="navy" size="sm" className="mb-2">
                Domain 2
              </Badge>
              <h4 className="text-base font-bold text-white">
                Economic & Sustainability
              </h4>
              <p className="text-xs text-mintAccent/80 mt-2 leading-relaxed">
                Connects economic yield (revenues, job creation, MSME development) with environmental footprint metrics (energy, water, waste, and carbon accounting).
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-mintAccent/15 text-[11px] text-white/70">
              R implementation: <code>sustainability_analysis.R</code>, TSA + SEEA audit
            </div>
          </Card>

          <Card hoverEffect className="p-5 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-forest-900/80 text-sky-300 flex items-center justify-center mb-3 border border-sky-400/30 shadow-glass">
                <TrendingUp className="w-5 h-5" />
              </div>
              <Badge variant="emerald" size="sm" className="mb-2">
                Domain 3
              </Badge>
              <h4 className="text-base font-bold text-white">
                Tourism Forecasting & DSS
              </h4>
              <p className="text-xs text-mintAccent/80 mt-2 leading-relaxed">
                Provides forward horizon time-series projections coupled with a decision support framework for time-slot rationing, dispersal loops, and green transit.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-mintAccent/15 text-[11px] text-white/70">
              R implementation: <code>forecast::auto.arima</code>, <code>forecast::ets</code>
            </div>
          </Card>
        </div>
      </div>

      {/* SDG Alignment Section */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4">
          United Nations Sustainable Development Goals (SDG) Alignment
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SDG_DETAILS.map((sdg) => (
            <Card key={sdg.goalNumber} className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <Badge
                  variant={
                    sdg.goalNumber === 8 ? 'sdg8' : sdg.goalNumber === 11 ? 'sdg11' : 'sdg12'
                  }
                  size="md"
                >
                  {sdg.code}
                </Badge>
                <span
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white font-black text-sm shadow-glass border border-white/20"
                  style={{ backgroundColor: sdg.colorHex }}
                >
                  {sdg.goalNumber}
                </span>
              </div>

              <h4 className="text-sm font-bold text-white">{sdg.title}</h4>
              <p className="text-xs text-mintAccent/80 leading-relaxed">{sdg.subtitle}</p>

              <div className="p-3 rounded-xl bg-forest-900/60 border border-mintAccent/20 text-xs">
                <p className="font-semibold text-white mb-1">Target Addressed:</p>
                <p className="text-mintAccent/90 italic">{sdg.target}</p>
              </div>

              <div className="pt-2 text-xs font-bold text-mintAccent">
                TourismR Relevance: {sdg.tourismMetric}
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Technologies & Architectural Scope */}
      <Card className="p-6">
        <h3 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Code2 className="w-5 h-5 text-mintAccent" /> Technology Stack & R Integration Scope
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {techStack.map((stack, idx) => (
            <div key={idx} className="p-4 rounded-xl bg-forest-900/50 border border-mintAccent/20">
              <span className="text-[11px] font-bold uppercase tracking-wider text-mintAccent block mb-2">
                {stack.category}
              </span>
              <ul className="space-y-1.5 text-xs text-white/90 font-medium">
                {stack.items.map((item, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-mintAccent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 p-4 rounded-xl bg-forest-900/60 border border-mintAccent/25 text-xs text-white/90 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-mintAccent shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>Live System Status:</strong> All five TourismR modules are fully operational and powered by empirical India Tourism Data Compendium 2025 tables, R 4.6.2 statistical models, four live external intelligence APIs, and downloadable CSV, Excel, PNG, and PDF reporting engines.
          </p>
        </div>
      </Card>
    </div>
  );
};
