# TourismR — Sustainable Tourism Impact & Visitor Pattern Analytics System

An empirical academic analytics platform for studying spatio-temporal tourism demand, macroeconomic Tourist Satellite Account (TSA) contributions, statistical forecasting, real-time external environmental telemetry, and multi-destination sustainability governance across India.

Developed as a comprehensive **R Programming Capstone Project** aligned with **United Nations Sustainable Development Goals (SDG 8, SDG 11, and SDG 12)**.

---

## 1. Problem Statement

Tourism contributes substantially to India's foreign exchange earnings, regional economic output, and workforce livelihoods. However, visitor flows across Indian states and heritage monuments exhibit pronounced spatial concentration (with heavy footfalls clustered at flagship destinations such as Uttar Pradesh, Rajasthan, Tamil Nadu, and the Taj Mahal) alongside strong winter-holiday seasonality (Q1 and Q4 peaks vs. May–June monsoon/summer troughs). Existing public tourism statistics are distributed across disparate historical tables and lack an integrated statistical platform that:

1. Strictly separates incompatible tourism measurement definitions (**Domestic Tourist Visits**, **Foreign Tourist Visits**, **Foreign Tourist Arrivals**, **Non-Resident Indian Arrivals**, and **International Tourist Arrivals**).
2. Integrates macroeconomic TSA multipliers (**Direct** vs. **Direct + Indirect** GVA/GDP and employment) with transparent auditing of missing environmental sustainability telemetry rather than fabricating synthetic estimates.
3. Combines **R time-series forecasting** (Box-Jenkins Auto-ARIMA, State-Space ETS, and Naive random walk benchmarks with chronological holdout validation) with real-time meteorological and ambient air-quality feeds.

---

## 2. Project Objectives

- **Empirical Visitor Pattern Analysis**: Quantify longitudinal visitor flows (1981–2024), state-wise distributions across all 36 States & Union Territories, monthly/quarterly seasonality, top 15 international source markets, and 145 centrally protected ASI monument footfalls.
- **Macroeconomic & Sustainability Assessment**: Separate INR Crore and USD Million Foreign Exchange Earnings, evaluate TSA Direct vs. Direct + Indirect GDP/GVA shares and employment multipliers, and honestly audit SEEA-TSA environmental data availability gaps.
- **Statistical Forecasting & Temporal Governance**: Build reproducible ARIMA, ETS, and Naive forecasting pipelines evaluated via out-of-sample chronological holdout RMSE/MAPE, accompanied by 80% and 95% confidence bounds and explicit distinction between pre-cutoff historical actuals (`<= 2024`), unpublished interim projections (`2025–2026`), and true future horizons (`>= 2027`).
- **Authenticated External Intelligence**: Integrate four real external providers (**Open-Meteo Weather**, **World Bank WDI**, **data.gov.in OGD**, and **XKDR Forum CPCB Air Quality**) securely through the R Plumber backend with in-memory TTL caching and zero secret exposure.
- **Unified Reporting & Export Suite**: Provide seven-dimension interactive filtering, multi-destination cross-domain comparisons, and publication-grade **CSV**, **8-sheet `.xlsx`**, **Chart PNG**, and **Academic A4 PDF** exports.

---

## 3. Technologies Used

### Backend & Statistical Engine
- **R `4.6.2`** (`ucrt`) + **Plumber `1.3.3`** (REST microservice API & Swagger/OpenAPI docs on port `8000`)
- **Time-Series & Data Stack**: `forecast` (`9.0.2`), `dplyr` (`1.2.1`), `readr` (`2.2.0`), `tidyr` (`1.3.2`), `lubridate` (`1.9.5`), `ggplot2` (`4.0.4`)
- **I/O & Integration Stack**: `jsonlite` (`2.0.0`), `httr` (`1.4.9`), `readxl` (`1.6.0`), `writexl` (`2.0.1`)

### Frontend Web Application
- **React `19.0.0`**, **TypeScript `5.7.3`**, **Vite `6.1.0`** (`http://localhost:5173`)
- **UI & Visualization**: Tailwind CSS `3.4.17` (Dark Emerald Frosted Glassmorphism), Recharts `2.15.1`, Lucide React `1.16.0`, React Router DOM `7.1.5`
- **Client Document Generation**: `jsPDF` (`4.2.1`) & `jspdf-autotable` (`5.0.9`), plus 2x-DPI SVG-to-PNG chart serialization

---

## 4. Application Architecture & Folder Structure

TourismR follows a decoupled client–microservice architecture where all statistical computations, CSV parsing, external API authentication, caching, and `.xlsx`/`.csv` generation execute exclusively in R:

```
┌─────────────────────────────────────┐         HTTP JSON / Binary Streams        ┌──────────────────────────────────────┐
│ React 19 + Vite + TypeScript UI     │ ◄───────────────────────────────────────► │ R 4.6.2 + Plumber REST Microservice  │
│ http://localhost:5173 (9 Routes)    │   Vite proxy (/api, /health -> :8000)     │ http://127.0.0.1:8000 (39 Endpoints) │
│ • Recharts Visualizations           │                                           │ • 12 Curated CSVs (Compendium 2025)  │
│ • 7-Dimension Filter Controls       │                                           │ • forecast (ARIMA / ETS / Naive)     │
│ • jsPDF Academic Report Builder     │                                           │ • writexl 8-sheet XLSX Generator     │
└─────────────────────────────────────┘                                           └──────────────────┬───────────────────┘
                                                                                                     │ Server-side Keys (.Renviron)
                                                                                                     ▼
  ┌──────────────────────────────────────┐
  │ External Live Data Gateways          │
  │ • Open-Meteo (Weather & Geocoding)   │
  │ • World Bank WDI v2 (Macro Series)   │
  │ • data.gov.in OGD (CPCB AQI Feed)    │
  │ • XKDR Forum (647 CPCB Stations)     │
  └──────────────────────────────────────┘
```

### Repository Structure
```
TourismR/
├── backend-r/
│   ├── plumber.R                         # Plumber REST router (39 endpoints) & CORS filter
│   ├── run_api.R                         # Startup runner (resolves path, loads .Renviron, port 8000)
│   ├── install_packages.R                # Automated installer & check for all 11 CRAN packages
│   ├── .Renviron.example                 # Blank credential template for R environment variables
│   ├── test_*.R                          # Automated verification suites for Modules 1–5
│   ├── R/
│   │   ├── data_loader.R                 # UTF-8 CSV loader, path traversal guard & in-memory cache
│   │   ├── data_validation.R             # Missingness, schema & provenance checks
│   │   ├── visitor_analysis.R            # Module 1: DTV, FTV, FTA, ITA, States, Monuments
│   │   ├── sustainability_analysis.R     # Module 2: FEE, TSA GDP/GVA, Employment & SEEA gaps
│   │   ├── tourism_forecasting.R         # Module 3: ARIMA, ETS, Naive & holdout validation
│   │   ├── api_config.R                  # Module 4: In-memory TTL cache & key redaction helper
│   │   ├── external_weather.R            # Module 4: Open-Meteo geocoding & 7-day forecast
│   │   ├── external_world_bank.R         # Module 4: World Bank WDI v2 India indicators
│   │   ├── external_data_gov.R           # Module 4: data.gov.in Open Government Data feed
│   │   ├── external_air_quality.R        # Module 4: XKDR Forum CPCB CAAQM station telemetry
│   │   ├── external_api_status.R         # Module 4: Provider connectivity & latency diagnostics
│   │   ├── advanced_reporting.R          # Module 5: 7-filter catalog, compare, CSV & XLSX
│   │   └── insights.R                    # Rule-based narrative synthesis
│   └── data/
│       ├── raw/                          # 12 curated Compendium 2025 CSV datasets
│       └── processed/                    # Generated dataset inventory, quality CSV & JSON meta
├── src/
│   ├── components/                       # Modular UI, Recharts charts, external widgets & M5 tools
│   ├── constants/                        # Academic UN SDG mappings & methodology phases
│   ├── hooks/                            # Filter, theme & toast contexts
│   ├── pages/                            # 9 routed views covering Overview + Modules 1–5 + Docs
│   ├── services/                         # Typed API client with proxy fallback & timeouts
│   ├── types/                            # TypeScript domain contracts
│   └── utils/                            # exporters.ts (CSV, Chart PNG, A4 PDF report)
├── .env.example                          # Blank frontend env override template
├── .gitignore                            # Excludes secrets (.Renviron, .env), build & scratch
├── package.json                          # Frontend dependencies & scripts
├── tailwind.config.js                    # Dark emerald glassmorphism palette & font configuration
└── README.md                             # Project documentation (this file)
```

---

## 5. Module Overview

1. **Module 1 — Visitor Pattern Analysis (`/visitor-analysis`)**: Tracks national annual arrivals (`1981–2024`), state-level Domestic & Foreign visits (`36` States/UTs), monthly FTA seasonality & quarterly distribution (`2019`, `2023`, `2024`), top 15 international origin markets, and `145` ticketed ASI monuments (`2024–25`).
2. **Module 2 — Economic & Sustainability Impact (`/sustainability`)**: Evaluates annual & monthly Foreign Exchange Earnings separately in **INR Crore** (`₹2,93,033 Cr` in CY 2024) and **USD Million** (`$35,016 M`), TSA **Direct vs. Direct + Indirect GDP/GVA shares** (`2.72%` vs. `5.22%`), **Tourism Employment** (`36.90M` Direct / `84.63M` Total), and a zero-fabrication **SEEA-TSA Environmental Telemetry Gap Audit**.
3. **Module 3 — Tourism Forecasting & Predictive Analytics (`/forecasting`)**: Fits Box-Jenkins `auto.arima`, State-Space `ets`, and `naive` models on the continuous `2011–2024` baseline, ranks models using out-of-sample `2023–2024` chronological holdout RMSE/MAPE, generates `1, 2, 3, 5`-year trajectories with `80%` and `95%` confidence intervals, and demarcates `2024` empirical actuals from `2025–2026` interim estimates and `2027+` true future projections.
4. **Module 4 — Live External API Integrations (`/external-apis`)**: Proxies Open-Meteo, World Bank WDI, `data.gov.in`, and XKDR Forum air quality endpoints through R with live health/latency probes, UTC observation timestamps, and explicit unavailable handling without demo fallback values.
5. **Module 5 — Advanced Analytics, Comparison & Export Hub (`/advanced-analytics`)**: Unifies historical Compendium KPIs, forecasting summaries, and external telemetry under **7 interactive filters** (State/UT, Destination, Year, Month, Visitor Category, Data Source, Environmental Indicator), supports **1–5 hub Multi-Destination Comparison**, and exports filtered **CSV**, **8-sheet Excel (`.xlsx`)**, **Chart PNG**, and **Academic PDF reports**.

### Frontend Pages (9 Routes)
`/` (Overview) • `/visitor-analysis` • `/sustainability` • `/forecasting` • `/external-apis` • `/advanced-analytics` • `/data-management` • `/methodology` • `/about`

---

## 6. External API Integrations

| Provider | Authentication | R Backend Module | Data & Governance Notes |
| :--- | :--- | :--- | :--- |
| **Open-Meteo Weather & Geocoding** | None (Public, CC-BY 4.0) | `external_weather.R` | Indian destination coordinate lookup, current temperature/humidity/wind/precipitation, and 7-day daily forecasts. Cached 30 min. |
| **World Bank Indicators API v2** | None (Public, CC-BY 4.0) | `external_world_bank.R` | Tracks `NY.GDP.MKTP.KD.ZG`, `SL.SRV.EMPL.ZS`, `ST.INT.ARVL` (ends CY 2019), `ST.INT.RCPT.CD` (ends CY 2020: `$13.413B`), and honestly flags retired `EN.ATM.CO2E.PC` (`archived_unavailable`). Cached 6 hr. |
| **data.gov.in Open Government Data** | `DATA_GOV_IN_API_KEY` | `external_data_gov.R` | Queries GODL-licensed live OGD feeds; primary verified active resource `3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69` (*Real time Air Quality Index from various locations*, MoEFCC / CPCB). |
| **India Air Quality API (XKDR Forum)** | `AQI_API_KEY` (Bearer) | `external_air_quality.R` | Streams 647 CPCB CAAQM monitoring stations and physical pollutant concentrations ($\mu\text{g/m}^3$ / $\text{mg/m}^3$), strictly distinct from composite AQI indices with zero imputation. |

---

## 7. Datasets & Sources

All **12 CSV files** reside under `backend-r/data/raw/` and are curated transcriptions from official tables in **India Tourism Data Compendium 2025** (*Ministry of Tourism, Government of India*):

| File | Source Reference | Coverage | Native Unit |
| :--- | :--- | :--- | :--- |
| `01_national_inbound_tourism_annual.csv` | Compendium Table 2.1.1 | `1981–2024` (17 rows) | Million Persons (FTA, NRI, ITA) |
| `02_national_domestic_foreign_visits_annual.csv` | Compendium Table 4.1.1 | `1991–2024` (16 rows) | Visit Counts (DTV, FTV) |
| `03_state_ut_visits_2023_2024.csv` | Compendium Table 4.1.2 | `2023–2024` (36 States/UTs) | Counts & Million Visits |
| `04_monthly_foreign_tourist_arrivals.csv` | Compendium Table 2.2.1 | `2019, 2023, 2024` (12 months) | Persons (FTA) |
| `05_top_source_countries_fta_2019_2023_2024.csv` | Compendium Table 2.1.3 | `2019, 2023, 2024` (45 rows) | Persons & Share % |
| `06_foreign_exchange_earnings_annual.csv` | Compendium Table 2.9.1 | `1991–2024` (16 rows) | INR Crore & USD Million (separate) |
| `07_monthly_foreign_exchange_earnings.csv` | Compendium Table 2.9.2 | `2019, 2023, 2024` (13 rows) | INR Crore |
| `08_tourism_gva_gdp_contribution.csv` | Compendium Table 7.4.1 (TSA) | `2015-16 to 2023-24 P` | INR Crore & Share % |
| `09_tourism_employment.csv` | Compendium Table 7.4.2 (TSA) | `2015-16 to 2023-24 P` | Million Jobs & Share % |
| `10_asi_ticketed_monuments_annual_visits.csv` | Compendium Table 4.2.1 | `1996 to 2024-25` (30 rows) | Ticketed Visitor Counts |
| `11_top_asi_monuments_2024_25.csv` | Compendium Table 4.2.2 | `FY 2024-25` (20 rows) | Top 10 Domestic & Top 10 Foreign |
| `12_environmental_data_availability.csv` | SEEA-TSA Structural Audit | `N/A` (4 indicators) | Status Matrix (0 sensor numbers) |

---

## 8. Local Setup & Running From a Fresh Clone

### Prerequisites
- **Node.js**: `v18.0.0+` (and `npm`)
- **R**: `v4.0.0+` (developed and tested on **R `4.6.2` ucrt**, with `Rscript` available)

### Step 1: Clone Repository
```bash
git clone <your-repository-url>
cd tourismr
```

### Step 2: Configure Environment Files (Optional Secrets for External APIs)
1. **Frontend environment (`.env`)**:
   ```bash
   cp .env.example .env
   ```
   Leave `VITE_R_API_URL` blank to use Vite's built-in proxy (`/api -> http://127.0.0.1:8000`), or specify your backend URL explicitly.

2. **Backend R environment (`backend-r/.Renviron`)**:
   ```bash
   cp backend-r/.Renviron.example backend-r/.Renviron
   ```
   Edit `backend-r/.Renviron` to add your personal API credentials (Open-Meteo and World Bank work without keys; `DATA_GOV_IN_API_KEY` can be generated at https://www.data.gov.in/ and `AQI_API_KEY` at https://airquality.xkdr.org/):
   ```env
   AQI_API_KEY=your_xkdr_bearer_token
   DATA_GOV_IN_API_KEY=your_data_gov_in_key
   DATA_GOV_IN_RESOURCE_ID=3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69
   ```
   > **Security Notice**: `.env` and `backend-r/.Renviron` are excluded in `.gitignore`. Never commit real credentials.

### Step 3: Install R Packages & Start R Plumber Backend
```powershell
Rscript backend-r/install_packages.R
Rscript backend-r/run_api.R
```
On Windows if `Rscript` is not on your default `PATH`:
```powershell
& "C:\Program Files\R\R-4.6.2\bin\Rscript.exe" backend-r/install_packages.R
& "C:\Program Files\R\R-4.6.2\bin\Rscript.exe" backend-r/run_api.R
```
Verify the API is healthy:
- Health check: `http://127.0.0.1:8000/health`
- Full endpoint catalog: `http://127.0.0.1:8000/api/info`
- Interactive Swagger docs: `http://127.0.0.1:8000/__docs__/`

### Step 4: Install Frontend Packages & Start Vite Server
In a second terminal at the project root:
```powershell
npm install
npm run dev
```
Open **[http://localhost:5173/](http://localhost:5173/)** in your browser.

---

## 9. Testing & Verification Commands

### Run All Five R Backend Verification Suites
```powershell
Rscript backend-r/test_visitor_analysis.R
Rscript backend-r/test_sustainability_analysis.R
Rscript backend-r/test_tourism_forecasting.R
Rscript backend-r/test_external_apis.R
Rscript backend-r/test_advanced_reporting.R
```

### Build Frontend Production Bundle
```powershell
npm run build
```

---

## 10. REST API Endpoint Reference (39 Endpoints)

All endpoints are served from `http://127.0.0.1:8000` (with CORS restricted to local Vite origins `5173` and `4173`).

### Core & Dataset Provenance (6)
- `GET /health` — Backend liveness, R runtime version & uptime
- `GET /api/info` — Platform metadata, module status map & full 39-endpoint manifest
- `GET /api/datasets/status` — Dataset load counts & validation readiness
- `GET /api/datasets/inventory` — Schema, sizes & source citations for all 12 CSVs
- `GET /api/datasets/quality` — Missingness, duplicates & validation warnings audit
- `GET /api/datasets/preview?dataset={file}&n={rows}` — Path-sanitized row preview

### Module 1: Visitor Pattern Analysis (7)
- `GET /api/visitor/overview` • `GET /api/visitor/annual-trends` • `GET /api/visitor/state-analysis?category=domestic|foreign` • `GET /api/visitor/monthly-seasonality` • `GET /api/visitor/source-countries` • `GET /api/visitor/monuments` • `GET /api/visitor/insights`

### Module 2: Economic & Sustainability Impact (7)
- `GET /api/impact/overview` • `GET /api/impact/revenue/annual` • `GET /api/impact/revenue/monthly` • `GET /api/impact/gdp-gva` • `GET /api/impact/employment` • `GET /api/impact/sustainability/status` • `GET /api/impact/insights`

### Module 3: Tourism Forecasting & Predictive Analytics (7)
- `GET /api/forecast/overview?horizon=1|2|3|5` • `GET /api/forecast/domestic?horizon={h}&model=auto|arima|ets|naive` • `GET /api/forecast/foreign` • `GET /api/forecast/arrivals` • `GET /api/forecast/model-comparison?series={s}&holdout=2` • `GET /api/forecast/historical-trends` • `GET /api/forecast/insights`

### Module 4: External API Integrations (8)
- `GET /api/external/status` • `GET /api/external/destinations/search?q={city}&limit={n}` • `GET /api/external/weather?lat={lat}&lon={lon}&name={city}` • `GET /api/external/world-bank?start_year={y1}&end_year={y2}` • `GET /api/external/gov-data?resource_id={uuid}&limit={n}&offset={m}` • `GET /api/external/air-quality/stations?state={s}&city={c}` • `GET /api/external/air-quality/measurements?station={id}&pollutant={p}` • `GET /api/external/overview`

### Module 5: Advanced Comparison & Export (4)
- `GET /api/module5/catalog` — Taxonomy across 36 States/UTs, 12 destinations, years, months & environmental indicators
- `GET /api/module5/destination-compare?destinations={list}&pollutant={p}` — Multi-hub cross-domain comparison
- `GET /api/export/csv?...` — Filtered CSV download (`Content-Type: text/csv`) with units & provenance columns
- `GET /api/export/excel?...` — Native 8-sheet `.xlsx` workbook stream (`writexl`)

---

## 11. Limitations & Future Enhancements

1. **Historical Publication Cutoff**: Official Compendium datasets conclude in **CY 2024** (and FY `2024–25` for ASI monuments); post-2024 estimates require verification once the Ministry publishes subsequent editions.
2. **Monthly Series Discontinuity**: Monthly Compendium tables provide `2019`, `2023`, and `2024` only (excluding `2020–2022`), preventing continuous multi-year monthly SARIMA modeling without structural assumptions.
3. **Environmental & Hospitality Telemetry Gaps**: National tourism statistics do not yet track per-tourist water withdrawal, municipal solid waste, energy intensity, or city-level hotel occupancy across all circuits.
4. **Geographic Scope Mismatch**: State/UT totals (Table 4.1.2) measure statewide visits, whereas ASI Top-10 monument figures (Table 4.2.2) track specific ticketed heritage monuments only.
5. **Future Enhancements**: Multi-worker R backend deployment (`promises`/`future`), hotel accommodation & district-level municipal carrying capacity datasets, and continuous monthly seasonal modeling once uninterrupted post-pandemic monthly releases expand.
