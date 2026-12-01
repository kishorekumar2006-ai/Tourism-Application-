export type YearFilter = 'All' | '2019' | '2020' | '2021' | '2022' | '2023' | '2024';

export interface DestinationRecord {
  id: string;
  name: string;
  state: string;
  category: 'Heritage' | 'Nature & Wildlife' | 'Spiritual' | 'Coastal' | 'Hill Station' | 'Urban & Cultural';
  totalVisitors: number;
  domesticVisitors: number;
  foreignVisitors: number;
  growthRate: number;
  tourismRevenueCr: number; // in Crores INR
  sustainabilityIndex: number; // 0-100
  carbonPerVisitorKg: number;
  waterUsagePerVisitorL: number;
  wastePerVisitorKg: number;
  carryingCapacityDaily: number;
  averageOccupancyRate: number;
}

export interface StateTourismSummary {
  state: string;
  domesticVisits: number;
  foreignVisits: number;
  totalVisits: number;
  revenueGeneratedCr: number;
  employmentLakhs: number;
  sustainabilityScore: number; // out of 100
  topAttractions: string[];
}

export interface YearlyArrivalTrend {
  year: number;
  domesticArrivalsMillion: number;
  foreignArrivalsMillion: number;
  totalArrivalsMillion: number;
  growthRate: number;
  foreignExchangeEarningsCr: number;
}

export interface MonthlyVisitorPattern {
  month: string;
  heritage: number;
  coastal: number;
  hillStation: number;
  spiritual: number;
  averageFootfallIndex: number;
}

export interface EconomicIndicator {
  metric: string;
  value: string;
  numericValue: number;
  change: number; // percentage
  trend: 'up' | 'down';
  description: string;
  unit: string;
}

export interface EnvironmentalMetric {
  category: 'Energy' | 'Water' | 'Waste' | 'Emissions';
  currentValue: number;
  targetValue: number;
  unit: string;
  status: 'optimal' | 'moderate' | 'critical';
  trendPercentage: number;
  historicalTrend: { year: number; value: number }[];
}

export interface ForecastPoint {
  period: string; // e.g. "2024", "2025 (F)", "2026 (F)"
  year: number;
  isForecast: boolean;
  actual?: number;
  arimaForecast?: number;
  arimaLower80?: number;
  arimaUpper80?: number;
  arimaLower95?: number;
  arimaUpper95?: number;
  etsForecast?: number;
  etsLower80?: number;
  etsUpper80?: number;
  ensembleForecast?: number;
}

export interface ForecastAccuracyMetric {
  modelName: string;
  mape: number; // Mean Absolute Percentage Error (%)
  rmse: number; // Root Mean Square Error
  mae: number;  // Mean Absolute Error
  aic: number;  // Akaike Information Criterion
  bic: number;  // Bayesian Information Criterion
  rSquared: number;
  formula: string;
}

export interface DecisionRecommendation {
  id: string;
  category: 'Capacity' | 'Dispersal' | 'Sustainability' | 'Infrastructure';
  priority: 'High' | 'Medium' | 'Low';
  destinationOrState: string;
  issue: string;
  actionRecommendation: string;
  projectedImpact: string;
  sdgGoal: 'SDG 8' | 'SDG 11' | 'SDG 12';
}

export interface DatasetPreviewRow {
  id: number;
  state: string;
  destination: string;
  year: number;
  month: string;
  domesticCount: number;
  foreignCount: number;
  totalRevenueINR: number;
  energyKwh: number;
  waterKiloLiters: number;
  wasteTons: number;
  ghgTonsCO2e: number;
}

export interface CsvColumnDefinition {
  columnName: string;
  dataType: string;
  required: boolean;
  rVariableType: string;
  description: string;
  sampleValue: string;
}
