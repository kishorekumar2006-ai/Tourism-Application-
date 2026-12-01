# ==============================================================================
# TourismR Analytics Platform - World Bank Indicators API Integration
# File: R/external_world_bank.R
# Module 4: International Development & Macroeconomic Indicators for India
# ==============================================================================

suppressPackageStartupMessages({
  library(httr)
  library(jsonlite)
})

if (!exists("make_api_response", mode = "function")) {
  if (file.exists("R/api_config.R")) {
    source("R/api_config.R")
  } else if (file.exists("backend-r/R/api_config.R")) {
    source("backend-r/R/api_config.R")
  }
}

# ------------------------------------------------------------------------------
# Indicator Metadata Catalog
# ------------------------------------------------------------------------------
WORLD_BANK_INDICATOR_CATALOG <- list(
  list(
    code = "ST.INT.RCPT.CD",
    name = "International Tourism Receipts",
    category = "Tourism Economics",
    unit = "Current US$ (Billion)",
    unit_short = "US$ Billions",
    scaling = 1e-9,
    description = "Expenditures by international inbound visitors, including payments to national carriers for international transport.",
    source = "World Tourism Organization (UNWTO) via World Bank WDI",
    expected_status = "available_with_lag",
    reporting_note = "Official World Bank series for India currently concludes in 2020 due to multilateral reporting lags. Historical data preserved without imputation."
  ),
  list(
    code = "ST.INT.ARVL",
    name = "International Tourism Inbound Arrivals",
    category = "Visitor Volume",
    unit = "Arrivals (Million Persons)",
    unit_short = "Million Arrivals",
    scaling = 1e-6,
    description = "Number of international inbound tourists who travel to a country that is not that of their usual residence.",
    source = "World Tourism Organization (UNWTO) via World Bank WDI",
    expected_status = "available_with_lag",
    reporting_note = "Official World Bank series for India concludes in 2019. Distinct from domestic destination visits and national Ministry of Tourism 2024 compendium tables."
  ),
  list(
    code = "NY.GDP.MKTP.KD.ZG",
    name = "National GDP Growth (Annual %)",
    category = "Macroeconomic Baseline",
    unit = "Annual Growth Rate (%)",
    unit_short = "% YoY",
    scaling = 1,
    description = "Annual percentage growth rate of national GDP at market prices based on constant local currency.",
    source = "World Bank national accounts data & OECD National Accounts",
    expected_status = "available_current",
    reporting_note = "Represents overall national economy GDP growth (not tourism-specific GDP). Serves as macroeconomic expansion benchmark for tourism elasticity."
  ),
  list(
    code = "SL.SRV.EMPL.ZS",
    name = "Employment in Services (% of Total Employment)",
    category = "Labor Market",
    unit = "Percentage of Total Workforce (%)",
    unit_short = "% Workforce",
    scaling = 1,
    description = "Share of total national employment engaged in services sector (modeled ILO estimate).",
    source = "International Labour Organization (ILO) via World Bank WDI",
    expected_status = "available_current",
    reporting_note = "Macroeconomic services sector employment benchmark. India's hospitality and tourism workforce forms a strategic subset of this indicator."
  ),
  list(
    code = "EN.ATM.CO2E.PC",
    name = "CO2 Emissions per Capita",
    category = "Environmental Sustainability",
    unit = "Metric Tons CO2e per Capita",
    unit_short = "t CO2e/capita",
    scaling = 1,
    description = "Carbon dioxide emissions stemming from the burning of fossil fuels and the manufacture of cement.",
    source = "Climate Watch / CDIAC (Archived indicator in World Bank API v2)",
    expected_status = "archived_unavailable",
    reporting_note = "Indicator EN.ATM.CO2E.PC was retired/archived in the World Bank WDI API v2 (Error 175). Excluded from active charts to maintain scientific integrity."
  )
)

#' Fetch Single Indicator from World Bank API
#'
#' @param indicator_code WB indicator code string
#' @param country Default: "IND"
#' @param start_year Start of date window (default: 2000)
#' @param end_year End of date window (default: 2024)
#' @return List containing raw observations, metadata, and status
fetch_wb_indicator_series <- function(indicator_code, country = "IND", start_year = 2000, end_year = 2024) {
  cache_key <- sprintf("wb_%s_%s_%d_%d", indicator_code, country, start_year, end_year)
  cached <- http_cache_get(cache_key, max_age_seconds = 86400) # 24 hour cache
  if (!is.null(cached)) return(cached)
  
  meta_entry <- Filter(function(x) x$code == indicator_code, WORLD_BANK_INDICATOR_CATALOG)
  meta <- if (length(meta_entry) > 0) meta_entry[[1]] else list(
    code = indicator_code, name = indicator_code, unit = "Units", unit_short = "Units", scaling = 1,
    description = "World Bank Indicator", source = "World Bank WDI", expected_status = "unknown", reporting_note = ""
  )
  
  url <- sprintf(
    "https://api.worldbank.org/v2/country/%s/indicator/%s?format=json&date=%d:%d&per_page=100",
    utils::URLencode(country), utils::URLencode(indicator_code), start_year, end_year
  )
  
  resp <- tryCatch({
    httr::GET(url, httr::timeout(10), httr::user_agent("TourismR-Platform/1.0 (Sustainable Tourism Research)"))
  }, error = function(e) {
    return(NULL)
  })
  
  if (is.null(resp) || httr::status_code(resp) != 200) {
    # Brief retry for multilateral API stability
    Sys.sleep(0.5)
    resp <- tryCatch({
      httr::GET(url, httr::timeout(10), httr::user_agent("TourismR-Platform/1.0 (Sustainable Tourism Research)"))
    }, error = function(e) NULL)
  }
  
  if (is.null(resp) || httr::status_code(resp) != 200) {
    res_err <- list(
      code = indicator_code,
      name = meta$name,
      available = FALSE,
      status = "network_error",
      error = if (!is.null(resp)) sprintf("World Bank HTTP %d", httr::status_code(resp)) else "Network timeout",
      meta = meta,
      observations = list()
    )
    return(res_err)
  }
  
  json_body <- httr::content(resp, as = "text", encoding = "UTF-8")
  parsed <- tryCatch(jsonlite::fromJSON(json_body), error = function(e) list())
  
  # Check if indicator was not found / archived (e.g. Error 175)
  if (length(parsed) == 1 && !is.null(parsed[[1]]$message)) {
    msg_info <- parsed[[1]]$message
    err_text <- if (is.data.frame(msg_info)) msg_info$value[1] else "Indicator not found or archived in World Bank API"
    res_archived <- list(
      code = indicator_code,
      name = meta$name,
      available = FALSE,
      status = "archived_unavailable",
      error = err_text,
      meta = meta,
      observations = list()
    )
    http_cache_set(cache_key, res_archived)
    return(res_archived)
  }
  
  if (length(parsed) < 2 || !is.data.frame(parsed[[2]])) {
    res_empty <- list(
      code = indicator_code,
      name = meta$name,
      available = FALSE,
      status = "empty_payload",
      error = "No observation array returned by World Bank API",
      meta = meta,
      observations = list()
    )
    return(res_empty)
  }
  
  df_obs <- parsed[[2]]
  # Sort chronologically
  df_obs$year_num <- as.integer(df_obs$date)
  df_obs <- df_obs[order(df_obs$year_num), ]
  
  # Strict scientific integrity: do NOT convert missing observations to zero!
  # Retain both complete series and non-null series
  obs_list <- list()
  valid_years <- c()
  
  for (i in seq_len(nrow(df_obs))) {
    row <- df_obs[i, ]
    yr <- row$year_num
    raw_val <- row$value
    
    if (!is.null(raw_val) && !is.na(raw_val)) {
      val_scaled <- raw_val * meta$scaling
      obs_list[[length(obs_list) + 1]] <- list(
        year = yr,
        raw_value = raw_val,
        scaled_value = round(val_scaled, 3),
        formatted = if (meta$scaling != 1) sprintf("%.2f %s", val_scaled, meta$unit_short) else sprintf("%.2f%s", val_scaled, if (grepl("%", meta$unit_short)) "%" else ""),
        has_data = TRUE
      )
      valid_years <- c(valid_years, yr)
    } else {
      # Explicit record of missing reporting observation without zero conversion
      obs_list[[length(obs_list) + 1]] <- list(
        year = yr,
        raw_value = NULL,
        scaled_value = NULL,
        formatted = "Not Reported / Data Gap",
        has_data = FALSE
      )
    }
  }
  
  latest_valid <- if (length(valid_years) > 0) max(valid_years) else NULL
  latest_val_item <- if (!is.null(latest_valid)) {
    Filter(function(x) x$year == latest_valid && isTRUE(x$has_data), obs_list)[[1]]
  } else NULL
  
  res_obj <- list(
    code = indicator_code,
    name = meta$name,
    category = meta$category,
    unit = meta$unit,
    unit_short = meta$unit_short,
    description = meta$description,
    source = meta$source,
    available = (length(valid_years) > 0),
    status = if (length(valid_years) > 0) "available" else "no_observations",
    reporting_note = meta$reporting_note,
    temporal_coverage = sprintf("%d–%d", min(df_obs$year_num), max(df_obs$year_num)),
    total_observations = nrow(df_obs),
    reported_observations_count = length(valid_years),
    latest_observation_year = latest_valid,
    latest_observation_value = if (!is.null(latest_val_item)) latest_val_item$scaled_value else NULL,
    latest_observation_formatted = if (!is.null(latest_val_item)) latest_val_item$formatted else NULL,
    series = obs_list
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}

# ------------------------------------------------------------------------------
# 2. Comprehensive World Bank Indicators Package
# ------------------------------------------------------------------------------

#' Retrieve Comprehensive World Bank Dataset for India Tourism & Economy
#'
#' @param start_year Start of chronological window (default: 2000)
#' @param end_year End of chronological window (default: 2024)
#' @return Standardized API response containing validated indicators and scientific notes
get_world_bank_indicators <- function(start_year = 2000, end_year = 2024) {
  start_year <- as.integer(start_year)
  end_year <- as.integer(end_year)
  if (is.na(start_year) || start_year < 1980) start_year <- 2000
  if (is.na(end_year) || end_year > 2030) end_year <- 2024
  
  cache_key <- sprintf("wb_bundle_IND_%d_%d", start_year, end_year)
  cached <- http_cache_get(cache_key, max_age_seconds = 86400)
  if (!is.null(cached)) return(cached)
  
  results <- list()
  available_count <- 0
  archived_count <- 0
  
  for (item in WORLD_BANK_INDICATOR_CATALOG) {
    ind_res <- fetch_wb_indicator_series(item$code, country = "IND", start_year = start_year, end_year = end_year)
    results[[item$code]] <- ind_res
    if (isTRUE(ind_res$available)) {
      available_count <- available_count + 1
    } else {
      archived_count <- archived_count + 1
    }
  }
  
  payload <- list(
    country = list(
      id = "IND",
      name = "India",
      region = "South Asia",
      income_level = "Lower middle income"
    ),
    reporting_window = sprintf("%d–%d", start_year, end_year),
    summary = list(
      total_indicators_assessed = length(WORLD_BANK_INDICATOR_CATALOG),
      available_indicators_count = available_count,
      unavailable_or_archived_count = archived_count,
      national_gdp_growth_2024 = results[["NY.GDP.MKTP.KD.ZG"]]$latest_observation_formatted,
      services_employment_share_2024 = results[["SL.SRV.EMPL.ZS"]]$latest_observation_formatted,
      tourism_receipts_latest = sprintf("%s (%d)", results[["ST.INT.RCPT.CD"]]$latest_observation_formatted, results[["ST.INT.RCPT.CD"]]$latest_observation_year),
      tourism_arrivals_latest = sprintf("%s (%d)", results[["ST.INT.ARVL"]]$latest_observation_formatted, results[["ST.INT.ARVL"]]$latest_observation_year)
    ),
    indicators = results,
    scientific_methodology = list(
      distinction_notice = "World Bank indicators reflect multilateral macro-level statistics and ILO modeled labor estimates. They are strictly separate from the Ministry of Tourism India Tourism Data Compendium 2025 tables (which track state visits and domestic mobility).",
      gdp_clarification = "General GDP growth (NY.GDP.MKTP.KD.ZG) represents whole-economy aggregate growth and must NOT be equated with Direct Tourism GDP/GVA.",
      reporting_delay_notice = "World Bank tourism receipts (ST.INT.RCPT.CD) and international arrivals (ST.INT.ARVL) exhibit multi-year reporting lags ending in 2020 and 2019 respectively. They are historical benchmarks and must not be characterized as live operational data.",
      unreported_handling = "Missing observations are strictly retained as unrecorded data points and are NEVER converted to zero."
    ),
    attribution = list(
      provider = "World Bank Indicators API v2",
      url = "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392",
      terms = "Open Data under CC-BY 4.0 license. Free access without authentication."
    )
  )
  
  res_obj <- make_api_response(
    success = TRUE,
    data = payload,
    source = "World Bank Indicators API v2 (https://api.worldbank.org/v2)",
    data_status = "available"
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}
