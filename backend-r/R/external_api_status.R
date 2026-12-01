# ==============================================================================
# TourismR Analytics Platform - External API Health, Status & Overview
# File: R/external_api_status.R
# Module 4: Provider Connectivity Probes & Multi-Provider Overview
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
# 1. Real Connectivity Probing Function
# ------------------------------------------------------------------------------

#' Audit and Probe Connectivity to All Four External Providers
#'
#' Evaluates actual network response rather than trusting static URL configuration.
#' A provider is marked 'Connected' ONLY upon a successful HTTP 200 probe response.
#'
#' @return Comprehensive status list for each provider
get_external_api_status <- function() {
  cache_key <- "ext_api_status_audit"
  cached <- http_cache_get(cache_key, max_age_seconds = 60) # 1 minute cache
  if (!is.null(cached)) return(cached)
  
  # --- 1. Probe Open-Meteo Weather API ---
  t0_meteo <- Sys.time()
  resp_meteo <- tryCatch({
    httr::GET("https://geocoding-api.open-meteo.com/v1/search?name=Delhi&count=1&format=json",
              httr::timeout(5), httr::user_agent("TourismR-Status-Probe/1.0"))
  }, error = function(e) e)
  lat_meteo <- round(as.numeric(difftime(Sys.time(), t0_meteo, units = "secs")) * 1000, 1)
  
  meteo_connected <- inherits(resp_meteo, "response") && httr::status_code(resp_meteo) == 200
  meteo_status <- if (meteo_connected) "Connected" else if (inherits(resp_meteo, "error")) "Connection failed" else "Temporarily unavailable"
  meteo_error <- if (!meteo_connected) {
    if (inherits(resp_meteo, "error")) resp_meteo$message else sprintf("HTTP %d received", httr::status_code(resp_meteo))
  } else NULL
  
  # --- 2. Probe World Bank Indicators API ---
  t0_wb <- Sys.time()
  resp_wb <- tryCatch({
    httr::GET("https://api.worldbank.org/v2/country/IND/indicator/NY.GDP.MKTP.KD.ZG?format=json&date=2023:2024&per_page=1",
              httr::timeout(5), httr::user_agent("TourismR-Status-Probe/1.0"))
  }, error = function(e) e)
  lat_wb <- round(as.numeric(difftime(Sys.time(), t0_wb, units = "secs")) * 1000, 1)
  
  wb_connected <- inherits(resp_wb, "response") && httr::status_code(resp_wb) == 200
  wb_status <- if (wb_connected) "Connected" else if (inherits(resp_wb, "error")) "Connection failed" else "Temporarily unavailable"
  wb_error <- if (!wb_connected) {
    if (inherits(resp_wb, "error")) resp_wb$message else sprintf("HTTP %d received", httr::status_code(resp_wb))
  } else NULL
  
  # --- 3. Probe data.gov.in API ---
  gov_key <- get_api_env("DATA_GOV_IN_API_KEY")
  gov_res_id <- get_api_env("DATA_GOV_IN_RESOURCE_ID", default = "9a22a518-5a33-4bab-8d12-1a3c3e6f5c8e")
  
  if (!nzchar(gov_key)) {
    gov_status <- "Not configured"
    gov_connected <- FALSE
    gov_lat <- NA
    gov_error <- "DATA_GOV_IN_API_KEY environment variable is not configured in backend-r/.Renviron."
  } else {
    t0_gov <- Sys.time()
    resp_gov <- tryCatch({
      url_gov <- sprintf("https://api.data.gov.in/resource/%s?api-key=%s&format=json&limit=1", gov_res_id, gov_key)
      httr::GET(url_gov, httr::timeout(6), httr::user_agent("TourismR-Status-Probe/1.0"))
    }, error = function(e) e)
    gov_lat <- round(as.numeric(difftime(Sys.time(), t0_gov, units = "secs")) * 1000, 1)
    
    gov_connected <- inherits(resp_gov, "response") && httr::status_code(resp_gov) == 200
    gov_status <- if (gov_connected) {
      "Connected"
    } else if (inherits(resp_gov, "response") && httr::status_code(resp_gov) %in% c(401, 403)) {
      "Connection failed"
    } else {
      "Connection failed"
    }
    gov_error <- if (!gov_connected) {
      if (inherits(resp_gov, "error")) resp_gov$message else sprintf("data.gov.in returned HTTP %d", httr::status_code(resp_gov))
    } else NULL
  }
  
  # --- 4. Probe India Air Quality API (XKDR Forum) ---
  aqi_key <- get_api_env("AQI_API_KEY")
  
  if (!nzchar(aqi_key)) {
    aqi_status <- "Not configured"
    aqi_connected <- FALSE
    aqi_lat <- NA
    aqi_error <- "AQI_API_KEY (Bearer token) is not configured in backend-r/.Renviron."
  } else {
    t0_aqi <- Sys.time()
    resp_aqi <- tryCatch({
      httr::GET("https://airquality.xkdr.org/v1/stations?limit=1",
                httr::add_headers(Authorization = sprintf("Bearer %s", aqi_key)),
                httr::timeout(6), httr::user_agent("TourismR-Status-Probe/1.0"))
    }, error = function(e) e)
    aqi_lat <- round(as.numeric(difftime(Sys.time(), t0_aqi, units = "secs")) * 1000, 1)
    
    aqi_connected <- inherits(resp_aqi, "response") && httr::status_code(resp_aqi) == 200
    aqi_status <- if (aqi_connected) {
      "Connected"
    } else if (inherits(resp_aqi, "response") && httr::status_code(resp_aqi) == 401) {
      "Connection failed"
    } else {
      "Connection failed"
    }
    aqi_error <- if (!aqi_connected) {
      if (inherits(resp_aqi, "error")) resp_aqi$message else sprintf("XKDR API returned HTTP %d", httr::status_code(resp_aqi))
    } else NULL
  }
  
  providers_list <- list(
    open_meteo = list(
      provider_id = "open_meteo",
      name = "Open-Meteo Weather API",
      status = meteo_status,
      is_connected = meteo_connected,
      latency_ms = if (meteo_connected) lat_meteo else NULL,
      required_configuration = "None (Public Open API)",
      data_source = "National Weather Service & DWD Models (CC-BY 4.0)",
      documentation_url = "https://open-meteo.com/en/docs",
      last_probe_time = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
      error_message = meteo_error
    ),
    world_bank = list(
      provider_id = "world_bank",
      name = "World Bank Indicators API",
      status = wb_status,
      is_connected = wb_connected,
      latency_ms = if (wb_connected) lat_wb else NULL,
      required_configuration = "None (Public Open Data API)",
      data_source = "World Development Indicators (WDI) & UNWTO",
      documentation_url = "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392",
      last_probe_time = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
      error_message = wb_error
    ),
    data_gov = list(
      provider_id = "data_gov",
      name = "data.gov.in (Open Government Data)",
      status = gov_status,
      is_connected = gov_connected,
      latency_ms = if (gov_connected) gov_lat else NULL,
      required_configuration = "DATA_GOV_IN_API_KEY & DATA_GOV_IN_RESOURCE_ID",
      data_source = "Ministry of Tourism & Government of India OGD Platform (GODL)",
      documentation_url = "https://www.data.gov.in/",
      last_probe_time = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
      error_message = gov_error
    ),
    xkdr_aqi = list(
      provider_id = "xkdr_aqi",
      name = "India Air Quality API (XKDR Forum)",
      status = aqi_status,
      is_connected = aqi_connected,
      latency_ms = if (aqi_connected) aqi_lat else NULL,
      required_configuration = "AQI_API_KEY (Bearer token format)",
      data_source = "XKDR Forum & CPCB Continuous Ambient Air Quality Monitoring (CAAQM)",
      documentation_url = "https://airquality.xkdr.org/v1/docs",
      last_probe_time = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
      error_message = aqi_error
    )
  )
  
  connected_count <- sum(c(meteo_connected, wb_connected, gov_connected, aqi_connected))
  
  payload <- list(
    summary = list(
      total_providers = 4,
      connected_count = connected_count,
      unconfigured_count = sum(c(gov_status == "Not configured", aqi_status == "Not configured")),
      failed_count = sum(c(meteo_status == "Connection failed", wb_status == "Connection failed", gov_status == "Connection failed", aqi_status == "Connection failed")),
      all_systems_operational = (connected_count == 4),
      public_providers_online = (meteo_connected && wb_connected)
    ),
    providers = providers_list,
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
  )
  
  res_obj <- make_api_response(
    success = TRUE,
    data = payload,
    source = "TourismR External API Probe Microservice",
    data_status = "available"
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}

# ------------------------------------------------------------------------------
# 2. Multi-Provider External Intelligence Overview
# ------------------------------------------------------------------------------

#' Retrieve Multi-Provider Executive Summary
#'
#' Aggregates live weather for a flagship tourist hub (Jaipur), macroeconomic baseline,
#' and provider status.
get_external_overview <- function() {
  cache_key <- "ext_executive_overview"
  cached <- http_cache_get(cache_key, max_age_seconds = 300)
  if (!is.null(cached)) return(cached)
  
  status_info <- get_external_api_status()
  
  # Fetch sample live weather for Jaipur (26.9196, 75.7878)
  weather_summary <- tryCatch({
    w_res <- get_destination_weather(26.9196, 75.7878, destination_name = "Jaipur")
    if (w_res$success) {
      list(
        destination = "Jaipur, Rajasthan",
        temperature_c = w_res$data$current$temperature_c,
        condition = w_res$data$current$weather_condition,
        apparent_temp_c = w_res$data$current$apparent_temperature_c,
        humidity_pct = w_res$data$current$relative_humidity_pct,
        wind_speed_kmh = w_res$data$current$wind_speed_kmh,
        icon = w_res$data$current$icon
      )
    } else NULL
  }, error = function(e) NULL)
  
  # Fetch World Bank Headline
  wb_summary <- tryCatch({
    wb_res <- get_world_bank_indicators(start_year = 2018, end_year = 2024)
    if (wb_res$success) {
      wb_res$data$summary
    } else NULL
  }, error = function(e) NULL)
  
  payload <- list(
    provider_health = status_info$data$summary,
    sample_destination_weather = weather_summary,
    macroeconomic_indicators = wb_summary,
    curated_government_catalog_count = length(DATA_GOV_TOURISM_CATALOG),
    curated_aqi_stations_count = length(TOURISM_AQ_STATION_PRESETS),
    provenance_notice = "External APIs provide supplemental contextual telemetry (weather, macroeconomics, ambient air quality) and remain strictly isolated from core compendium tourism statistics."
  )
  
  res_obj <- make_api_response(
    success = TRUE,
    data = payload,
    source = "TourismR Module 4 External Intelligence Hub",
    data_status = "available"
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}
