# ==============================================================================
# TourismR Analytics Platform - Module 4 External APIs Test Suite
# File: test_external_apis.R
# Purpose: Comprehensive unit and integration verification for Open-Meteo,
#          World Bank, data.gov.in, and India Air Quality (XKDR) APIs.
# ==============================================================================

user_lib <- Sys.getenv("R_LIBS_USER")
if (!nzchar(user_lib)) {
  user_lib <- file.path(Sys.getenv("LOCALAPPDATA"), "R", "win-library",
                        paste0(R.version$major, ".", substr(R.version$minor, 1, 1)))
}
if (dir.exists(user_lib)) {
  .libPaths(c(user_lib, .libPaths()))
}

suppressPackageStartupMessages({
  library(httr)
  library(jsonlite)
})

# Resolve source path
r_dir <- if (dir.exists("backend-r/R")) "backend-r/R" else "R"

source(file.path(r_dir, "api_config.R"))
source(file.path(r_dir, "external_weather.R"))
source(file.path(r_dir, "external_world_bank.R"))
source(file.path(r_dir, "external_data_gov.R"))
source(file.path(r_dir, "external_air_quality.R"))
source(file.path(r_dir, "external_api_status.R"))

cat("\n=======================================================\n")
cat("      MODULE 4: EXTERNAL API INTEGRATIONS AUDIT\n")
cat("=======================================================\n")

# [1] Test Open-Meteo Geocoding
cat("\n[1] Testing Open-Meteo Destination Search & Geocoding...\n")
geo_res <- search_indian_destinations(query = "Jaipur", limit = 3)
cat("    - Status:", geo_res$data_status, "| Results:", geo_res$data$results_count, "\n")
stopifnot(geo_res$success == TRUE)
stopifnot(length(geo_res$data$destinations) > 0)
cat("    - Top Destination:", geo_res$data$destinations[[1]]$name, "| Coords:", geo_res$data$destinations[[1]]$latitude, geo_res$data$destinations[[1]]$longitude, "\n")
cat("    [PASS] Open-Meteo destination geocoding verified.\n")

# [2] Test Open-Meteo Weather
cat("\n[2] Testing Open-Meteo Live Weather & Forecast...\n")
w_res <- get_destination_weather(latitude = 26.9196, longitude = 75.7878, destination_name = "Jaipur")
cat("    - Current Temp:", w_res$data$current$temperature_c, "°C | Condition:", w_res$data$current$weather_condition, "\n")
cat("    - Daily Forecast Days:", w_res$data$forecast_days_count, "\n")
stopifnot(w_res$success == TRUE)
stopifnot(!is.null(w_res$data$current$temperature_c))
stopifnot(w_res$data$forecast_days_count >= 7)
cat("    [PASS] Live destination weather and 7-day forecast verified.\n")

# [3] Test World Bank Indicators
cat("\n[3] Testing World Bank Indicators API (India)...\n")
wb_res <- get_world_bank_indicators(start_year = 2015, end_year = 2024)
cat("    - Indicators Assessed:", wb_res$data$summary$total_indicators_assessed, "\n")
cat("    - Available Indicators:", wb_res$data$summary$available_indicators_count, "\n")
cat("    - Archived / Retired Indicators:", wb_res$data$summary$unavailable_or_archived_count, "\n")
cat("    - 2024 GDP Growth:", wb_res$data$summary$national_gdp_growth_2024, "\n")
cat("    - 2024 Services Employment Share:", wb_res$data$summary$services_employment_share_2024, "\n")
stopifnot(wb_res$success == TRUE)
stopifnot(wb_res$data$summary$available_indicators_count >= 3)
# Confirm EN.ATM.CO2E.PC is correctly excluded/reported as archived
stopifnot(wb_res$data$indicators[["EN.ATM.CO2E.PC"]]$available == FALSE)
cat("    - EN.ATM.CO2E.PC correctly flagged:", wb_res$data$indicators[["EN.ATM.CO2E.PC"]]$status, "\n")
cat("    [PASS] World Bank indicators and scientific caveats verified.\n")

# [4] Test data.gov.in Integration & Safe Unconfigured Mode
cat("\n[4] Testing data.gov.in Integration & Handling...\n")
gov_res <- get_data_gov_data(limit = 5)
cat("    - Data Status:", gov_res$data_status, "\n")
cat("    - Source:", gov_res$source, "\n")
stopifnot(gov_res$data_status %in% c("not_configured", "available"))
if (gov_res$data_status == "not_configured") {
  cat("    - Safe Unconfigured Handling:", gov_res$error, "\n")
  cat("    - Verified Catalog Count:", length(gov_res$data$catalog), "\n")
  stopifnot(length(gov_res$data$catalog) >= 3)
}
cat("    [PASS] data.gov.in safe handling and catalog verified.\n")

# [5] Test India Air Quality API (XKDR Forum)
cat("\n[5] Testing India Air Quality API (XKDR Forum) Handling...\n")
aqi_stat_res <- get_air_quality_stations()
cat("    - Stations Status:", aqi_stat_res$data_status, "\n")
stopifnot(length(aqi_stat_res$data$stations) >= 5)
cat("    - Tourist Presets Count:", length(aqi_stat_res$data$stations), "\n")

aqi_meas_res <- get_air_quality_measurements(station_id = "site_jaipur_police_comm", pollutant = "pm25")
cat("    - Measurements Status:", aqi_meas_res$data_status, "\n")
cat("    - Data Quality Notice Present:", !is.null(aqi_meas_res$data$scientific_caveats$raw_concentration_rule), "\n")
stopifnot(!is.null(aqi_meas_res$data$scientific_caveats))
cat("    [PASS] Air quality station directory and data quality rules verified.\n")

# [6] Test API Status Health Probe
cat("\n[6] Testing API Status Health Probes...\n")
status_res <- get_external_api_status()
cat("    - Total Providers:", status_res$data$summary$total_providers, "\n")
cat("    - Connected Providers:", status_res$data$summary$connected_count, "\n")
cat("    - Open-Meteo Status:", status_res$data$providers$open_meteo$status, "\n")
cat("    - World Bank Status:", status_res$data$providers$world_bank$status, "\n")
cat("    - data.gov.in Status:", status_res$data$providers$data_gov$status, "\n")
cat("    - XKDR Forum Status:", status_res$data$providers$xkdr_aqi$status, "\n")
stopifnot(status_res$data$providers$open_meteo$is_connected == TRUE)
stopifnot(status_res$data$providers$world_bank$is_connected == TRUE)
cat("    [PASS] Provider connectivity audit passed.\n")

cat("\n=======================================================\n")
cat("   ALL MODULE 4 EXTERNAL API TESTS PASSED (100% PASS)  \n")
cat("=======================================================\n\n")
