# ==============================================================================
# TourismR Analytics Platform - India Air Quality API (XKDR Forum) Integration
# File: R/external_air_quality.R
# Module 4: Live Ambient Environmental Telemetry & Destination Air Quality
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
# Tourist Destination Air Quality Monitoring Stations Directory (CPCB CAAQM Reference)
# ------------------------------------------------------------------------------
TOURISM_AQ_STATION_PRESETS <- list(
  list(
    station_id = "site_1393",
    station_name = "Police Commissionerate, Jaipur",
    city = "Jaipur",
    state = "Rajasthan",
    source = "CPCB CAAQM",
    latitude = 26.9196,
    longitude = 75.7878,
    monitored_pollutants = c("PM2.5", "PM10", "NO2", "SO2", "CO", "Ozone")
  ),
  list(
    station_id = "site_5464",
    station_name = "Taj Mahal Environmental Monitoring Station",
    city = "Agra",
    state = "Uttar Pradesh",
    source = "CPCB CAAQM (Taj Trapezium Zone)",
    latitude = 27.1767,
    longitude = 78.0081,
    monitored_pollutants = c("PM2.5", "PM10", "NO2", "SO2", "Ozone")
  ),
  list(
    station_id = "site_273",
    station_name = "Banaras Hindu University (BHU), Varanasi",
    city = "Varanasi",
    state = "Uttar Pradesh",
    source = "CPCB CAAQM",
    latitude = 25.2677,
    longitude = 82.9913,
    monitored_pollutants = c("PM2.5", "PM10", "NO2", "SO2", "CO")
  ),
  list(
    station_id = "site_5024",
    station_name = "Mandir Marg, New Delhi (Central Heritage Zone)",
    city = "Delhi",
    state = "Delhi",
    source = "DPCC / CPCB CAAQM",
    latitude = 28.6364,
    longitude = 77.1993,
    monitored_pollutants = c("PM2.5", "PM10", "NO2", "SO2", "CO", "Ozone")
  ),
  list(
    station_id = "site_5238",
    station_name = "Victoria Memorial Hall, Kolkata",
    city = "Kolkata",
    state = "West Bengal",
    source = "WBPCB / CPCB CAAQM",
    latitude = 22.5448,
    longitude = 88.3426,
    monitored_pollutants = c("PM2.5", "PM10", "NO2", "SO2", "CO")
  ),
  list(
    station_id = "site_6061",
    station_name = "Tourist Reception Centre, Srinagar",
    city = "Srinagar",
    state = "Jammu and Kashmir",
    source = "JKPCC / CPCB CAAQM",
    latitude = 34.0837,
    longitude = 74.7973,
    monitored_pollutants = c("PM2.5", "PM10", "NO2", "SO2")
  )
)

POLLUTANT_METADATA <- list(
  pm25 = list(code = "pm25", name = "Fine Particulate Matter (PM2.5)", unit = "µg/m³", description = "Particles with aerodynamic diameter <= 2.5 µm"),
  pm10 = list(code = "pm10", name = "Coarse Particulate Matter (PM10)", unit = "µg/m³", description = "Inhalable particles with aerodynamic diameter <= 10 µm"),
  no2 = list(code = "no2", name = "Nitrogen Dioxide (NO2)", unit = "µg/m³", description = "Gaseous air pollutant from vehicle combustion"),
  so2 = list(code = "so2", name = "Sulfur Dioxide (SO2)", unit = "µg/m³", description = "Gaseous emissions from industrial fuel combustion"),
  co = list(code = "co", name = "Carbon Monoxide (CO)", unit = "mg/m³", description = "Toxic product of incomplete carbon combustion"),
  ozone = list(code = "ozone", name = "Tropospheric Ground-Level Ozone (O3)", unit = "µg/m³", description = "Secondary photochemical smog pollutant")
)

# ------------------------------------------------------------------------------
# 1. Stations Discovery
# ------------------------------------------------------------------------------

#' Retrieve Available Air Quality Monitoring Stations
#'
#' @param state Optional state filter
#' @param city Optional city filter
#' @param api_key Optional Bearer token override; if NULL reads AQI_API_KEY
#' @return Standardized API response containing monitoring stations
get_air_quality_stations <- function(state = NULL, city = NULL, api_key = NULL) {
  key <- if (!is.null(api_key) && nzchar(api_key)) api_key else get_api_env("AQI_API_KEY")
  
  # If key is missing: return curated destination stations catalog with clear configuration notice
  if (!nzchar(key)) {
    return(make_api_response(
      success = TRUE,
      data = list(
        catalog_type = "destination_presets",
        stations = TOURISM_AQ_STATION_PRESETS,
        pollutants = POLLUTANT_METADATA,
        configuration_guide = list(
          status = "not_configured",
          message = "AQI_API_KEY is not configured in backend environment.",
          how_to_obtain = "1. Register a free account at https://airquality.xkdr.org/",
          how_to_generate = "2. Copy your personal Bearer token (format: aqi_...)",
          how_to_configure = "3. Add AQI_API_KEY=<your_token> to backend-r/.Renviron and restart the API.",
          provider_documentation = "https://airquality.xkdr.org/v1/docs"
        )
      ),
      source = "India Air Quality Database (XKDR Forum) & CPCB CAAQM Directory",
      data_status = "not_configured"
    ))
  }
  
  cache_key <- sprintf("xkdr_stations_%s_%s", if (!is.null(state)) state else "all", if (!is.null(city)) city else "all")
  cached <- http_cache_get(cache_key, max_age_seconds = 3600)
  if (!is.null(cached)) return(cached)
  
  # Live Query to XKDR /v1/stations
  url <- "https://airquality.xkdr.org/v1/stations"
  headers <- httr::add_headers(
    Authorization = sprintf("Bearer %s", key),
    `User-Agent` = "TourismR-Platform/1.0 (Sustainable Tourism Research)"
  )
  
  query_params <- list()
  if (!is.null(state) && nzchar(state)) query_params$state <- state
  if (!is.null(city) && nzchar(city)) query_params$city <- city
  
  resp <- tryCatch({
    httr::GET(url, headers, query = query_params, httr::timeout(10))
  }, error = function(e) {
    return(NULL)
  })
  
  if (is.null(resp) || httr::status_code(resp) != 200) {
    status_code <- if (!is.null(resp)) httr::status_code(resp) else 0
    return(make_api_response(
      success = FALSE,
      data = list(stations = TOURISM_AQ_STATION_PRESETS),
      source = "India Air Quality API (XKDR Forum)",
      data_status = if (status_code == 401) "invalid_credentials" else "provider_error",
      error = sprintf("XKDR API returned HTTP %d. %s", status_code, if (status_code == 401) "Invalid or expired Bearer token." else "Service temporarily unreachable.")
    ))
  }
  
  json_body <- httr::content(resp, as = "text", encoding = "UTF-8")
  parsed <- tryCatch(jsonlite::fromJSON(json_body), error = function(e) list())
  
  res_obj <- make_api_response(
    success = TRUE,
    data = list(
      configured = TRUE,
      stations = if (!is.null(parsed$data)) parsed$data else parsed,
      pollutants = POLLUTANT_METADATA,
      count = if (!is.null(parsed$count)) parsed$count else length(parsed)
    ),
    source = "India Air Quality API by XKDR Forum (https://airquality.xkdr.org)",
    data_status = "available"
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}

# ------------------------------------------------------------------------------
# 2. Pollutant Measurements Retrieval
# ------------------------------------------------------------------------------

#' Retrieve Pollutant Concentration Measurements
#'
#' @param station_id Target station identifier
#' @param pollutant Pollutant code (default: "pm25")
#' @param start_date ISO date string (YYYY-MM-DD)
#' @param end_date ISO date string (YYYY-MM-DD)
#' @param api_key Optional token override
#' @return Standardized API response containing verified concentrations and mandatory caveats
get_air_quality_measurements <- function(station_id = "site_jaipur_police_comm",
                                         pollutant = "pm25",
                                         start_date = NULL,
                                         end_date = NULL,
                                         api_key = NULL) {
  key <- if (!is.null(api_key) && nzchar(api_key)) api_key else get_api_env("AQI_API_KEY")
  pollutant <- tolower(trimws(as.character(pollutant)))
  
  poll_meta <- if (!is.null(POLLUTANT_METADATA[[pollutant]])) POLLUTANT_METADATA[[pollutant]] else list(
    code = pollutant, name = toupper(pollutant), unit = "µg/m³", description = "Monitored atmospheric pollutant"
  )
  
  station_preset <- Filter(function(x) x$station_id == station_id, TOURISM_AQ_STATION_PRESETS)
  station_info <- if (length(station_preset) > 0) station_preset[[1]] else list(
    station_id = station_id, station_name = station_id, city = "Selected City", state = "Selected State", source = "CPCB CAAQM"
  )
  
  # Scientific caveats and data quality disclaimer required by Section 4.D
  scientific_caveats <- list(
    preliminary_notice = "Readings represent raw physical sensor measurements and may be preliminary, provisional, or unvalidated by regulatory bodies.",
    raw_concentration_rule = "Values represent physical atmospheric pollutant concentrations (e.g. µg/m³) and must NOT be equated with composite Air Quality Index (AQI) values.",
    health_guidance_rule = "Concentrations are presented strictly for scientific research and environmental footprint context; no regulatory or medical conclusions should be inferred.",
    no_zero_imputation = "Missing observations indicate sensor recalibration or telemetry outages and are NEVER imputed with synthetic values or zeroes.",
    attribution = "Data sourced from India Air Quality Database by XKDR Forum, aggregated from Central Pollution Control Board (CPCB) Continuous Ambient Air Quality Monitoring (CAAQM) network."
  )
  
  if (!nzchar(key)) {
    return(make_api_response(
      success = FALSE,
      data = list(
        station = station_info,
        pollutant = poll_meta,
        scientific_caveats = scientific_caveats,
        configuration_guide = list(
          status = "not_configured",
          message = "AQI_API_KEY is missing from backend environment.",
          instructions = "Register at https://airquality.xkdr.org/ and configure AQI_API_KEY in backend-r/.Renviron to query live sensor telemetry."
        ),
        measurements = list()
      ),
      source = "India Air Quality API (XKDR Forum) / CPCB CAAQM",
      data_status = "not_configured",
      error = "AQI_API_KEY not configured. Live pollutant readings require a registered XKDR Forum Bearer token."
    ))
  }
  
  # Canonical pollutant parameter mapping for XKDR CAAQM API
  param_map <- list(
    pm25 = "PM2.5", "pm2.5" = "PM2.5", "PM2.5" = "PM2.5",
    pm10 = "PM10", "PM10" = "PM10",
    no2 = "NO2", "NO2" = "NO2",
    so2 = "SO2", "SO2" = "SO2",
    co = "CO", "CO" = "CO",
    ozone = "Ozone", "o3" = "Ozone", "Ozone" = "Ozone"
  )
  xkdr_param <- if (!is.null(param_map[[pollutant]])) param_map[[pollutant]] else pollutant

  cache_key <- sprintf("xkdr_meas_%s_%s_%s_%s", station_id, xkdr_param, if (!is.null(start_date)) start_date else "default", if (!is.null(end_date)) end_date else "default")
  cached <- http_cache_get(cache_key, max_age_seconds = 900)
  if (!is.null(cached)) return(cached)
  
  url <- "https://airquality.xkdr.org/v1/measurements"
  headers <- httr::add_headers(
    Authorization = sprintf("Bearer %s", key),
    `User-Agent` = "TourismR-Platform/1.0 (Sustainable Tourism Research)"
  )
  
  query_params <- list(
    station = station_id,
    parameter = xkdr_param
  )
  # XKDR API query uses 'start' and 'end' parameters in YYYY-MM-DD
  if (!is.null(start_date) && nzchar(start_date)) {
    query_params$start <- start_date
  }
  if (!is.null(end_date) && nzchar(end_date)) {
    query_params$end <- end_date
  }
  
  resp <- tryCatch({
    httr::GET(url, headers, query = query_params, httr::timeout(12))
  }, error = function(e) {
    return(NULL)
  })
  
  if (is.null(resp) || httr::status_code(resp) != 200) {
    status_code <- if (!is.null(resp)) httr::status_code(resp) else 0
    return(make_api_response(
      success = FALSE,
      data = list(station = station_info, pollutant = poll_meta, scientific_caveats = scientific_caveats),
      source = "India Air Quality API (XKDR Forum)",
      data_status = if (status_code == 401) "invalid_credentials" else "provider_error",
      error = sprintf("XKDR API returned HTTP %d while fetching measurements.", status_code)
    ))
  }
  
  json_body <- httr::content(resp, as = "text", encoding = "UTF-8")
  parsed <- tryCatch(jsonlite::fromJSON(json_body), error = function(e) list())
  
  measurements_data <- if (!is.null(parsed$data)) parsed$data else parsed
  
  payload <- list(
    configured = TRUE,
    station = station_info,
    pollutant = poll_meta,
    scientific_caveats = scientific_caveats,
    measurements = measurements_data,
    record_count = if (is.data.frame(measurements_data)) nrow(measurements_data) else length(measurements_data)
  )
  
  res_obj <- make_api_response(
    success = TRUE,
    data = payload,
    source = "India Air Quality API by XKDR Forum & CPCB CAAQM Network",
    data_status = if (length(measurements_data) > 0) "available" else "no_data_available"
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}
