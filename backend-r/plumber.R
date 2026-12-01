# ==============================================================================
# TourismR Analytics Platform - Plumber REST API Router
# File: plumber.R
# Purpose: Microservice API exposing health, metadata, dataset, and Module 1 analytics
# ==============================================================================

library(plumber)
library(jsonlite)

# Source supporting data loader, validation, and analytics modules
source("R/data_loader.R")
source("R/data_validation.R")
source("R/visitor_analysis.R")
source("R/sustainability_analysis.R")
source("R/tourism_forecasting.R")
source("R/api_config.R")
source("R/external_weather.R")
source("R/external_world_bank.R")
source("R/external_data_gov.R")
source("R/external_air_quality.R")
source("R/external_api_status.R")
source("R/advanced_reporting.R")

# Record startup timestamp for uptime calculations
if (!exists(".tourismr_start_time")) {
  .tourismr_start_time <<- Sys.time()
}

#* @apiTitle TourismR R Analytics API
#* @apiDescription Sustainable Tourism Impact and Visitor Pattern Analytics Backend Microservice
#* @apiVersion 1.0.0

# ------------------------------------------------------------------------------
# Filter: CORS Configuration
# Restricts Cross-Origin Resource Sharing specifically to local development origins:
#   - http://localhost:5173
#   - http://127.0.0.1:5173
# Unrestricted wildcard (*) CORS is explicitly avoided.
# ------------------------------------------------------------------------------
#* @filter cors
function(req, res) {
  origin <- req$HTTP_ORIGIN
  allowed_origins <- c(
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173"
  )
  
  if (!is.null(origin) && origin %in% allowed_origins) {
    res$setHeader("Access-Control-Allow-Origin", origin)
  } else {
    res$setHeader("Access-Control-Allow-Origin", "http://localhost:5173")
  }
  
  res$setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
  res$setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Accept, Origin")
  res$setHeader("Access-Control-Allow-Credentials", "true")
  res$setHeader("Access-Control-Allow-Private-Network", "true")
  res$setHeader("Access-Control-Max-Age", "86400")
  
  # Handle HTTP OPTIONS pre-flight requests immediately
  if (req$REQUEST_METHOD == "OPTIONS") {
    res$status <- 200
    return(list())
  }
  
  plumber::forward()
}

# ------------------------------------------------------------------------------
# Endpoint: GET /health
# Description: Service health check endpoint for monitoring & frontend ping
# ------------------------------------------------------------------------------
#* Service Health Check
#* @get /health
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  uptime_secs <- as.numeric(difftime(Sys.time(), .tourismr_start_time, units = "secs"))
  
  list(
    status = "ok",
    service = "TourismR R Analytics API",
    r_version = R.version.string,
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
    uptime_seconds = round(uptime_secs, 1)
  )
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/info
# Description: API metadata, version info, endpoint descriptions, and module status
# ------------------------------------------------------------------------------
#* API Information & Metadata
#* @get /api/info
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  
  list(
    project_name = "TourismR – Sustainable Tourism Impact and Visitor Pattern Analytics System",
    backend_technology = "R Plumber API",
    api_version = "1.0.0",
    r_version = R.version.string,
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
    endpoints = list(
      list(path = "/health", method = "GET", description = "Service health check"),
      list(path = "/api/info", method = "GET", description = "API metadata & module implementation status"),
      list(path = "/api/datasets/status", method = "GET", description = "Dataset loading status and storage metrics"),
      list(path = "/api/datasets/inventory", method = "GET", description = "Full catalog of available raw datasets"),
      list(path = "/api/datasets/quality", method = "GET", description = "Data quality metrics and validation audit"),
      list(path = "/api/datasets/preview", method = "GET", description = "Sample rows preview for specified dataset"),
      list(path = "/api/visitor/overview", method = "GET", description = "Module 1 headline KPI overview (DTV, FTV, FTA, ITA)"),
      list(path = "/api/visitor/annual-trends", method = "GET", description = "Longitudinal annual visitor trends (1981–2024)"),
      list(path = "/api/visitor/state-analysis", method = "GET", description = "State & UT domestic and foreign visitor distribution"),
      list(path = "/api/visitor/monthly-seasonality", method = "GET", description = "Monthly FTA seasonality factors and quarterly dynamics"),
      list(path = "/api/visitor/source-countries", method = "GET", description = "Top international source market rankings & shares"),
      list(path = "/api/visitor/monuments", method = "GET", description = "ASI heritage monument footfalls and popularity ranking"),
      list(path = "/api/visitor/insights", method = "GET", description = "Rule-based factual visitor insights and findings"),
      list(path = "/api/impact/overview", method = "GET", description = "Module 2 economic & sustainability overview"),
      list(path = "/api/impact/revenue/annual", method = "GET", description = "Annual Foreign Exchange Earnings (INR Crore & USD Million)"),
      list(path = "/api/impact/revenue/monthly", method = "GET", description = "Monthly Foreign Exchange Earnings seasonality"),
      list(path = "/api/impact/gdp-gva", method = "GET", description = "Tourism Satellite Account Direct & Direct+Indirect GDP/GVA shares"),
      list(path = "/api/impact/employment", method = "GET", description = "Tourism Direct & Total employment multiplier estimates"),
      list(path = "/api/impact/sustainability/status", method = "GET", description = "SEEA-TSA environmental telemetry availability & gap audit"),
      list(path = "/api/impact/insights", method = "GET", description = "Rule-based economic and sustainability insights"),
      list(path = "/api/forecast/overview", method = "GET", description = "Module 3 ARIMA/ETS/Naive tourism forecasting overview"),
      list(path = "/api/forecast/domestic", method = "GET", description = "Domestic Tourist Visits (DTV) statistical forecast"),
      list(path = "/api/forecast/foreign", method = "GET", description = "Foreign Tourist Visits (FTV) statistical forecast"),
      list(path = "/api/forecast/arrivals", method = "GET", description = "Foreign Tourist Arrivals (FTA) statistical forecast"),
      list(path = "/api/forecast/model-comparison", method = "GET", description = "Chronological holdout validation comparing ARIMA, ETS & Naive"),
      list(path = "/api/forecast/historical-trends", method = "GET", description = "Historical 2011–2024 continuous series baseline"),
      list(path = "/api/forecast/insights", method = "GET", description = "Rule-based statistical forecast synthesis"),
      list(path = "/api/external/status", method = "GET", description = "Module 4 live connection probe across 4 external APIs"),
      list(path = "/api/external/destinations/search", method = "GET", description = "Open-Meteo geocoding destination coordinate search"),
      list(path = "/api/external/weather", method = "GET", description = "Live Open-Meteo weather telemetry & 7-day forecast"),
      list(path = "/api/external/world-bank", method = "GET", description = "World Bank WDI India tourism macro indicators"),
      list(path = "/api/external/gov-data", method = "GET", description = "Open Government Data (data.gov.in) live records"),
      list(path = "/api/external/air-quality/stations", method = "GET", description = "XKDR Forum CPCB air-quality monitoring stations"),
      list(path = "/api/external/air-quality/measurements", method = "GET", description = "XKDR Forum station-level pollutant concentrations"),
      list(path = "/api/external/overview", method = "GET", description = "Aggregated external intelligence summary snapshot"),
      list(path = "/api/module5/catalog", method = "GET", description = "Module 5 filter taxonomy and verified destination catalog"),
      list(path = "/api/module5/destination-compare", method = "GET", description = "Multi-destination comparison across compendium, weather & air quality"),
      list(path = "/api/export/csv", method = "GET", description = "Filtered CSV dataset download with units and provenance"),
      list(path = "/api/export/excel", method = "GET", description = "Multi-sheet native Excel (.xlsx) workbook export")
    ),
    modules = list(
      visitor_analysis = "operational",
      sustainability_analysis = "operational",
      tourism_forecasting = "operational",
      external_integrations = "operational",
      advanced_reporting = "operational"
    )
  )
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/datasets/status
# Description: Return dataset loading status, raw file count, and reports readiness
# ------------------------------------------------------------------------------
#* Dataset Ingestion Status
#* @get /api/datasets/status
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  raw_dir <- resolve_raw_data_dir()
  proc_dir <- resolve_processed_data_dir()
  
  csv_files <- list.files(raw_dir, pattern = "\\.csv$", full.names = FALSE)
  inventory_exists <- file.exists(file.path(proc_dir, "dataset_inventory.csv"))
  quality_exists <- file.exists(file.path(proc_dir, "data_quality_report.csv"))
  
  total_records <- 0
  if (inventory_exists) {
    inv_df <- tryCatch(readr::read_csv(file.path(proc_dir, "dataset_inventory.csv"), show_col_types = FALSE),
                       error = function(e) data.frame())
    if ("record_count" %in% names(inv_df)) {
      total_records <- sum(as.numeric(inv_df$record_count), na.rm = TRUE)
    }
  }
  
  list(
    status = "ok",
    loading_status = if (length(csv_files) > 0) "loaded" else "empty",
    raw_datasets_count = length(csv_files),
    processed_reports_ready = (inventory_exists && quality_exists),
    total_records_ingested = as.integer(total_records),
    data_directory = raw_dir,
    verification_requirement = "Curated transcriptions of official published tables requiring cross-validation against original publications.",
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
  )
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/datasets/inventory
# Description: Return the complete dataset inventory
# ------------------------------------------------------------------------------
#* Dataset Inventory
#* @get /api/datasets/inventory
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  proc_dir <- resolve_processed_data_dir()
  inv_path <- file.path(proc_dir, "dataset_inventory.csv")
  
  inv_df <- if (file.exists(inv_path)) {
    tryCatch(readr::read_csv(inv_path, show_col_types = FALSE), error = function(e) data.frame())
  } else {
    val_all <- validate_all_raw_datasets()
    val_all$summary
  }
  
  res$status <- 200
  list(
    status = "ok",
    count = nrow(inv_df),
    inventory = as.data.frame(inv_df),
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
  )
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/datasets/quality
# Description: Return data quality report containing missing values and validation status
# ------------------------------------------------------------------------------
#* Dataset Quality Report
#* @get /api/datasets/quality
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  proc_dir <- resolve_processed_data_dir()
  q_path <- file.path(proc_dir, "data_quality_report.csv")
  
  quality_df <- if (file.exists(q_path)) {
    tryCatch(readr::read_csv(q_path, show_col_types = FALSE), error = function(e) data.frame())
  } else {
    val_all <- validate_all_raw_datasets()
    val_all$summary
  }
  
  res$status <- 200
  list(
    status = "ok",
    count = nrow(quality_df),
    quality_reports = as.data.frame(quality_df),
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
  )
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/datasets/preview
# Description: Return limited sample rows from available datasets with safe filename handling
# ------------------------------------------------------------------------------
#* Dataset Sample Preview
#* @param dataset Name of dataset file to preview
#* @param n Number of rows (default 5, max 20)
#* @get /api/datasets/preview
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(req, res, dataset = NULL, n = 5) {
  raw_dir <- resolve_raw_data_dir()
  available_files <- list.files(raw_dir, pattern = "\\.csv$", full.names = FALSE)
  
  target_file <- if (is.null(dataset) || !nzchar(trimws(dataset))) {
    available_files[1]
  } else {
    trimws(dataset)
  }
  
  clean_fname <- sanitize_filename(target_file)
  if (is.na(clean_fname) || !(clean_fname %in% available_files)) {
    res$status <- 400
    return(list(
      status = "error",
      code = 400,
      message = sprintf("Invalid or unapproved dataset requested: '%s'. File not found or prohibited.", as.character(dataset)),
      available_datasets = available_files
    ))
  }
  
  n_rows <- suppressWarnings(as.integer(n))
  if (is.na(n_rows) || n_rows <= 0) {
    n_rows <- 5L
  }
  
  preview <- tryCatch({
    get_dataset_sample(clean_fname, n = n_rows)
  }, error = function(e) {
    res$status <- 500
    list(
      status = "error",
      code = 500,
      message = sprintf("Error generating preview for '%s': %s", clean_fname, e$message)
    )
  })
  
  res$status <- 200
  list(
    status = "ok",
    preview = preview,
    available_datasets = available_files,
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
  )
}

# ==============================================================================
# MODULE 1: VISITOR PATTERN ANALYSIS ENDPOINTS
# ==============================================================================

# ------------------------------------------------------------------------------
# Endpoint: GET /api/visitor/overview
# Description: Return headline visitor KPIs (DTV, FTV, FTA, NRI, ITA, ASI)
# ------------------------------------------------------------------------------
#* Visitor Overview KPIs
#* @get /api/visitor/overview
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_visitor_overview()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute visitor overview: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/visitor/annual-trends
# Description: Return longitudinal annual visitor trends (1981–2024)
# ------------------------------------------------------------------------------
#* Annual Visitor Trends
#* @get /api/visitor/annual-trends
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_annual_visitor_trends()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute annual trends: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/visitor/state-analysis
# Description: Return state and union territory visitor distributions (2023–2024)
# ------------------------------------------------------------------------------
#* State Visitor Analysis
#* @param category Visitor category filter ("domestic" or "foreign")
#* @get /api/visitor/state-analysis
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, category = "domestic") {
  res$status <- 200
  tryCatch({
    get_state_visitor_analysis(category = category)
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute state analysis: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/visitor/monthly-seasonality
# Description: Return monthly foreign tourist arrivals seasonality (2019/2023/2024)
# ------------------------------------------------------------------------------
#* Monthly Visitor Seasonality
#* @get /api/visitor/monthly-seasonality
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_monthly_visitor_analysis()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute monthly seasonality: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/visitor/source-countries
# Description: Return top international source markets for foreign arrivals
# ------------------------------------------------------------------------------
#* Top Inbound Source Countries
#* @get /api/visitor/source-countries
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_source_country_analysis()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute source country analysis: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/visitor/monuments
# Description: Return centrally protected ASI heritage monument footfalls
# ------------------------------------------------------------------------------
#* ASI Monument Analysis
#* @get /api/visitor/monuments
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_monument_analysis()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute monument analysis: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/visitor/insights
# Description: Return rule-based factual visitor insights and findings
# ------------------------------------------------------------------------------
#* Visitor Analytical Insights
#* @get /api/visitor/insights
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_visitor_insights()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute visitor insights: %s", e$message))
  })
}

# ==============================================================================
# MODULE 2: ECONOMIC & SUSTAINABILITY IMPACT ANALYSIS ENDPOINTS
# ==============================================================================

# ------------------------------------------------------------------------------
# Endpoint: GET /api/impact/overview
# Description: Return economic & sustainability headline overview KPIs
# ------------------------------------------------------------------------------
#* Economic and Sustainability Headline Overview
#* @get /api/impact/overview
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_impact_overview()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute impact overview: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/impact/revenue/annual
# Description: Return longitudinal annual Foreign Exchange Earnings (1991–2024)
# ------------------------------------------------------------------------------
#* Annual Foreign Exchange Earnings
#* @get /api/impact/revenue/annual
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_annual_fee_analysis()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute annual revenue analysis: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/impact/revenue/monthly
# Description: Return monthly FEE distributions and comparisons (2019, 2023, 2024)
# ------------------------------------------------------------------------------
#* Monthly Revenue Analysis
#* @get /api/impact/revenue/monthly
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_monthly_fee_analysis()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute monthly revenue analysis: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/impact/gdp-gva
# Description: Return Tourism Satellite Account GVA & GDP contribution series
# ------------------------------------------------------------------------------
#* Tourism GDP and GVA Contribution
#* @get /api/impact/gdp-gva
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_gdp_gva_analysis()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute GDP/GVA analysis: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/impact/employment
# Description: Return direct and indirect tourism employment series and multipliers
# ------------------------------------------------------------------------------
#* Tourism Employment Analysis
#* @get /api/impact/employment
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_employment_analysis()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute employment analysis: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/impact/sustainability/status
# Description: Return environmental indicator availability assessment & data gap audit
# ------------------------------------------------------------------------------
#* Environmental Sustainability Status & Data Gap Audit
#* @get /api/impact/sustainability/status
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_environmental_status()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute environmental status: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint: GET /api/impact/insights
# Description: Return rule-based factual economic & sustainability findings
# ------------------------------------------------------------------------------
#* Economic & Sustainability Analytical Insights
#* @get /api/impact/insights
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_impact_insights()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute impact insights: %s", e$message))
  })
}

# ==============================================================================
# MODULE 3: TOURISM FORECASTING & PREDICTIVE ANALYTICS ENDPOINTS
# ==============================================================================

# ------------------------------------------------------------------------------
# Endpoint 1: GET /api/forecast/overview
# Description: Multi-series forecasting summary across DTV, FTV, and FTA
# ------------------------------------------------------------------------------
#* Tourism Forecasting Overview Summary
#* @get /api/forecast/overview
#* @param horizon:int Forecast horizon in years forward (1, 2, 3, or 5; default: 3)
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, horizon = 3) {
  res$status <- 200
  tryCatch({
    h_int <- if (is.null(horizon) || is.na(as.integer(horizon))) 3 else as.integer(horizon)
    get_forecast_overview(horizon = h_int)
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute forecast overview: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint 2: GET /api/forecast/domestic
# Description: Domestic Tourist Visits (DTV) time-series forecast & confidence intervals
# ------------------------------------------------------------------------------
#* Domestic Tourist Visits (DTV) Forecast
#* @get /api/forecast/domestic
#* @param horizon:int Forecast horizon in years forward (1, 2, 3, or 5; default: 3)
#* @param model:str Algorithm selection ('auto', 'arima', 'ets', 'naive'; default: 'auto')
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, horizon = 3, model = "auto") {
  res$status <- 200
  tryCatch({
    h_int <- if (is.null(horizon) || is.na(as.integer(horizon))) 3 else as.integer(horizon)
    m_choice <- if (is.null(model) || !nzchar(model)) "auto" else tolower(as.character(model))
    generate_tourism_forecast(series_type = "domestic", horizon = h_int, model_choice = m_choice)
  }, error = function(e) {
    res$status <- 400
    list(status = "error", code = 400, message = sprintf("Failed to generate domestic forecast: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint 3: GET /api/forecast/foreign
# Description: Foreign Tourist Visits (FTV) time-series forecast & confidence intervals
# ------------------------------------------------------------------------------
#* Foreign Tourist Visits (FTV) Forecast
#* @get /api/forecast/foreign
#* @param horizon:int Forecast horizon in years forward (1, 2, 3, or 5; default: 3)
#* @param model:str Algorithm selection ('auto', 'arima', 'ets', 'naive'; default: 'auto')
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, horizon = 3, model = "auto") {
  res$status <- 200
  tryCatch({
    h_int <- if (is.null(horizon) || is.na(as.integer(horizon))) 3 else as.integer(horizon)
    m_choice <- if (is.null(model) || !nzchar(model)) "auto" else tolower(as.character(model))
    generate_tourism_forecast(series_type = "foreign", horizon = h_int, model_choice = m_choice)
  }, error = function(e) {
    res$status <- 400
    list(status = "error", code = 400, message = sprintf("Failed to generate foreign visits forecast: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint 4: GET /api/forecast/arrivals
# Description: Foreign Tourist Arrivals (FTA) immigration time-series forecast
# ------------------------------------------------------------------------------
#* Foreign Tourist Arrivals (FTA) Inbound Forecast
#* @get /api/forecast/arrivals
#* @param horizon:int Forecast horizon in years forward (1, 2, 3, or 5; default: 3)
#* @param model:str Algorithm selection ('auto', 'arima', 'ets', 'naive'; default: 'auto')
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, horizon = 3, model = "auto") {
  res$status <- 200
  tryCatch({
    h_int <- if (is.null(horizon) || is.na(as.integer(horizon))) 3 else as.integer(horizon)
    m_choice <- if (is.null(model) || !nzchar(model)) "auto" else tolower(as.character(model))
    generate_tourism_forecast(series_type = "arrivals", horizon = h_int, model_choice = m_choice)
  }, error = function(e) {
    res$status <- 400
    list(status = "error", code = 400, message = sprintf("Failed to generate arrivals forecast: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint 5: GET /api/forecast/model-comparison
# Description: Chronological holdout validation performance across models
# ------------------------------------------------------------------------------
#* Forecasting Model Comparison & Holdout Validation
#* @get /api/forecast/model-comparison
#* @param series:str Series selection ('domestic', 'foreign', 'arrivals', or 'all'; default: 'domestic')
#* @param holdout:int Number of holdout evaluation years (default: 2)
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, series = "domestic", holdout = 2) {
  res$status <- 200
  tryCatch({
    h_years <- if (is.null(holdout) || is.na(as.integer(holdout))) 2 else as.integer(holdout)
    s_choice <- if (is.null(series) || !nzchar(series)) "domestic" else tolower(as.character(series))
    
    if (s_choice == "all") {
      list(
        status = "ok",
        comparison = list(
          domestic = evaluate_models_holdout("domestic", holdout_years = h_years),
          foreign = evaluate_models_holdout("foreign", holdout_years = h_years),
          arrivals = evaluate_models_holdout("arrivals", holdout_years = h_years)
        )
      )
    } else {
      evaluate_models_holdout(series_type = s_choice, holdout_years = h_years)
    }
  }, error = function(e) {
    res$status <- 400
    list(status = "error", code = 400, message = sprintf("Failed to compute model comparison: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint 6: GET /api/forecast/historical-trends
# Description: Chronological multi-series records with pre/post pandemic CAGR
# ------------------------------------------------------------------------------
#* Historical Tourism Time-Series Trends
#* @get /api/forecast/historical-trends
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_forecast_historical_trends()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to fetch historical trends: %s", e$message))
  })
}

# ------------------------------------------------------------------------------
# Endpoint 7: GET /api/forecast/insights
# Description: Rule-based predictive insights and uncertainty findings
# ------------------------------------------------------------------------------
#* Predictive Analytical Insights & Forecast Findings
#* @get /api/forecast/insights
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_forecast_insights()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to compute forecast insights: %s", e$message))
  })
}

# ==============================================================================
# MODULE 4: EXTERNAL API INTEGRATIONS ENDPOINTS
# ==============================================================================

# ------------------------------------------------------------------------------
# Endpoint 1: GET /api/external/status
# Description: Real-time network probe and status report across all 4 external providers
# ------------------------------------------------------------------------------
#* External API Connection Status & Health Probes
#* @get /api/external/status
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_external_api_status()
  }, error = function(e) {
    res$status <- 500
    make_api_response(
      success = FALSE,
      data = list(),
      source = "TourismR Status Engine",
      data_status = "provider_error",
      error = sprintf("Failed to probe external providers: %s", e$message)
    )
  })
}

# ------------------------------------------------------------------------------
# Endpoint 2: GET /api/external/destinations/search
# Description: Search Indian tourist destinations using Open-Meteo Geocoding
# ------------------------------------------------------------------------------
#* Search Indian Tourist Destinations (Open-Meteo Geocoding)
#* @get /api/external/destinations/search
#* @param q:str Destination name query (e.g. "Jaipur", "Agra", "Varanasi")
#* @param limit:int Max results to return (default: 5)
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, q = "", limit = 5) {
  res$status <- 200
  tryCatch({
    search_indian_destinations(query = q, limit = limit)
  }, error = function(e) {
    res$status <- 500
    make_api_response(
      success = FALSE,
      data = list(query = q),
      source = "Open-Meteo Geocoding API",
      data_status = "provider_error",
      error = sprintf("Destination geocoding failed: %s", e$message)
    )
  })
}

# ------------------------------------------------------------------------------
# Endpoint 3: GET /api/external/weather
# Description: Live current weather & 7-day daily forecast for coordinates
# ------------------------------------------------------------------------------
#* Live Destination Weather & 7-Day Forecast (Open-Meteo)
#* @get /api/external/weather
#* @param lat:double Destination latitude in decimal degrees
#* @param lon:double Destination longitude in decimal degrees
#* @param name:str Optional destination name label
#* @param timezone:str Timezone identifier (default: "Asia/Kolkata")
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, lat = 26.9196, lon = 75.7878, name = "Jaipur", timezone = "Asia/Kolkata") {
  res$status <- 200
  tryCatch({
    get_destination_weather(latitude = lat, longitude = lon, destination_name = name, timezone = timezone)
  }, error = function(e) {
    res$status <- 500
    make_api_response(
      success = FALSE,
      data = list(latitude = lat, longitude = lon, destination = name),
      source = "Open-Meteo Weather API",
      data_status = "provider_error",
      error = sprintf("Weather retrieval failed: %s", e$message)
    )
  })
}

# ------------------------------------------------------------------------------
# Endpoint 4: GET /api/external/world-bank
# Description: World Bank economic & development indicators for India
# ------------------------------------------------------------------------------
#* World Bank Tourism & Macroeconomic Indicators
#* @get /api/external/world-bank
#* @param start_year:int Start of observation window (default: 2000)
#* @param end_year:int End of observation window (default: 2024)
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, start_year = 2000, end_year = 2024) {
  res$status <- 200
  tryCatch({
    get_world_bank_indicators(start_year = start_year, end_year = end_year)
  }, error = function(e) {
    res$status <- 500
    make_api_response(
      success = FALSE,
      data = list(),
      source = "World Bank Indicators API v2",
      data_status = "provider_error",
      error = sprintf("World Bank API query failed: %s", e$message)
    )
  })
}

# ------------------------------------------------------------------------------
# Endpoint 5: GET /api/external/gov-data
# Description: Indian Open Government Data (data.gov.in) query & catalog
# ------------------------------------------------------------------------------
#* Indian Open Government Data (data.gov.in)
#* @get /api/external/gov-data
#* @param resource_id:str OGD resource identifier UUID
#* @param limit:int Records limit (default: 10, max: 100)
#* @param offset:int Records pagination offset (default: 0)
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, resource_id = NULL, limit = 10, offset = 0) {
  res$status <- 200
  tryCatch({
    get_data_gov_data(resource_id = resource_id, limit = limit, offset = offset)
  }, error = function(e) {
    res$status <- 500
    make_api_response(
      success = FALSE,
      data = list(resource_id = resource_id),
      source = "data.gov.in Open Government Data API",
      data_status = "provider_error",
      error = sprintf("data.gov.in retrieval failed: %s", e$message)
    )
  })
}

# ------------------------------------------------------------------------------
# Endpoint 6: GET /api/external/air-quality/stations
# Description: Available ambient air quality monitoring stations in India
# ------------------------------------------------------------------------------
#* Air Quality Monitoring Stations (XKDR Forum / CPCB)
#* @get /api/external/air-quality/stations
#* @param state:str Optional state filter
#* @param city:str Optional city filter
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, state = NULL, city = NULL) {
  res$status <- 200
  tryCatch({
    get_air_quality_stations(state = state, city = city)
  }, error = function(e) {
    res$status <- 500
    make_api_response(
      success = FALSE,
      data = list(),
      source = "India Air Quality API (XKDR Forum)",
      data_status = "provider_error",
      error = sprintf("Station lookup failed: %s", e$message)
    )
  })
}

# ------------------------------------------------------------------------------
# Endpoint 7: GET /api/external/air-quality/measurements
# Description: Physical pollutant concentrations (PM2.5, PM10, NO2, SO2, CO, Ozone)
# ------------------------------------------------------------------------------
#* Air Quality Pollutant Measurements (XKDR Forum)
#* @get /api/external/air-quality/measurements
#* @param station:str Station ID (default: "site_jaipur_police_comm")
#* @param pollutant:str Parameter code (default: "pm25")
#* @param from:str Optional ISO start date YYYY-MM-DD
#* @param to:str Optional ISO end date YYYY-MM-DD
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, station = "site_jaipur_police_comm", pollutant = "pm25", from = NULL, to = NULL) {
  res$status <- 200
  tryCatch({
    get_air_quality_measurements(station_id = station, pollutant = pollutant, start_date = from, end_date = to)
  }, error = function(e) {
    res$status <- 500
    make_api_response(
      success = FALSE,
      data = list(station = station, pollutant = pollutant),
      source = "India Air Quality API (XKDR Forum)",
      data_status = "provider_error",
      error = sprintf("Measurement retrieval failed: %s", e$message)
    )
  })
}

# ------------------------------------------------------------------------------
# Endpoint 8: GET /api/external/overview
# Description: Multi-provider executive overview of live external intelligence
# ------------------------------------------------------------------------------
#* Multi-Provider External Intelligence Overview
#* @get /api/external/overview
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_external_overview()
  }, error = function(e) {
    res$status <- 500
    make_api_response(
      success = FALSE,
      data = list(),
      source = "TourismR External Intelligence Hub",
      data_status = "provider_error",
      error = sprintf("Failed to compute external overview: %s", e$message)
    )
  })
}

# ==============================================================================
# MODULE 5: ADVANCED DASHBOARD, COMPARISON & EXPORT ENDPOINTS
# ==============================================================================

#* Module 5 Filter Options & Verified Destination Catalog
#* @get /api/module5/catalog
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res) {
  res$status <- 200
  tryCatch({
    get_module5_catalog()
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Failed to load Module 5 catalog: %s", e$message))
  })
}

#* Multi-Destination Live Comparison (Compendium + Weather + Air Quality)
#* @get /api/module5/destination-compare
#* @param destinations:str Comma-separated destinations (e.g. "Jaipur,Agra,Delhi,Goa (Panaji)")
#* @param pollutant:str Air quality parameter code (default: "pm25")
#* @serializer json list(auto_unbox = TRUE, null = "null", na = "null")
function(res, destinations = "Jaipur,Agra,Delhi,Goa (Panaji)", pollutant = "pm25") {
  res$status <- 200
  tryCatch({
    compare_destinations(destinations = destinations, pollutant = pollutant)
  }, error = function(e) {
    res$status <- 500
    list(status = "error", code = 500, message = sprintf("Destination comparison failed: %s", e$message))
  })
}

#* Download Filtered CSV Dataset with Units, Observation Dates & Provenance
#* @get /api/export/csv
#* @param dataset:str Target sheet/table key
#* @param state:str State/UT filter
#* @param destination:str Destination filter
#* @param year:str Year filter
#* @param month:str Month filter
#* @param category:str Visitor category filter
#* @param source:str Data source filter
#* @param env_indicator:str Environmental indicator filter
#* @param compare:str Destinations included in comparison
#* @param pollutant:str Air pollutant parameter
#* @serializer contentType list(type = "text/csv; charset=utf-8")
function(res, dataset = "state_visits", state = "", destination = "", year = "", month = "", category = "", source = "", env_indicator = "", compare = "Jaipur,Agra,Delhi,Goa (Panaji)", pollutant = "pm25") {
  clean_ds <- gsub("[^a-zA-Z0-9_-]", "_", dataset)
  fname <- sprintf("tourismr_%s_%s.csv", clean_ds, format(Sys.Date(), "%Y-%m-%d"))
  res$setHeader("Content-Disposition", sprintf('attachment; filename="%s"', fname))
  export_filtered_csv(
    dataset = dataset, state = state, destination = destination,
    year = year, month = month, category = category, source_filter = source,
    env_indicator = env_indicator, compare = compare, pollutant = pollutant
  )
}

#* Download Multi-Sheet Native Excel (.xlsx) Workbook with Provenance
#* @get /api/export/excel
#* @param dataset:str Primary filter context
#* @param state:str State/UT filter
#* @param destination:str Destination filter
#* @param year:str Year filter
#* @param month:str Month filter
#* @param category:str Visitor category filter
#* @param source:str Data source filter
#* @param env_indicator:str Environmental indicator filter
#* @param compare:str Destinations included in comparison
#* @param pollutant:str Air pollutant parameter
#* @serializer contentType list(type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
function(res, dataset = "integrated_summary", state = "", destination = "", year = "", month = "", category = "", source = "", env_indicator = "", compare = "Jaipur,Agra,Delhi,Goa (Panaji)", pollutant = "pm25") {
  fname <- sprintf("tourismr_report_workbook_%s.xlsx", format(Sys.Date(), "%Y-%m-%d"))
  res$setHeader("Content-Disposition", sprintf('attachment; filename="%s"', fname))
  export_filtered_excel_bytes(
    dataset = dataset, state = state, destination = destination,
    year = year, month = month, category = category, source_filter = source,
    env_indicator = env_indicator, compare = compare, pollutant = pollutant
  )
}
