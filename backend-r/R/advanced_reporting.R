# ==============================================================================
# TourismR Analytics Platform - Advanced Dashboard, Destination Comparison & Export
# File: R/advanced_reporting.R
# Module 5: Multi-Module Filtering, Destination Comparison & Documented Exports
# Governance:
#   - Uses verified CSV compendium tables and live Module 4 API feeds only
#   - Zero synthetic/fabricated metrics or environmental zero-imputation
#   - Strict separation: DTV/FTV vs FTA/NRI/ITA, INR vs USD, Direct vs Indirect
#   - Preserves provenance, source attribution, observation dates & timestamps
# ==============================================================================

suppressPackageStartupMessages({
  library(jsonlite)
  library(readr)
  library(dplyr)
})

if (!exists("load_raw_dataset", mode = "function")) {
  if (file.exists("R/data_loader.R")) {
    source("R/data_loader.R")
  } else if (file.exists("backend-r/R/data_loader.R")) {
    source("backend-r/R/data_loader.R")
  }
}

# Ensure writexl user library path is discoverable on Windows
.ensure_user_r_lib <- function() {
  user_lib <- path.expand("~/AppData/Local/R/win-library/4.6")
  if (dir.exists(user_lib) && !(normalizePath(user_lib, winslash = "/", mustWork = FALSE) %in%
      normalizePath(.libPaths(), winslash = "/", mustWork = FALSE))) {
    .libPaths(c(user_lib, .libPaths()))
  }
}

# ------------------------------------------------------------------------------
# Curated Destination Registry Linking Verified State Stats, Monuments & APIs
# Notice: Only exact published Table 4.2.2 monument names in that city are linked.
# ------------------------------------------------------------------------------
MODULE5_DESTINATION_CATALOG <- list(
  list(
    id = "jaipur", name = "Jaipur", state_ut = "Rajasthan", region = "North",
    category = "Heritage", latitude = 26.9196, longitude = 75.7878,
    aq_station_id = "site_1393", aq_city_match = "Jaipur",
    asi_monuments = character(0),
    asi_city_note = "Jaipur monuments (Amber/Hawa Mahal) are state-managed rather than Compendium Table 4.2.2 ASI Top 10; Rajasthan's Table 4.2.2 entry is Baori at Abhaneri (Dausa district)."
  ),
  list(
    id = "agra", name = "Agra", state_ut = "Uttar Pradesh", region = "North",
    category = "Heritage", latitude = 27.1767, longitude = 78.0081,
    aq_station_id = "site_5464", aq_city_match = "Agra",
    asi_monuments = c("Taj Mahal", "Agra Fort", "Fatehpur Sikri", "Itimad-ud-Daulah Tomb"),
    asi_city_note = "Compendium Table 4.2.2 (FY 2024-25) reports Taj Mahal, Agra Fort, Fatehpur Sikri, and Itimad-ud-Daulah Tomb footfalls directly."
  ),
  list(
    id = "delhi", name = "Delhi", state_ut = "Delhi", region = "North",
    category = "Urban & Cultural", latitude = 28.6139, longitude = 77.2090,
    aq_station_id = "site_5024", aq_city_match = "Delhi",
    asi_monuments = c("Qutub Minar", "Red Fort", "Humayuns Tomb"),
    asi_city_note = "Compendium Table 4.2.2 (FY 2024-25) reports Qutub Minar, Red Fort, and Humayuns Tomb footfalls."
  ),
  list(
    id = "varanasi", name = "Varanasi", state_ut = "Uttar Pradesh", region = "North",
    category = "Spiritual", latitude = 25.3176, longitude = 82.9739,
    aq_station_id = "site_273", aq_city_match = "Varanasi",
    asi_monuments = character(0),
    asi_city_note = "Not listed in Compendium Table 4.2.2 Top 10 ASI ticketed monuments for FY 2024-25; state-level context provided by Uttar Pradesh (Table 4.1.2)."
  ),
  list(
    id = "srinagar", name = "Srinagar", state_ut = "Jammu & Kashmir", region = "North",
    category = "Hill Station", latitude = 34.0837, longitude = 74.7973,
    aq_station_id = "site_6061", aq_city_match = "Srinagar",
    asi_monuments = character(0),
    asi_city_note = "Not listed in Compendium Table 4.2.2 Top 10 ASI ticketed monuments; UT context provided by Jammu & Kashmir (Table 4.1.2)."
  ),
  list(
    id = "shimla", name = "Shimla", state_ut = "Himachal Pradesh", region = "North",
    category = "Hill Station", latitude = 31.1048, longitude = 77.1734,
    aq_station_id = "", aq_city_match = "Shimla",
    asi_monuments = character(0),
    asi_city_note = "Not listed in Compendium Table 4.2.2 Top 10 ASI ticketed monuments; state context provided by Himachal Pradesh (Table 4.1.2)."
  ),
  list(
    id = "kolkata", name = "Kolkata", state_ut = "West Bengal", region = "East",
    category = "Urban & Cultural", latitude = 22.5726, longitude = 88.3639,
    aq_station_id = "site_5238", aq_city_match = "Kolkata",
    asi_monuments = character(0),
    asi_city_note = "Not listed in Compendium Table 4.2.2 Top 10 ASI ticketed monuments; state context provided by West Bengal (Table 4.1.2)."
  ),
  list(
    id = "konark", name = "Konark", state_ut = "Odisha", region = "East",
    category = "Heritage", latitude = 19.8876, longitude = 86.0945,
    aq_station_id = "", aq_city_match = "Puri",
    asi_monuments = c("Sun Temple, Konarak"),
    asi_city_note = "Compendium Table 4.2.2 (FY 2024-25) ranks Sun Temple, Konarak #2 nationally for domestic ticketed visits (3,571,289)."
  ),
  list(
    id = "goa", name = "Goa (Panaji)", state_ut = "Goa", region = "West & Central",
    category = "Coastal", latitude = 15.4909, longitude = 73.8278,
    aq_station_id = "", aq_city_match = "Panaji",
    asi_monuments = c("Upper Fort Aguada"),
    asi_city_note = "Compendium Table 4.2.2 (FY 2024-25) reports Upper Fort Aguada domestic footfalls (1,358,790)."
  ),
  list(
    id = "aurangabad", name = "Aurangabad", state_ut = "Maharashtra", region = "West & Central",
    category = "Heritage", latitude = 19.8762, longitude = 75.3433,
    aq_station_id = "", aq_city_match = "Aurangabad",
    asi_monuments = c("Tomb of Rabia Durani (Bibi Ka Maqbara)", "Ellora Caves"),
    asi_city_note = "Compendium Table 4.2.2 (FY 2024-25) reports Bibi Ka Maqbara and Ellora Caves domestic visits."
  ),
  list(
    id = "kochi", name = "Kochi", state_ut = "Kerala", region = "South",
    category = "Coastal", latitude = 9.9312, longitude = 76.2673,
    aq_station_id = "", aq_city_match = "Kochi",
    asi_monuments = character(0),
    asi_city_note = "Not listed in Compendium Table 4.2.2 Top 10 ASI ticketed monuments; state context provided by Kerala (Table 4.1.2)."
  ),
  list(
    id = "hyderabad", name = "Hyderabad", state_ut = "Telangana", region = "South",
    category = "Urban & Cultural", latitude = 17.3850, longitude = 78.4867,
    aq_station_id = "", aq_city_match = "Hyderabad",
    asi_monuments = c("Golconda Fort", "Charminar"),
    asi_city_note = "Compendium Table 4.2.2 (FY 2024-25) reports Golconda Fort (1,563,524) and Charminar (1,343,503) domestic footfalls."
  )
)

#' Null-coalescing infix helper local to Module 5
.m5_or <- function(x, y) {
  if (is.null(x) || length(x) == 0) return(y)
  if (is.atomic(x) && length(x) == 1 && (is.na(x) || (is.character(x) && !nzchar(x)))) return(y)
  x
}

#' Return Module 5 Filter Options & Destination Catalog
get_module5_catalog <- function() {
  raw_dir <- resolve_raw_data_dir()
  df_state <- load_raw_dataset("03_state_ut_visits_2023_2024.csv", raw_dir = raw_dir)
  df_trends <- load_raw_dataset("02_national_domestic_foreign_visits_annual.csv", raw_dir = raw_dir)
  df_inb <- load_raw_dataset("01_national_inbound_tourism_annual.csv", raw_dir = raw_dir)
  df_month <- load_raw_dataset("04_monthly_foreign_tourist_arrivals.csv", raw_dir = raw_dir)

  all_years <- sort(unique(c(as.integer(df_trends$year), as.integer(df_inb$year))), decreasing = TRUE)

  list(
    status = "ok",
    destinations = MODULE5_DESTINATION_CATALOG,
    states_uts = sort(unique(as.character(df_state$state_ut))),
    regions = sort(unique(as.character(df_state$region))),
    years = all_years,
    months = as.character(df_month$month),
    visitor_categories = c("All Categories", "DTV (Domestic Visits)", "FTV (Foreign Visits)", "FTA (Foreign Arrivals)", "NRI (Non-Resident Indian)", "ITA (International Arrivals)"),
    data_sources = c("All Sources", "Ministry of Tourism Compendium 2025", "Module 3 Statistical Forecasts", "Open-Meteo Weather API", "World Bank WDI API", "data.gov.in OGD API", "XKDR CPCB Air Quality API"),
    environmental_indicators = c("All Available", "PM2.5 (µg/m³)", "PM10 (µg/m³)", "NO2 (µg/m³)", "SO2 (µg/m³)", "CO (mg/m³)", "Ozone (µg/m³)", "Compendium Gap Audit (Energy/Water/Waste/GHG)"),
    provenance = list(
      source = "TourismR Compendium 2025 & Module 4 Gateway Registry",
      generated_at = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
    )
  )
}

#' Match a destination entry from query token (id or name)
.resolve_dest_entry <- function(token) {
  tok <- tolower(trimws(as.character(token)))
  for (d in MODULE5_DESTINATION_CATALOG) {
    if (tolower(d$id) == tok || tolower(d$name) == tok || grepl(tok, tolower(d$name), fixed = TRUE)) {
      return(d)
    }
  }
  NULL
}

#' Live Destination Multi-Domain Comparison
#' Combines State Compendium volume, exact ASI Monument footfalls, Open-Meteo weather,
#' XKDR CPCB air quality, and monitoring station infrastructure without mixing incompatible units.
compare_destinations <- function(destinations = c("Jaipur", "Agra", "Delhi", "Goa (Panaji)"), pollutant = "pm25") {
  if (length(destinations) == 1 && grepl(",", destinations)) {
    destinations <- trimws(unlist(strsplit(destinations, ",")))
  }
  destinations <- destinations[nzchar(trimws(destinations))]
  if (length(destinations) == 0) destinations <- c("Jaipur", "Agra", "Delhi", "Goa (Panaji)")
  if (length(destinations) > 5) destinations <- destinations[1:5]

  cache_key <- sprintf("m5_compare_%s_%s", gsub("[^A-Za-z0-9_]", "_", paste(destinations, collapse = "__")), tolower(pollutant))
  if (exists("http_cache_get", mode = "function")) {
    cached_cmp <- http_cache_get(cache_key, max_age_seconds = 300)
    if (!is.null(cached_cmp)) return(cached_cmp)
  }

  raw_dir <- resolve_raw_data_dir()
  df_state <- load_raw_dataset("03_state_ut_visits_2023_2024.csv", raw_dir = raw_dir)
  df_mon <- load_raw_dataset("11_top_asi_monuments_2024_25.csv", raw_dir = raw_dir)

  # Load live XKDR station directory once to count infrastructure coverage & match cities dynamically
  aq_stations_resp <- tryCatch({
    if (exists("get_air_quality_stations", mode = "function")) get_air_quality_stations() else NULL
  }, error = function(e) NULL)

  aq_stations_df <- NULL
  aq_key_active <- FALSE
  if (!is.null(aq_stations_resp) && isTRUE(aq_stations_resp$success) && !is.null(aq_stations_resp$data$stations)) {
    aq_key_active <- isTRUE(aq_stations_resp$data$configured)
    st_raw <- aq_stations_resp$data$stations
    if (is.data.frame(st_raw)) {
      aq_stations_df <- st_raw
    } else if (is.list(st_raw) && length(st_raw) > 0) {
      aq_stations_df <- tryCatch(dplyr::bind_rows(lapply(st_raw, as.data.frame)), error = function(e) NULL)
    }
  }

  poll_meta <- if (exists("POLLUTANT_METADATA") && !is.null(POLLUTANT_METADATA[[tolower(pollutant)]])) {
    POLLUTANT_METADATA[[tolower(pollutant)]]
  } else {
    list(code = pollutant, name = toupper(pollutant), unit = "µg/m³")
  }

  retrieved_at <- format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")

  items <- lapply(destinations, function(dest_tok) {
    entry <- .resolve_dest_entry(dest_tok)
    if (is.null(entry)) {
      return(list(
        requested_name = dest_tok,
        matched = FALSE,
        error = sprintf("Destination '%s' not found in Module 5 verified destination registry.", dest_tok)
      ))
    }

    # 1. State/UT Visits from Compendium Table 4.1.2
    st_row <- df_state[df_state$state_ut == entry$state_ut, ]
    state_stats <- if (nrow(st_row) > 0) {
      r <- st_row[1, ]
      list(
        available = TRUE,
        geographic_scope = "State/UT Aggregate (Not City-Only)",
        state_ut = as.character(r$state_ut),
        region = as.character(r$region),
        year = 2024L,
        domestic_visits_2024_million = as.numeric(r$domestic_visits_2024_million),
        foreign_visits_2024_million = as.numeric(r$foreign_visits_2024_million),
        domestic_visits_2023_million = as.numeric(r$domestic_visits_2023_million),
        foreign_visits_2023_million = as.numeric(r$foreign_visits_2023_million),
        domestic_growth_2024_pct = as.numeric(r$domestic_visits_growth_2024_pct),
        foreign_growth_2024_pct = as.numeric(r$foreign_visits_growth_2024_pct),
        domestic_share_2024_pct = as.numeric(r$domestic_share_2024_pct),
        foreign_share_2024_pct = as.numeric(r$foreign_share_2024_pct),
        source_marker = if (!is.na(r$source_marker_or_note) && nzchar(trimws(r$source_marker_or_note))) as.character(r$source_marker_or_note) else NULL,
        unit = "Million Visits",
        source = "India Tourism Data Compendium 2025 (Table 4.1.2)"
      )
    } else {
      list(available = FALSE, reason = "State/UT row not matched in Table 4.1.2.")
    }

    # 2. City ASI Monuments from Compendium Table 4.2.2 (FY 2024-25)
    mon_matches <- list()
    dom_mon_total <- NA_real_
    for_mon_total <- NA_real_
    if (length(entry$asi_monuments) > 0) {
      sub_m <- df_mon[df_mon$monument %in% entry$asi_monuments, ]
      if (nrow(sub_m) > 0) {
        dom_rows <- sub_m[sub_m$visitor_category == "Domestic", ]
        for_rows <- sub_m[sub_m$visitor_category == "Foreign", ]
        if (nrow(dom_rows) > 0) dom_mon_total <- sum(as.numeric(dom_rows$visitors), na.rm = TRUE)
        if (nrow(for_rows) > 0) for_mon_total <- sum(as.numeric(for_rows$visitors), na.rm = TRUE)
        mon_matches <- lapply(seq_len(nrow(sub_m)), function(idx) {
          mr <- sub_m[idx, ]
          list(
            monument = as.character(mr$monument),
            category = as.character(mr$visitor_category),
            rank = as.integer(mr$rank),
            visitors = as.numeric(mr$visitors),
            share_within_category_pct = as.numeric(mr$share_within_category_pct),
            period = as.character(mr$period)
          )
        })
      }
    }

    asi_stats <- list(
      available = (length(mon_matches) > 0),
      period = "2024-25",
      monuments_count = length(unique(vapply(mon_matches, function(x) x$monument, character(1)))),
      domestic_monument_visits_2024_25 = if (!is.na(dom_mon_total)) dom_mon_total else NULL,
      foreign_monument_visits_2024_25 = if (!is.na(for_mon_total)) for_mon_total else NULL,
      records = mon_matches,
      unit = "Visitors (Ticketed Monument Footfalls)",
      note = entry$asi_city_note,
      source = "India Tourism Data Compendium 2025 (Table 4.2.2)"
    )

    # 3. Live Open-Meteo Weather Telemetry
    weather_res <- tryCatch({
      if (exists("get_destination_weather", mode = "function")) {
        w <- get_destination_weather(entry$latitude, entry$longitude, destination_name = entry$name)
        if (isTRUE(w$success) && !is.null(w$data$current)) {
          d1 <- if (!is.null(w$data$daily_forecast) && length(w$data$daily_forecast) > 0) w$data$daily_forecast[[1]] else NULL
          list(
            status = "available",
            temperature_c = w$data$current$temperature_c,
            apparent_temperature_c = w$data$current$apparent_temperature_c,
            relative_humidity_pct = w$data$current$relative_humidity_pct,
            wind_speed_kmh = w$data$current$wind_speed_kmh,
            precipitation_mm = w$data$current$precipitation_mm,
            weather_condition = w$data$current$weather_condition,
            elevation_m = w$data$coordinates$elevation,
            forecast_today_max_c = if (!is.null(d1)) d1$temperature_max_c else NULL,
            forecast_today_min_c = if (!is.null(d1)) d1$temperature_min_c else NULL,
            observed_time = w$data$current$time,
            retrieved_at_utc = retrieved_at,
            source = "Open-Meteo Weather API (CC-BY 4.0)"
          )
        } else {
          list(status = "unavailable", error = .m5_or(w$error, "Weather provider returned empty payload"), retrieved_at_utc = retrieved_at)
        }
      } else {
        list(status = "unavailable", error = "Weather integration not loaded")
      }
    }, error = function(e) {
      list(status = "unavailable", error = e$message, retrieved_at_utc = retrieved_at)
    })

    # 4. Live XKDR Air Quality & Monitoring Infrastructure
    city_stn_count <- 0L
    state_stn_count <- 0L
    resolved_stn_id <- entry$aq_station_id
    resolved_stn_name <- NULL

    if (!is.null(aq_stations_df) && nrow(aq_stations_df) > 0) {
      city_col <- if ("city_name" %in% names(aq_stations_df)) aq_stations_df$city_name else if ("city" %in% names(aq_stations_df)) aq_stations_df$city else rep("", nrow(aq_stations_df))
      state_col <- if ("state_name" %in% names(aq_stations_df)) aq_stations_df$state_name else if ("state" %in% names(aq_stations_df)) aq_stations_df$state else rep("", nrow(aq_stations_df))

      city_hits <- which(tolower(trimws(as.character(city_col))) == tolower(entry$aq_city_match))
      # Match state carefully allowing Jammu & Kashmir / Jammu And Kashmir equivalence
      norm_state <- tolower(gsub("&", "and", entry$state_ut))
      state_hits <- which(tolower(gsub("&", "and", trimws(as.character(state_col)))) == norm_state)

      city_stn_count <- length(city_hits)
      state_stn_count <- length(state_hits)

      if ((!nzchar(resolved_stn_id) || !(resolved_stn_id %in% aq_stations_df$station_id)) && length(city_hits) > 0) {
        # Choose active station with most historical rows if available
        if ("n_rows" %in% names(aq_stations_df)) {
          sub_hits <- aq_stations_df[city_hits, ]
          sub_hits <- sub_hits[order(as.numeric(sub_hits$n_rows), decreasing = TRUE), ]
          resolved_stn_id <- as.character(sub_hits$station_id[1])
          resolved_stn_name <- as.character(sub_hits$station_name[1])
        } else {
          resolved_stn_id <- as.character(aq_stations_df$station_id[city_hits[1]])
          resolved_stn_name <- as.character(aq_stations_df$station_name[city_hits[1]])
        }
      } else if (nzchar(resolved_stn_id) && resolved_stn_id %in% aq_stations_df$station_id) {
        idx <- which(aq_stations_df$station_id == resolved_stn_id)[1]
        resolved_stn_name <- as.character(aq_stations_df$station_name[idx])
      }
    }

    aq_res <- if (!aq_key_active) {
      list(status = "not_configured", error = "AQI_API_KEY not configured", retrieved_at_utc = retrieved_at)
    } else if (!nzchar(resolved_stn_id)) {
      list(
        status = "no_station_mapped",
        station_id = NULL,
        station_name = NULL,
        pollutant = poll_meta$name,
        unit = poll_meta$unit,
        latest_value = NULL,
        observed_at = NULL,
        error = sprintf("No CPCB CAAQM station mapped for %s in XKDR registry.", entry$aq_city_match),
        retrieved_at_utc = retrieved_at
      )
    } else {
      tryCatch({
        m_resp <- get_air_quality_measurements(station_id = resolved_stn_id, pollutant = pollutant)
        if (isTRUE(m_resp$success) && !is.null(m_resp$data$measurements)) {
          meas <- m_resp$data$measurements
          n_obs <- if (is.data.frame(meas)) nrow(meas) else length(meas)
          if (n_obs > 0) {
            latest_val <- if (is.data.frame(meas)) meas$value[n_obs] else meas[[n_obs]]$value
            latest_ts <- if (is.data.frame(meas)) {
              if ("collected_at" %in% names(meas)) meas$collected_at[n_obs] else meas$timestamp[n_obs]
            } else {
              .m5_or(meas[[n_obs]]$collected_at, meas[[n_obs]]$timestamp)
            }
            list(
              status = "available",
              station_id = resolved_stn_id,
              station_name = .m5_or(resolved_stn_name, m_resp$data$station$station_name),
              pollutant = poll_meta$name,
              unit = .m5_or(m_resp$data$pollutant$unit, poll_meta$unit),
              latest_value = round(as.numeric(latest_val), 2),
              observations_count = n_obs,
              observed_at = as.character(latest_ts),
              retrieved_at_utc = retrieved_at,
              source = "India Air Quality API (XKDR Forum / CPCB CAAQM)",
              caveat = "Raw physical mass concentration; preliminary telemetry, not composite AQI."
            )
          } else {
            list(
              status = "no_data_available",
              station_id = resolved_stn_id,
              station_name = .m5_or(resolved_stn_name, m_resp$data$station$station_name),
              pollutant = poll_meta$name,
              unit = poll_meta$unit,
              latest_value = NULL,
              observations_count = 0L,
              observed_at = NULL,
              note = "Station registered on CPCB network but returned 0 readings for this parameter in the active query window.",
              retrieved_at_utc = retrieved_at,
              source = "India Air Quality API (XKDR Forum / CPCB CAAQM)"
            )
          }
        } else {
          list(status = "unavailable", station_id = resolved_stn_id, error = .m5_or(m_resp$error, "Air quality fetch failed"), retrieved_at_utc = retrieved_at)
        }
      }, error = function(e) {
        list(status = "unavailable", station_id = resolved_stn_id, error = e$message, retrieved_at_utc = retrieved_at)
      })
    }

    # 5. Verified Infrastructure Information vs Unavailable Telemetry
    infrastructure <- list(
      cpcb_stations_in_city = city_stn_count,
      cpcb_stations_in_state = state_stn_count,
      compendium_top10_asi_monuments_in_city = asi_stats$monuments_count,
      hotel_accommodation_capacity = "Unavailable in Compendium (No active hospitality census dataset connected)",
      carrying_capacity_water_waste = "Unavailable in Compendium (Requires SEEA-TSA / ULB local facility data)"
    )

    list(
      matched = TRUE,
      id = entry$id,
      name = entry$name,
      category = entry$category,
      coordinates = list(latitude = entry$latitude, longitude = entry$longitude),
      state_tourism = state_stats,
      asi_monuments = asi_stats,
      weather = weather_res,
      air_quality = aq_res,
      infrastructure = infrastructure
    )
  })

  res_payload <- list(
    status = "ok",
    compared_count = length(items),
    pollutant_queried = poll_meta,
    retrieved_at_utc = retrieved_at,
    comparability_rules = list(
      geographic_scope_rule = "State/UT visit aggregates (Table 4.1.2) are kept strictly separate from city-level ASI monument footfalls (Table 4.2.2).",
      metric_separation_rule = "Domestic Tourist Visits (DTV), Foreign Tourist Visits (FTV), and Monument Visitors are reported in separate columns and never summed.",
      temporal_separation_rule = "Compendium tourism totals (CY 2024 / FY 2024-25) are separated from live Open-Meteo weather and XKDR/CPCB ambient air measurements."
    ),
    destinations = items
  )
  if (exists("http_cache_set", mode = "function")) {
    http_cache_set(cache_key, res_payload)
  }
  return(res_payload)
}

# ------------------------------------------------------------------------------
# Filtered Export Dataset Builders (Strict Provenance + Units + Timestamps)
# ------------------------------------------------------------------------------
build_filtered_export_frames <- function(
  dataset = "integrated_summary",
  state = NULL,
  destination = NULL,
  year = NULL,
  month = NULL,
  category = NULL,
  source_filter = NULL,
  env_indicator = NULL,
  compare = "Jaipur,Agra,Delhi,Goa (Panaji)",
  pollutant = "pm25"
) {
  raw_dir <- resolve_raw_data_dir()
  retrieved_at <- format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")

  norm_empty <- function(val) {
    if (is.null(val)) return("")
    v <- trimws(as.character(val))
    if (tolower(v) %in% c("", "all", "all states", "all years", "all months", "all categories", "all destinations", "all sources", "all available")) {
      return("")
    }
    v
  }

  f_state <- norm_empty(state)
  f_dest <- norm_empty(destination)
  f_year <- norm_empty(year)
  f_month <- norm_empty(month)
  f_cat <- norm_empty(category)
  f_src <- norm_empty(source_filter)
  f_env <- norm_empty(env_indicator)

  # Helper: Filter state df cleanly
  df_state <- load_raw_dataset("03_state_ut_visits_2023_2024.csv", raw_dir = raw_dir)
  state_filtered <- df_state
  if (nzchar(f_state)) {
    state_filtered <- state_filtered[tolower(state_filtered$state_ut) == tolower(f_state) |
                                     grepl(tolower(f_state), tolower(state_filtered$state_ut), fixed = TRUE), ]
  }
  if (nrow(state_filtered) > 0) {
    state_filtered$observation_years <- "2023-2024"
    state_filtered$unit <- "Million Visits (Destination Counts)"
    state_filtered$data_source <- "India Tourism Data Compendium 2025 (Table 4.1.2)"
    state_filtered$exported_at_utc <- retrieved_at
  }

  # Annual visitor & FEE frames filtered by year
  df_vis <- load_raw_dataset("02_national_domestic_foreign_visits_annual.csv", raw_dir = raw_dir)
  df_inb <- load_raw_dataset("01_national_inbound_tourism_annual.csv", raw_dir = raw_dir)
  df_fee <- load_raw_dataset("06_foreign_exchange_earnings_annual.csv", raw_dir = raw_dir)

  merged_annual <- merge(df_inb[, c("year", "foreign_tourist_arrivals_million", "fta_growth_pct", "nri_arrivals_million", "international_tourist_arrivals_million")],
                         df_vis[, c("year", "domestic_tourist_visits", "foreign_tourist_visits", "domestic_visits_growth_pct", "foreign_visits_growth_pct")],
                         by = "year", all = TRUE)
  merged_annual <- merge(merged_annual,
                         df_fee[, c("year", "foreign_exchange_earnings_inr_crore", "foreign_exchange_earnings_usd_million")],
                         by = "year", all = TRUE)
  merged_annual <- merged_annual[order(merged_annual$year), ]
  if (nzchar(f_year) && !is.na(suppressWarnings(as.integer(f_year)))) {
    yr_int <- as.integer(f_year)
    merged_annual <- merged_annual[merged_annual$year == yr_int, ]
  }
  if (nrow(merged_annual) > 0) {
    merged_annual$unit_dtv_ftv <- "Visits (Counts)"
    merged_annual$unit_fta_nri_ita <- "Million Persons (Arrivals)"
    merged_annual$unit_fee_inr <- "INR Crore"
    merged_annual$unit_fee_usd <- "USD Million"
    merged_annual$source_tables <- "Tables 2.1.1, 4.1.1, 2.9.1 (India Tourism Data Compendium 2025)"
    merged_annual$exported_at_utc <- retrieved_at
  }

  # Monthly seasonality frame filtered by month
  df_m_fta <- load_raw_dataset("04_monthly_foreign_tourist_arrivals.csv", raw_dir = raw_dir)
  df_m_fee <- load_raw_dataset("07_monthly_foreign_exchange_earnings.csv", raw_dir = raw_dir)
  df_m_fee <- df_m_fee[df_m_fee$row_type == "month", ]
  monthly_df <- merge(
    df_m_fta[, c("month", "foreign_tourist_arrivals_2019", "foreign_tourist_arrivals_2023", "foreign_tourist_arrivals_2024", "share_of_2024_annual_arrivals_pct")],
    df_m_fee[, c("month", "fee_inr_crore_2019", "fee_inr_crore_2023", "fee_inr_crore_2024", "share_of_2024_annual_fee_pct")],
    by = "month", sort = FALSE
  )
  monthly_df$month <- factor(monthly_df$month, levels = month.name)
  monthly_df <- monthly_df[order(monthly_df$month), ]
  monthly_df$month <- as.character(monthly_df$month)
  if (nzchar(f_month)) {
    monthly_df <- monthly_df[tolower(monthly_df$month) == tolower(f_month), ]
  }
  if (nrow(monthly_df) > 0) {
    monthly_df$observation_years <- "2019, 2023, 2024"
    monthly_df$unit_fta <- "Persons (Arrivals)"
    monthly_df$unit_fee <- "INR Crore"
    monthly_df$source_tables <- "Tables 2.2.1 & 2.9.2 (Compendium 2025)"
    monthly_df$exported_at_utc <- retrieved_at
  }

  # Forecast & Holdout frame using generate_tourism_forecast for DTV, FTV, FTA (3-year horizon + 80%/95% bounds)
  forecast_df <- if (exists("generate_tourism_forecast", mode = "function")) {
    rows_list <- list()
    for (s_key in c("domestic", "foreign", "arrivals")) {
      fc_obj <- tryCatch(generate_tourism_forecast(series_type = s_key, horizon = 3, model_choice = "auto"), error = function(e) NULL)
      if (!is.null(fc_obj) && !is.null(fc_obj$forecast_series)) {
        for (pt in fc_obj$forecast_series) {
          rows_list[[length(rows_list) + 1]] <- data.frame(
            series_code = toupper(s_key),
            indicator = fc_obj$indicator_name,
            forecast_year = as.integer(pt$year),
            point_forecast = as.numeric(pt$predicted_value),
            lower_80_ci = as.numeric(pt$lower_80),
            upper_80_ci = as.numeric(pt$upper_80),
            lower_95_ci = as.numeric(pt$lower_95),
            upper_95_ci = as.numeric(pt$upper_95),
            unit = fc_obj$unit,
            selected_model = fc_obj$selected_model$name,
            validation_rmse = as.numeric(fc_obj$selected_model$validation_rmse),
            validation_mape = as.numeric(fc_obj$selected_model$validation_mape),
            training_window = "2011-2024",
            source = "TourismR Module 3 Statistical Engine (forecast package)",
            exported_at_utc = retrieved_at,
            stringsAsFactors = FALSE
          )
        }
      }
    }
    if (length(rows_list) > 0) dplyr::bind_rows(rows_list) else data.frame()
  } else data.frame()

  # Destination Comparison live frame
  comp_res <- compare_destinations(destinations = compare, pollutant = pollutant)
  comp_rows <- lapply(comp_res$destinations, function(d) {
    if (!isTRUE(d$matched)) {
      return(data.frame(destination = d$requested_name, status = "not_matched", stringsAsFactors = FALSE))
    }
    data.frame(
      destination = d$name,
      state_ut = .m5_or(d$state_tourism$state_ut, ""),
      state_geographic_scope = "State/UT Aggregate",
      state_dtv_2024_million = .m5_or(d$state_tourism$domestic_visits_2024_million, NA_real_),
      state_ftv_2024_million = .m5_or(d$state_tourism$foreign_visits_2024_million, NA_real_),
      asi_monuments_domestic_2024_25 = .m5_or(d$asi_monuments$domestic_monument_visits_2024_25, NA_real_),
      asi_monuments_foreign_2024_25 = .m5_or(d$asi_monuments$foreign_monument_visits_2024_25, NA_real_),
      weather_temp_c = .m5_or(d$weather$temperature_c, NA_real_),
      weather_condition = .m5_or(d$weather$weather_condition, "Unavailable"),
      weather_observed_time = .m5_or(d$weather$observed_time, "Unavailable"),
      air_pollutant = .m5_or(d$air_quality$pollutant, ""),
      air_value = .m5_or(d$air_quality$latest_value, NA_real_),
      air_unit = .m5_or(d$air_quality$unit, ""),
      air_observed_at = .m5_or(d$air_quality$observed_at, .m5_or(d$air_quality$status, "Unavailable")),
      cpcb_stations_in_city = as.integer(.m5_or(d$infrastructure$cpcb_stations_in_city, 0L)),
      cpcb_stations_in_state = as.integer(.m5_or(d$infrastructure$cpcb_stations_in_state, 0L)),
      external_retrieved_at_utc = retrieved_at,
      stringsAsFactors = FALSE
    )
  })
  comp_df <- if (length(comp_rows) > 0) dplyr::bind_rows(comp_rows) else data.frame()

  # Environmental Gap Audit frame
  df_env <- load_raw_dataset("12_environmental_data_availability.csv", raw_dir = raw_dir)
  df_env$source <- "India Tourism Data Compendium 2025 (Gap Audit)"
  df_env$audited_at_utc <- retrieved_at

  # Executive Summary KPI sheet (always grounded)
  vis_ov <- if (exists("get_visitor_overview", mode = "function")) get_visitor_overview() else NULL
  imp_ov <- if (exists("get_impact_overview", mode = "function")) get_impact_overview() else NULL

  exec_df <- data.frame(
    metric_code = c("DTV", "FTV", "FTA", "NRI", "ITA", "FEE_INR", "FEE_USD", "TOURISM_DIRECT_GDP", "TOURISM_TOTAL_GDP", "TOURISM_DIRECT_JOBS", "TOURISM_TOTAL_JOBS"),
    metric_name = c(
      "Domestic Tourist Visits", "Foreign Tourist Visits", "Foreign Tourist Arrivals",
      "Non-Resident Indian Arrivals", "International Tourist Arrivals",
      "Foreign Exchange Earnings (INR)", "Foreign Exchange Earnings (USD)",
      "Direct Tourism GDP Share", "Direct + Indirect Tourism GDP Share",
      "Direct Tourism Employment", "Direct + Indirect Tourism Employment"
    ),
    value = c(
      if (!is.null(vis_ov)) vis_ov$dtv$formatted_value else "NA",
      if (!is.null(vis_ov)) vis_ov$ftv$formatted_value else "NA",
      if (!is.null(vis_ov)) vis_ov$fta$formatted_value else "NA",
      if (!is.null(vis_ov)) vis_ov$nri$formatted_value else "NA",
      if (!is.null(vis_ov)) vis_ov$ita$formatted_value else "NA",
      if (!is.null(imp_ov)) imp_ov$metrics$fee_inr$formatted_value else "NA",
      if (!is.null(imp_ov)) imp_ov$metrics$fee_usd$formatted_value else "NA",
      if (!is.null(imp_ov)) sprintf("%.2f%%", imp_ov$metrics$tourism_gdp$direct_share_pct) else "NA",
      if (!is.null(imp_ov)) sprintf("%.2f%%", imp_ov$metrics$tourism_gdp$total_share_pct) else "NA",
      if (!is.null(imp_ov)) sprintf("%.2f Million", imp_ov$metrics$tourism_employment$direct_jobs_million) else "NA",
      if (!is.null(imp_ov)) sprintf("%.2f Million", imp_ov$metrics$tourism_employment$total_jobs_million) else "NA"
    ),
    unit = c(
      "Visits (Counts)", "Visits (Counts)", "Persons (Arrivals)", "Persons (Arrivals)", "Persons (Arrivals)",
      "INR Crore", "USD Million", "% of National GDP", "% of National GDP", "Million Persons", "Million Persons"
    ),
    observation_period = c("2024", "2024", "2024", "2024", "2024", "2024", "2024", "2023-24 P", "2023-24 P", "2023-24 P", "2023-24 P"),
    source_reference = c(
      "Compendium 2025 Table 4.1.1", "Compendium 2025 Table 4.1.1", "Compendium 2025 Table 2.1.1",
      "Compendium 2025 Table 2.1.1", "Compendium 2025 Table 2.1.1", "Compendium 2025 Table 2.9.1",
      "Compendium 2025 Table 2.9.1", "Compendium 2025 Table 7.4.1 (TSA)", "Compendium 2025 Table 7.4.1 (TSA)",
      "Compendium 2025 Table 7.4.2 (TSA)", "Compendium 2025 Table 7.4.2 (TSA)"
    ),
    exported_at_utc = retrieved_at,
    stringsAsFactors = FALSE
  )

  # Provenance sheet
  prov_df <- data.frame(
    series_or_provider = c(
      "Ministry of Tourism Historical Compendium 2025",
      "Module 3 Statistical Forecasting Engine",
      "Open-Meteo Weather & Geocoding API",
      "World Bank WDI API v2",
      "data.gov.in OGD Active Resource (3b01bcb8)",
      "India Air Quality API (XKDR Forum / CPCB CAAQM)"
    ),
    observation_window = c(
      "1981/1991–2024 (Annual); 2019, 2023, 2024 (Monthly); 2024-25 (ASI Top 10)",
      "2011–2024 Continuous Training -> 2025–2029 Projections",
      "Real-time Hourly & 7-Day Daily Forecast (Asia/Kolkata)",
      "2005–2024 (GDP/Services); ends 2019 (Arrivals) & 2020 (Receipts $13.413B)",
      "Created 2016-04-08; Live Hourly Updates",
      "Live / Active CPCB CAAQMS Window across 647 stations"
    ),
    filters_applied = sprintf("State='%s' | Dest='%s' | Year='%s' | Month='%s' | Cat='%s' | Src='%s' | Env='%s'",
                              f_state, f_dest, f_year, f_month, f_cat, f_src, f_env),
    retrieval_timestamp_utc = retrieved_at,
    integrity_rule = "Zero synthetic values; DTV/FTV kept separate from FTA/ITA; INR separate from USD; Direct separate from Indirect; World Bank CY 2020 receipts separate from MoT CY 2024 FEE.",
    stringsAsFactors = FALSE
  )

  # Select primary dataset for CSV export
  primary_df <- switch(
    tolower(trimws(dataset)),
    "state_visits" = state_filtered,
    "annual_trends" = merged_annual,
    "monthly_seasonality" = monthly_df,
    "forecasts" = forecast_df,
    "destination_comparison" = comp_df,
    "environmental_audit" = df_env,
    "integrated_summary" = exec_df,
    state_filtered
  )

  list(
    primary = primary_df,
    sheets = list(
      Executive_Summary = exec_df,
      Filtered_States_UTs = state_filtered,
      Annual_Tourism_Trends = merged_annual,
      Monthly_Seasonality = monthly_df,
      Forecasts_ARIMA_ETS = forecast_df,
      Destination_Comparison = comp_df,
      Environmental_Gap_Audit = df_env,
      Provenance_Metadata = prov_df
    ),
    retrieved_at_utc = retrieved_at
  )
}

#' Render Clean CSV String from Filtered Dataset
export_filtered_csv <- function(...) {
  bundle <- build_filtered_export_frames(...)
  df <- bundle$primary
  if (is.null(df) || !is.data.frame(df) || nrow(df) == 0) {
    df <- data.frame(notice = "No verified records matched the active filters.", exported_at_utc = bundle$retrieved_at_utc)
  }
  paste(utils::capture.output(utils::write.csv(df, row.names = FALSE, na = "")), collapse = "\n")
}

#' Generate Multi-Sheet Native XLSX Bytes using writexl
export_filtered_excel_bytes <- function(...) {
  .ensure_user_r_lib()
  if (!requireNamespace("writexl", quietly = TRUE)) {
    stop("R package 'writexl' is required for Excel (.xlsx) generation but was not found.")
  }
  bundle <- build_filtered_export_frames(...)
  sheets <- lapply(bundle$sheets, function(df) {
    if (is.null(df) || !is.data.frame(df) || nrow(df) == 0) {
      data.frame(notice = "No verified observations matched the active filters.", exported_at_utc = bundle$retrieved_at_utc)
    } else {
      df
    }
  })
  tmp <- tempfile(fileext = ".xlsx")
  on.exit(unlink(tmp), add = TRUE)
  writexl::write_xlsx(sheets, path = tmp)
  readBin(tmp, what = "raw", n = file.info(tmp)$size)
}
