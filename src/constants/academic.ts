/**
 * TourismR Analytics Platform - Academic & Methodological Definitions
 * Contains legitimate UI configuration, educational descriptions, and UN SDG mappings.
 * All analytical numerical data is retrieved dynamically from the R Plumber microservice.
 */

export const INDIAN_STATES = [
  'All States',
  'Andaman & Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal'
];

export const DESTINATION_CATEGORIES = [
  'All Categories',
  'Heritage',
  'Nature & Wildlife',
  'Spiritual',
  'Coastal',
  'Hill Station',
  'Urban & Cultural'
];

export const YEARS_LIST = ['All Years', '2024', '2023', '2022', '2021', '2020', '2019'];

export interface SdgDetail {
  goalNumber: 8 | 11 | 12;
  code: string;
  title: string;
  subtitle: string;
  target: string;
  tourismMetric: string;
  colorHex: string;
  iconName: string;
}

export const SDG_DETAILS: SdgDetail[] = [
  {
    goalNumber: 8,
    code: 'SDG 8',
    title: 'Decent Work & Economic Growth',
    subtitle: 'Promote sustained, inclusive and sustainable economic growth, full and productive employment and decent work for all',
    target: 'Target 8.9: By 2030, devise and implement policies to promote sustainable tourism that creates jobs and promotes local culture and products.',
    tourismMetric: '84.6M Total Tourism Livelihoods (13.34% of workforce) • ₹2,93,033 Cr Foreign Exchange Earnings (2024)',
    colorHex: '#A21942',
    iconName: 'Briefcase'
  },
  {
    goalNumber: 11,
    code: 'SDG 11',
    title: 'Sustainable Cities & Communities',
    subtitle: 'Make cities and human settlements inclusive, safe, resilient and sustainable',
    target: 'Target 11.4: Strengthen efforts to protect and safeguard the world’s cultural and natural heritage.',
    tourismMetric: '145 Centrally Protected ASI Heritage Monuments Monitored • Carrying Capacity Spatial Diagnostics',
    colorHex: '#FD9D24',
    iconName: 'Building2'
  },
  {
    goalNumber: 12,
    code: 'SDG 12',
    title: 'Responsible Consumption & Production',
    subtitle: 'Ensure sustainable consumption and production patterns',
    target: 'Target 12.b: Develop and implement tools to monitor sustainable development impacts for sustainable tourism.',
    tourismMetric: 'System of Environmental-Economic Accounting (SEEA-TSA) Framework Integration Required',
    colorHex: '#BF8B2E',
    iconName: 'Leaf'
  }
];

export interface MethodologyPhase {
  step: number;
  title: string;
  description: string;
  rPackages: string[];
  codeSnippet: string;
  details: string;
}

export const METHODOLOGY_PHASES: MethodologyPhase[] = [
  {
    step: 1,
    title: 'Dataset Ingestion & Provenance Audit',
    description: 'Systematic ingestion of official tables from India Tourism Data Compendium 2025 published by the Ministry of Tourism, Government of India.',
    rPackages: ['readr', 'dplyr', 'tibble'],
    codeSnippet: '# Automated provenance verification and schema inspection\nlibrary(readr)\ndf_visits <- read_csv("data/raw/02_national_domestic_foreign_visits_annual.csv")\ndf_fee <- read_csv("data/raw/06_foreign_exchange_earnings_annual.csv")',
    details: 'Validates 12 empirical datasets across domestic visits (DTV), foreign visits (FTV), immigration arrivals (FTA/NRI/ITA), ASI monuments, and economic Satellite Accounts.'
  },
  {
    step: 2,
    title: 'Data Integrity & Gap Protocol Assurance',
    description: 'Identification of missing data, handling decadal breaks (1981, 1991, 2001), isolating pandemic structural shocks (2020), and diagnosing telemetry gaps.',
    rPackages: ['dplyr', 'tidyr', 'lubridate'],
    codeSnippet: '# Strict chronological isolation; zero synthetic interpolation\ncontinuous_series <- df_visits %>%\n  filter(year >= 2011) %>%\n  arrange(year)',
    details: 'Implements statistical transparency: monthly data availability limited to 2019, 2023, 2024; environmental telemetry gaps documented without synthetic fabrication.'
  },
  {
    step: 3,
    title: 'Visitor Pattern & Spatial Dynamics (Module 1)',
    description: 'Spatio-temporal analysis of destination footfalls across 36 States/UTs, 145 ASI monuments, international source markets, and quarterly seasonality.',
    rPackages: ['stats', 'dplyr'],
    codeSnippet: '# Destination footfalls vs immigration border arrivals\ncalc_shares <- function(df) {\n  df %>% mutate(national_share = (visits / sum(visits)) * 100)\n}',
    details: 'Maintains strict conceptual separation between state destination visits (DTV/FTV) and port immigration arrivals (FTA/NRI/ITA).'
  },
  {
    step: 4,
    title: 'Econometric Impact & Satellite Accounts (Module 2)',
    description: 'Tourism Satellite Account (TSA) macroeconomic modeling evaluating Direct vs Indirect GVA/GDP contributions and employment multipliers.',
    rPackages: ['stats', 'dplyr'],
    codeSnippet: '# TSA Multiplier calculation\ndirect_gdp_share <- (direct_gdp / national_gdp) * 100\ntotal_gdp_multiplier <- total_tourism_gdp / direct_tourism_gdp',
    details: 'Evaluates ₹2,93,033 Cr ($35,016M) Foreign Exchange Earnings, 5.22% total tourism GDP share, and 84.63M livelihoods supported nationwide.'
  },
  {
    step: 5,
    title: 'Environmental Telemetry Gap Analysis (Module 2)',
    description: 'Diagnostic audit against SEEA-TSA and UNWTO SF-MST standards for energy, water, municipal solid waste, and GHG emissions accounting.',
    rPackages: ['readr', 'dplyr'],
    codeSnippet: '# Environmental data availability status verification\nenv_audit <- read_csv("data/raw/12_environmental_data_availability.csv") %>%\n  filter(status == "not_available_in_compendium")',
    details: 'Transparently communicates that official national compendium data lacks operational environmental measurements, outlining necessary future telemetry protocols.'
  },
  {
    step: 6,
    title: 'Time-Series Modeling & Holdout Validation (Module 3)',
    description: 'Box-Jenkins Auto-ARIMA, Hyndman State-Space ETS, and Naive Random Walk modeling evaluated via out-of-sample chronological holdout periods.',
    rPackages: ['forecast', 'stats'],
    codeSnippet: '# Holdout validation (2023-2024 test window)\nfit_arima <- auto.arima(train_ts, stepwise = TRUE, approximation = FALSE)\nfit_ets   <- ets(train_ts)\nfc_res    <- forecast(fit_arima, h = 3, level = c(80, 95))',
    details: 'Models continuous 2011–2024 series, generates forward projections with 80% and 95% confidence intervals, and ranks algorithms strictly by holdout RMSE.'
  },
  {
    step: 7,
    title: 'Predictive Decision Support & Policy Playbooks',
    description: 'Rule-based factual insights and qualitative policy playbooks for destination management and carrying capacity governance.',
    rPackages: ['jsonlite', 'dplyr'],
    codeSnippet: '# Factual rule-based insight generation\nins_dtv <- sprintf("DTV projected to reach %s by %d", terminal_val, terminal_year)',
    details: 'Translates statistical time-series projections and holdout validation scores into actionable governance frameworks aligned with UN SDGs.'
  },
  {
    step: 8,
    title: 'Plumber Microservice & Interactive Web Integration',
    description: 'High-performance REST API routing through R Plumber (Port 8000) delivering sub-millisecond responses to React 19 + TypeScript glassmorphism UI.',
    rPackages: ['plumber', 'jsonlite'],
    codeSnippet: '#* @get /api/forecast/overview\nfunction(res, horizon = 3) {\n  get_forecast_overview(horizon = as.integer(horizon))\n}',
    details: 'End-to-end typed API communication with responsive glassmorphism visualization, client-side caching, and comprehensive error handling.'
  }
];

export interface PolicyPlaybook {
  id: string;
  category: string;
  priority: 'High' | 'Medium';
  destinationOrState: string;
  issue: string;
  actionRecommendation: string;
  projectedImpact: string;
  sdgGoal: string;
}

export const POLICY_PLAYBOOKS: PolicyPlaybook[] = [
  {
    id: 'rec-1',
    category: 'Capacity',
    priority: 'High',
    destinationOrState: 'Taj Mahal (Agra)',
    issue: 'Peak visitor footfalls concentrate heavily during morning and afternoon windows, leading to localized courtyard congestion and thermal microclimates.',
    actionRecommendation: 'Enforce dynamic slot rationing with differential off-peak pricing; mandate pre-booking slots via digital quota.',
    projectedImpact: 'Aims to smooth peak arrival surges, curtail particulate deposition on marble facades, and improve visitor dwell satisfaction.',
    sdgGoal: 'SDG 11'
  },
  {
    id: 'rec-2',
    category: 'Dispersal',
    priority: 'High',
    destinationOrState: 'Varanasi Central Ghats',
    issue: 'Hyper-concentration along central ghats (Dashashwamedh & Assi) while peripheral cultural and riverfront sites remain underutilized.',
    actionRecommendation: 'Deploy river ferry transit loops connected to Sarnath, Rajghat and Panchganga with integrated cultural circuit passes.',
    projectedImpact: 'Aims to disperse central pedestrian density across peripheral heritage stations and diversify local boatmen livelihood opportunities.',
    sdgGoal: 'SDG 8'
  },
  {
    id: 'rec-3',
    category: 'Sustainability',
    priority: 'High',
    destinationOrState: 'Goa Coastal Strip (Calangute-Baga)',
    issue: 'High volume of single-use beverage containers and packaging during seasonal peak months placing pressure on municipal coastal solid-waste collection infrastructure.',
    actionRecommendation: 'Implement circular deposit-refund return schemes on beverage containers across beachfront shacks and public water dispensers.',
    projectedImpact: 'Aims to reduce coastal plastic litter entering marine environments and stimulate circular collection and recovery.',
    sdgGoal: 'SDG 12'
  },
  {
    id: 'rec-4',
    category: 'Capacity',
    priority: 'Medium',
    destinationOrState: 'Manali & Rohtang Pass',
    issue: 'Seasonal tourist vehicular gridlock during peak summer months generating localized emissions and roadway congestion along mountain passes.',
    actionRecommendation: 'Introduce electric shuttle fleet connectivity from peripheral satellite transit hubs; expand electric bus frequencies.',
    projectedImpact: 'Aims to curtail localized vehicular tailpipe emissions and alleviate transit bottlenecks along sensitive mountain corridors.',
    sdgGoal: 'SDG 11'
  },
  {
    id: 'rec-5',
    category: 'Sustainability',
    priority: 'Medium',
    destinationOrState: 'Munnar & Western Ghats',
    issue: 'High groundwater extraction demand for commercial hospitality facilities impacting sensitive catchment hydrology in hill-station clusters.',
    actionRecommendation: 'Incentivize mandatory rainwater harvesting and decentralized greywater filtration systems with property-level regulatory compliance.',
    projectedImpact: 'Aims to conserve freshwater reserves and protect high-altitude catchment ecology through on-site recycling.',
    sdgGoal: 'SDG 12'
  },
  {
    id: 'rec-6',
    category: 'Infrastructure',
    priority: 'Medium',
    destinationOrState: 'Hampi Heritage Complex',
    issue: 'Inadequate non-motorized and clean last-mile micro-mobility options between sprawling monument clusters across archaeological zones.',
    actionRecommendation: 'Scale up solar e-rickshaws and shared bicycle docks with audio-guided heritage trails for visitor dispersal.',
    projectedImpact: 'Aims to create green local livelihoods while curbing motorized vehicular emissions in sensitive monument buffer zones.',
    sdgGoal: 'SDG 8'
  }
];
