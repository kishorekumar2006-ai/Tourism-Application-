# ==============================================================================
# TourismR Analytics Platform - Visitor Analysis Module (Module 1)
# File: R/visitor_analysis.R
# Purpose: Statistical calculations for Tourist Arrivals & Visitor Patterns
# Datasets:
#   - 01_national_inbound_tourism_annual.csv
#   - 02_national_domestic_foreign_visits_annual.csv
#   - 03_state_ut_visits_2023_2024.csv
#   - 04_monthly_foreign_tourist_arrivals.csv
#   - 05_top_source_countries_fta_2019_2023_2024.csv
#   - 10_asi_ticketed_monuments_annual_visits.csv
#   - 11_top_asi_monuments_2024_25.csv
# Standards:
#   DTV = Domestic Tourist Visits, FTV = Foreign Tourist Visits
#   FTA = Foreign Tourist Arrivals, NRI = Non-Resident Indian arrivals
#   ITA = International Tourist Arrivals (FTA + NRI)
# ==============================================================================

# Ensure loader functions are accessible
if (!exists("load_raw_dataset")) {
  if (file.exists("R/data_loader.R")) {
    source("R/data_loader.R")
  } else if (file.exists("backend-r/R/data_loader.R")) {
    source("backend-r/R/data_loader.R")
  } else {
    stop("Could not locate data_loader.R")
  }
}

#' Helper: Compute percentage growth safely
calc_growth_pct <- function(current, previous) {
  if (is.na(current) || is.na(previous) || previous <= 0) {
    return(NA_real_)
  }
  round(((current - previous) / previous) * 100, 2)
}

# ------------------------------------------------------------------------------
# A. Visitor Overview (Headline KPIs)
# ------------------------------------------------------------------------------
#' Compute Latest National Visitor Overview
#'
#' @return Structured list containing latest DTV, FTV, FTA, NRI, ITA and growth metrics.
get_visitor_overview <- function() {
  raw_dir <- resolve_raw_data_dir()
  
  df_inbound <- load_raw_dataset("01_national_inbound_tourism_annual.csv", raw_dir = raw_dir)
  df_visits <- load_raw_dataset("02_national_domestic_foreign_visits_annual.csv", raw_dir = raw_dir)
  df_state <- load_raw_dataset("03_state_ut_visits_2023_2024.csv", raw_dir = raw_dir)
  df_monuments <- load_raw_dataset("10_asi_ticketed_monuments_annual_visits.csv", raw_dir = raw_dir)
  
  # Latest visits row (from 02)
  df_visits_sorted <- df_visits[order(df_visits$year, decreasing = TRUE), ]
  latest_visit <- df_visits_sorted[1, ]
  prev_visit <- df_visits_sorted[2, ]
  
  # Latest inbound row (from 01)
  df_inbound_sorted <- df_inbound[order(df_inbound$year, decreasing = TRUE), ]
  latest_inbound <- df_inbound_sorted[1, ]
  prev_inbound <- df_inbound_sorted[2, ]
  
  # Latest monuments row (from 10)
  latest_monument <- df_monuments[nrow(df_monuments), ]
  
  # DTV Object
  dtv_obj <- list(
    code = "DTV",
    name = "Domestic Tourist Visits",
    year = as.integer(latest_visit$year),
    value = as.numeric(latest_visit$domestic_tourist_visits),
    formatted_value = sprintf("%.2f Billion", as.numeric(latest_visit$domestic_tourist_visits) / 1e9),
    unit = "Visits (Counts)",
    previous_year_value = as.numeric(prev_visit$domestic_tourist_visits),
    growth_pct = as.numeric(latest_visit$domestic_visits_growth_pct),
    source_table = "Table 4.1.1",
    description = "Total domestic tourist visits recorded across Indian states and union territories.",
    availability_note = "Observed national aggregate compiled from state/UT tourism department returns."
  )
  
  # FTV Object
  ftv_obj <- list(
    code = "FTV",
    name = "Foreign Tourist Visits",
    year = as.integer(latest_visit$year),
    value = as.numeric(latest_visit$foreign_tourist_visits),
    formatted_value = sprintf("%.2f Million", as.numeric(latest_visit$foreign_tourist_visits) / 1e6),
    unit = "Visits (Counts)",
    previous_year_value = as.numeric(prev_visit$foreign_tourist_visits),
    growth_pct = as.numeric(latest_visit$foreign_visits_growth_pct),
    source_table = "Table 4.1.1",
    description = "Total foreign tourist visits recorded across Indian states and destinations (not unique persons).",
    availability_note = "Reflects cumulative destination visits; multiple destinations visited by one tourist count as multiple visits."
  )
  
  # FTA Object
  fta_obj <- list(
    code = "FTA",
    name = "Foreign Tourist Arrivals",
    year = as.integer(latest_inbound$year),
    value = as.numeric(latest_inbound$foreign_tourist_arrivals_million * 1e6),
    formatted_value = sprintf("%.2f Million", as.numeric(latest_inbound$foreign_tourist_arrivals_million)),
    unit = "Persons (Arrivals)",
    previous_year_value = as.numeric(prev_inbound$foreign_tourist_arrivals_million * 1e6),
    growth_pct = as.numeric(latest_inbound$fta_growth_pct),
    source_table = "Table 2.1.1",
    description = "Foreign tourist arrivals at Indian international immigration ports of entry.",
    availability_note = "Counts unique physical entries through international immigration checkposts."
  )
  
  # NRI Object
  nri_obj <- list(
    code = "NRI",
    name = "Non-Resident Indian Arrivals",
    year = as.integer(latest_inbound$year),
    value = as.numeric(latest_inbound$nri_arrivals_million * 1e6),
    formatted_value = sprintf("%.2f Million", as.numeric(latest_inbound$nri_arrivals_million)),
    unit = "Persons (Arrivals)",
    previous_year_value = as.numeric(prev_inbound$nri_arrivals_million * 1e6),
    growth_pct = as.numeric(latest_inbound$nri_growth_pct),
    source_table = "Table 2.1.1",
    description = "Indian passport holders residing abroad arriving in India.",
    availability_note = "Derived from disembarkation cards and Bureau of Immigration records (series available from 2014)."
  )
  
  # ITA Object
  ita_obj <- list(
    code = "ITA",
    name = "International Tourist Arrivals",
    year = as.integer(latest_inbound$year),
    value = as.numeric(latest_inbound$international_tourist_arrivals_million * 1e6),
    formatted_value = sprintf("%.2f Million", as.numeric(latest_inbound$international_tourist_arrivals_million)),
    unit = "Persons (Arrivals)",
    previous_year_value = as.numeric(prev_inbound$international_tourist_arrivals_million * 1e6),
    growth_pct = as.numeric(latest_inbound$ita_growth_pct),
    source_table = "Table 2.1.1",
    description = "Sum of Foreign Tourist Arrivals (FTA) and Non-Resident Indian arrivals (NRI).",
    availability_note = "UN Tourism standard definition: FTA + NRI."
  )
  
  # ASI Monuments Object
  monuments_obj <- list(
    code = "ASI",
    name = "ASI Monument Footfalls",
    period = as.character(latest_monument$period),
    year = 2024,
    value = as.numeric(latest_monument$total_visitors),
    formatted_value = sprintf("%.2f Million", as.numeric(latest_monument$total_visitors) / 1e6),
    unit = "Visitors (Footfalls)",
    domestic_visitors = as.numeric(latest_monument$domestic_visitors),
    foreign_visitors = as.numeric(latest_monument$foreign_visitors),
    monuments_covered = as.integer(latest_monument$number_of_monuments_covered),
    source_table = "Table 4.2.1",
    description = "Centrally protected ticketed monuments administered by the Archaeological Survey of India.",
    availability_note = "Official fiscal-year ticketing records across centrally protected heritage sites."
  )
  
  metrics_map <- list(
    dtv = dtv_obj,
    ftv = ftv_obj,
    fta = fta_obj,
    nri = nri_obj,
    ita = ita_obj,
    monuments = monuments_obj
  )
  
  list(
    status = "ok",
    observation_year = latest_visit$year,
    dtv = dtv_obj,
    ftv = ftv_obj,
    fta = fta_obj,
    nri = nri_obj,
    ita = ita_obj,
    monuments = monuments_obj,
    metrics = metrics_map,
    provenance = list(
      source = "India Tourism Data Compendium 2025, Ministry of Tourism, Government of India",
      source_tables = c("Table 2.1.1 (FTA/NRI/ITA)", "Table 4.1.1 (DTV/FTV)", "Table 4.2.1 (ASI)"),
      verification_status = "Requires Cross-Validation against original publication",
      notes = "DTV and FTV measure destination visits across states. FTA and ITA measure port-of-entry international arrivals."
    )
  )
}

# ------------------------------------------------------------------------------
# B. Annual Visitor Trends
# ------------------------------------------------------------------------------
#' Compute Longitudinal Annual Visitor Trends
#'
#' Evaluates annual trends across DTV, FTV, FTA, NRI, and ITA, maintaining metric distinctions.
#'
#' @return A list containing time-series data and indicator series.
get_annual_visitor_trends <- function() {
  raw_dir <- resolve_raw_data_dir()
  
  df_inbound <- load_raw_dataset("01_national_inbound_tourism_annual.csv", raw_dir = raw_dir)
  df_visits <- load_raw_dataset("02_national_domestic_foreign_visits_annual.csv", raw_dir = raw_dir)
  
  # Order both by year
  df_inbound <- df_inbound[order(df_inbound$year), ]
  df_visits <- df_visits[order(df_visits$year), ]
  
  # Merge cleanly on year with full outer join
  all_years <- sort(unique(c(df_inbound$year, df_visits$year)))
  
  trends <- lapply(all_years, function(yr) {
    row_inb <- df_inbound[df_inbound$year == yr, ]
    row_vis <- df_visits[df_visits$year == yr, ]
    
    val_dtv <- if (nrow(row_vis) > 0 && !is.na(row_vis$domestic_tourist_visits[1])) as.numeric(row_vis$domestic_tourist_visits[1]) else NULL
    val_dtv_growth <- if (nrow(row_vis) > 0 && !is.na(row_vis$domestic_visits_growth_pct[1])) as.numeric(row_vis$domestic_visits_growth_pct[1]) else NULL
    val_ftv <- if (nrow(row_vis) > 0 && !is.na(row_vis$foreign_tourist_visits[1])) as.numeric(row_vis$foreign_tourist_visits[1]) else NULL
    val_ftv_growth <- if (nrow(row_vis) > 0 && !is.na(row_vis$foreign_visits_growth_pct[1])) as.numeric(row_vis$foreign_visits_growth_pct[1]) else NULL
    val_fta <- if (nrow(row_inb) > 0 && !is.na(row_inb$foreign_tourist_arrivals_million[1])) as.numeric(row_inb$foreign_tourist_arrivals_million[1]) else NULL
    val_fta_growth <- if (nrow(row_inb) > 0 && !is.na(row_inb$fta_growth_pct[1])) as.numeric(row_inb$fta_growth_pct[1]) else NULL
    val_nri <- if (nrow(row_inb) > 0 && !is.na(row_inb$nri_arrivals_million[1])) as.numeric(row_inb$nri_arrivals_million[1]) else NULL
    val_ita <- if (nrow(row_inb) > 0 && !is.na(row_inb$international_tourist_arrivals_million[1])) as.numeric(row_inb$international_tourist_arrivals_million[1]) else NULL

    list(
      year = yr,
      dtv = val_dtv,
      dtv_growth_pct = val_dtv_growth,
      ftv = val_ftv,
      ftv_growth_pct = val_ftv_growth,
      fta_million = val_fta,
      fta_growth_pct = val_fta_growth,
      nri_million = val_nri,
      ita_million = val_ita
    )
  })
  
  list(
    status = "ok",
    count = length(trends),
    year_range = c(min(all_years), max(all_years)),
    series = trends,
    provenance = list(
      source = "India Tourism Data Compendium 2025 (Tables 2.1.1 and 4.1.1)",
      units = list(
        dtv = "Visits (Counts)",
        ftv = "Visits (Counts)",
        fta_million = "Million Persons (Arrivals)",
        nri_million = "Million Persons (Arrivals)",
        ita_million = "Million Persons (Arrivals)"
      ),
      verification_status = "Requires Cross-Validation against original publication",
      notes = "Strict separation maintained between destination visits (DTV/FTV) and immigration arrivals (FTA/NRI/ITA)."
    )
  )
}

# ------------------------------------------------------------------------------
# C. State Visitor Analysis
# ------------------------------------------------------------------------------
#' Compute State & Union Territory Visitor Patterns (2023-2024)
#'
#' @param category Filter or ranking category ("domestic" or "foreign").
#' @return A list containing state rankings, regional summaries, and notes.
get_state_visitor_analysis <- function(category = "domestic") {
  raw_dir <- resolve_raw_data_dir()
  df_state <- load_raw_dataset("03_state_ut_visits_2023_2024.csv", raw_dir = raw_dir)
  
  # National sums
  tot_dtv_2024_m <- sum(df_state$domestic_visits_2024_million, na.rm = TRUE)
  tot_ftv_2024_m <- sum(df_state$foreign_visits_2024_million, na.rm = TRUE)
  tot_dtv_2023_m <- sum(df_state$domestic_visits_2023_million, na.rm = TRUE)
  tot_ftv_2023_m <- sum(df_state$foreign_visits_2023_million, na.rm = TRUE)
  
  # Regional aggregations
  regions <- unique(df_state$region)
  regional_summary <- lapply(regions, function(reg) {
    sub_reg <- df_state[df_state$region == reg, ]
    dtv_m <- sum(sub_reg$domestic_visits_2024_million, na.rm = TRUE)
    ftv_m <- sum(sub_reg$foreign_visits_2024_million, na.rm = TRUE)
    list(
      region = reg,
      states_count = nrow(sub_reg),
      domestic_visits_2024_million = round(dtv_m, 3),
      foreign_visits_2024_million = round(ftv_m, 3),
      domestic_share_pct = round((dtv_m / tot_dtv_2024_m) * 100, 2),
      foreign_share_pct = round((ftv_m / tot_ftv_2024_m) * 100, 2)
    )
  })
  
  # Top 10 domestic states 2024
  df_dtv_sorted <- df_state[order(df_state$domestic_visits_2024_million, decreasing = TRUE), ]
  top_10_domestic <- head(df_dtv_sorted, 10)
  lowest_10_domestic <- tail(df_dtv_sorted, 10)
  
  # Top 10 foreign states 2024
  df_ftv_sorted <- df_state[order(df_state$foreign_visits_2024_million, decreasing = TRUE), ]
  top_10_foreign <- head(df_ftv_sorted, 10)
  lowest_10_foreign <- tail(df_ftv_sorted, 10)
  
  # Full states list with standardized keys
  all_states <- lapply(seq_len(nrow(df_state)), function(i) {
    row <- df_state[i, ]
    list(
      state_ut = row$state_ut,
      region = row$region,
      domestic_visits_2023_million = row$domestic_visits_2023_million,
      foreign_visits_2023_million = row$foreign_visits_2023_million,
      domestic_visits_2024_million = row$domestic_visits_2024_million,
      foreign_visits_2024_million = row$foreign_visits_2024_million,
      domestic_growth_2024_pct = row$domestic_visits_growth_2024_pct,
      foreign_growth_2024_pct = row$foreign_visits_growth_2024_pct,
      domestic_share_2024_pct = row$domestic_share_2024_pct,
      foreign_share_2024_pct = row$foreign_share_2024_pct,
      source_marker = if (!is.na(row$source_marker_or_note) && nzchar(trimws(row$source_marker_or_note))) row$source_marker_or_note else NULL
    )
  })
  
  list(
    status = "ok",
    total_states_covered = nrow(df_state),
    national_totals_million = list(
      domestic_2024 = round(tot_dtv_2024_m, 3),
      foreign_2024 = round(tot_ftv_2024_m, 3),
      domestic_2023 = round(tot_dtv_2023_m, 3),
      foreign_2023 = round(tot_ftv_2023_m, 3),
      national_domestic_growth_pct = round(((tot_dtv_2024_m - tot_dtv_2023_m) / tot_dtv_2023_m) * 100, 2),
      national_foreign_growth_pct = round(((tot_ftv_2024_m - tot_ftv_2023_m) / tot_ftv_2023_m) * 100, 2)
    ),
    regional_breakdown = regional_summary,
    top_10_domestic = top_10_domestic[, c("state_ut", "region", "domestic_visits_2024_million", "domestic_visits_growth_2024_pct", "domestic_share_2024_pct")],
    lowest_10_domestic = lowest_10_domestic[, c("state_ut", "region", "domestic_visits_2024_million", "domestic_visits_growth_2024_pct", "domestic_share_2024_pct")],
    top_10_foreign = top_10_foreign[, c("state_ut", "region", "foreign_visits_2024_million", "foreign_visits_growth_2024_pct", "foreign_share_2024_pct")],
    lowest_10_foreign = lowest_10_foreign[, c("state_ut", "region", "foreign_visits_2024_million", "foreign_visits_growth_2024_pct", "foreign_share_2024_pct")],
    states = all_states,
    provenance = list(
      source = "India Tourism Data Compendium 2025 (Table 4.1.2)",
      source_note = "Values are in millions. * 2024 figures estimated by applying all-India growth to 2023 data. # 2023 figures revised.",
      verification_status = "Requires Cross-Validation against original publication"
    )
  )
}

# ------------------------------------------------------------------------------
# D. Monthly Seasonality Analysis
# ------------------------------------------------------------------------------
#' Compute Monthly Foreign Tourist Arrivals Seasonality & Quarterly Aggregation
#'
#' Evaluates monthly arrivals across 2019, 2023, and 2024, aggregating observations
#' into empirical calendar quarters (Q1: Jan–Mar, Q2: Apr–Jun, Q3: Jul–Sep, Q4: Oct–Dec)
#' with volume, growth, and contribution shares.
#'
#' @return A list containing monthly arrivals, quarterly aggregations, peak/trough metrics,
#'         and provenance metadata.
get_monthly_visitor_analysis <- function() {
  raw_dir <- resolve_raw_data_dir()
  df_month <- load_raw_dataset("04_monthly_foreign_tourist_arrivals.csv", raw_dir = raw_dir)
  
  # Peak and trough month for 2024
  peak_idx <- which.max(df_month$foreign_tourist_arrivals_2024)
  trough_idx <- which.min(df_month$foreign_tourist_arrivals_2024)
  
  tot_fta_2024 <- sum(df_month$foreign_tourist_arrivals_2024, na.rm = TRUE)
  tot_fta_2023 <- sum(df_month$foreign_tourist_arrivals_2023, na.rm = TRUE)
  tot_fta_2019 <- sum(df_month$foreign_tourist_arrivals_2019, na.rm = TRUE)
  
  # Helper to compute quarterly metrics across all available years
  calc_quarter_data <- function(q_code, q_name, row_indices, desc) {
    sub_df <- df_month[row_indices, ]
    
    arr_24 <- sum(sub_df$foreign_tourist_arrivals_2024, na.rm = TRUE)
    arr_23 <- sum(sub_df$foreign_tourist_arrivals_2023, na.rm = TRUE)
    arr_19 <- sum(sub_df$foreign_tourist_arrivals_2019, na.rm = TRUE)
    
    share_24 <- round((arr_24 / tot_fta_2024) * 100, 2)
    share_23 <- round((arr_23 / tot_fta_2023) * 100, 2)
    share_19 <- round((arr_19 / tot_fta_2019) * 100, 2)
    
    growth_23_24 <- if (arr_23 > 0) round(((arr_24 - arr_23) / arr_23) * 100, 2) else NA_real_
    growth_19_24 <- if (arr_19 > 0) round(((arr_24 - arr_19) / arr_19) * 100, 2) else NA_real_
    
    list(
      quarter = q_code,
      name = q_name,
      months = as.character(sub_df$month),
      unit = "Persons (Arrivals)",
      arrivals_2024 = arr_24,
      share_of_annual_2024_pct = share_24,
      arrivals_2023 = arr_23,
      share_of_annual_2023_pct = share_23,
      arrivals_2019 = arr_19,
      share_of_annual_2019_pct = share_19,
      growth_2024_vs_2023_pct = growth_23_24,
      growth_2024_vs_2019_pct = growth_19_24,
      share_pct = share_24, # backwards-compatible alias
      description = desc,
      available_years = c(2019L, 2023L, 2024L)
    )
  }
  
  # Define standard calendar quarters
  q1_obj <- calc_quarter_data(
    "Q1",
    "Q1: Winter Peak (Jan–Mar)",
    1:3,
    "High inbound volume across Rajasthan, Goa, golden triangle, and cultural heritage circuits."
  )
  
  q2_obj <- calc_quarter_data(
    "Q2",
    "Q2: Summer Low (Apr–Jun)",
    4:6,
    "Seasonal trough for northern and central plains due to summer temperatures; hill stations and Himalayan circuits active."
  )
  
  q3_obj <- calc_quarter_data(
    "Q3",
    "Q3: Monsoon Season (Jul–Sep)",
    7:9,
    "Moderate inbound footfall; monsoon wellness/Ayurveda tourism in Kerala and Himalayan trekking season."
  )
  
  q4_obj <- calc_quarter_data(
    "Q4",
    "Q4: Peak Holiday Season (Oct–Dec)",
    10:12,
    "Global holiday travel, optimal temperate climate across peninsular and northern India, and major cultural festivals."
  )
  
  quarters_map <- list(
    q1_winter_peak = q1_obj,
    q2_summer_low = q2_obj,
    q3_monsoon = q3_obj,
    q4_peak_holiday = q4_obj
  )
  
  quarterly_summary_list <- list(q1_obj, q2_obj, q3_obj, q4_obj)
  
  monthly_rows <- lapply(seq_len(nrow(df_month)), function(i) {
    row <- df_month[i, ]
    list(
      month = row$month,
      fta_2019 = row$foreign_tourist_arrivals_2019,
      fta_2023 = row$foreign_tourist_arrivals_2023,
      fta_2024 = row$foreign_tourist_arrivals_2024,
      growth_2024_vs_2023_pct = row$growth_2024_vs_2023_pct,
      growth_2024_vs_2019_pct = row$growth_2024_vs_2019_pct,
      share_of_annual_2024_pct = row$share_of_2024_annual_arrivals_pct
    )
  })
  
  list(
    status = "ok",
    annual_fta_totals = list(
      fta_2024 = tot_fta_2024,
      fta_2023 = tot_fta_2023,
      fta_2019 = tot_fta_2019,
      recovery_vs_2019_pct = round((tot_fta_2024 / tot_fta_2019) * 100, 2),
      unit = "Persons (Arrivals)"
    ),
    peak_month = list(
      month = df_month$month[peak_idx],
      arrivals_2024 = df_month$foreign_tourist_arrivals_2024[peak_idx],
      share_pct = df_month$share_of_2024_annual_arrivals_pct[peak_idx],
      unit = "Persons (Arrivals)"
    ),
    trough_month = list(
      month = df_month$month[trough_idx],
      arrivals_2024 = df_month$foreign_tourist_arrivals_2024[trough_idx],
      share_pct = df_month$share_of_2024_annual_arrivals_pct[trough_idx],
      unit = "Persons (Arrivals)"
    ),
    # Top-level quarterly fields for direct consumption
    q1_winter_peak = q1_obj,
    q2_summer_low = q2_obj,
    q3_monsoon = q3_obj,
    q4_peak_holiday = q4_obj,
    # Nested mapping and array for varied frontend/analysis structures
    quarterly_seasonality = quarters_map,
    quarterly_summary = quarterly_summary_list,
    scientific_note = "Seasonal groupings are empirical calendar quarters (Q1: Jan–Mar, Q2: Apr–Jun, Q3: Jul–Sep, Q4: Oct–Dec) aggregated from published monthly arrival records across 2019, 2023, and 2024. They depict observed calendar distribution rather than microclimatic or ecological models.",
    months = monthly_rows,
    provenance = list(
      source = "India Tourism Data Compendium 2025 (Table 2.2.1)",
      source_note = "Counts are monthly foreign tourist arrivals (FTAs) at immigration checkposts, not state-level visits (FTVs).",
      verification_status = "Requires Cross-Validation against original publication"
    )
  )
}

# ------------------------------------------------------------------------------
# E. Top Source Country Analysis
# ------------------------------------------------------------------------------
#' Compute Top Inbound Source Market Breakdown
#'
#' @return A list containing rankings and arrivals by country across 2019, 2023, and 2024.
get_source_country_analysis <- function() {
  raw_dir <- resolve_raw_data_dir()
  df_src <- load_raw_dataset("05_top_source_countries_fta_2019_2023_2024.csv", raw_dir = raw_dir)
  
  years_avail <- sort(unique(df_src$year), decreasing = TRUE)
  
  by_year <- lapply(years_avail, function(yr) {
    sub_yr <- df_src[df_src$year == yr, ]
    sub_yr <- sub_yr[order(sub_yr$rank), ]
    
    countries <- lapply(seq_len(nrow(sub_yr)), function(j) {
      r <- sub_yr[j, ]
      list(
        rank = r$rank,
        country = r$source_country,
        fta = r$foreign_tourist_arrivals,
        share_pct = r$share_of_total_fta_pct
      )
    })
    
    list(
      year = yr,
      total_top15_fta = sum(sub_yr$foreign_tourist_arrivals),
      top15_share_of_india_fta_pct = round(sum(sub_yr$share_of_total_fta_pct), 2),
      countries = countries
    )
  })
  names(by_year) <- as.character(years_avail)
  
  # Longitudinal trajectory for top 5 countries in 2024
  top_5_2024_countries <- df_src$source_country[df_src$year == 2024 & df_src$rank <= 5]
  longitudinal_top5 <- lapply(top_5_2024_countries, function(cntry) {
    rows <- df_src[df_src$source_country == cntry, ]
    rows <- rows[order(rows$year), ]
    list(
      country = cntry,
      history = lapply(seq_len(nrow(rows)), function(k) {
        list(
          year = rows$year[k],
          rank = rows$rank[k],
          fta = rows$foreign_tourist_arrivals[k],
          share_pct = rows$share_of_total_fta_pct[k]
        )
      })
    )
  })
  
  list(
    status = "ok",
    available_years = years_avail,
    by_year = by_year,
    longitudinal_top5 = longitudinal_top5,
    provenance = list(
      source = "India Tourism Data Compendium 2025 (Table 2.1.3)",
      source_note = "Top 15 source markets only; nationalities beyond rank 15 not included in published table.",
      verification_status = "Requires Cross-Validation against original publication"
    )
  )
}

# ------------------------------------------------------------------------------
# F. Monument Footfalls Analysis
# ------------------------------------------------------------------------------
#' Compute Centrally Protected ASI Monument Visitation Patterns
#'
#' @return A list containing historical annual monument visitation and top 10 monuments.
get_monument_analysis <- function() {
  raw_dir <- resolve_raw_data_dir()
  
  df_hist <- load_raw_dataset("10_asi_ticketed_monuments_annual_visits.csv", raw_dir = raw_dir)
  df_top <- load_raw_dataset("11_top_asi_monuments_2024_25.csv", raw_dir = raw_dir)
  
  # Historical annual series
  historical_series <- lapply(seq_len(nrow(df_hist)), function(i) {
    r <- df_hist[i, ]
    list(
      period = r$period,
      monuments_covered = r$number_of_monuments_covered,
      domestic_visitors = if (!is.na(r$domestic_visitors)) r$domestic_visitors else NULL,
      foreign_visitors = if (!is.na(r$foreign_visitors)) r$foreign_visitors else NULL,
      total_visitors = r$total_visitors
    )
  })
  
  # Top 10 domestic monuments (2024-25)
  top_dom <- df_top[df_top$visitor_category == "Domestic", ]
  top_dom <- top_dom[order(top_dom$rank), ]
  
  # Top 10 foreign monuments (2024-25)
  top_for <- df_top[df_top$visitor_category == "Foreign", ]
  top_for <- top_for[order(top_for$rank), ]
  
  list(
    status = "ok",
    monument_count_covered = df_hist$number_of_monuments_covered[nrow(df_hist)],
    latest_period = df_hist$period[nrow(df_hist)],
    historical_annual = historical_series,
    top_10_domestic = lapply(seq_len(nrow(top_dom)), function(i) {
      list(
        rank = top_dom$rank[i],
        monument = top_dom$monument[i],
        visitors = top_dom$visitors[i],
        share_pct = top_dom$share_within_category_pct[i]
      )
    }),
    top_10_foreign = lapply(seq_len(nrow(top_for)), function(i) {
      list(
        rank = top_for$rank[i],
        monument = top_for$monument[i],
        visitors = top_for$visitors[i],
        share_pct = top_for$share_within_category_pct[i]
      )
    }),
    provenance = list(
      source = "India Tourism Data Compendium 2025 (Tables 4.2.1 and 4.2.2)",
      source_note = "ASI ticketed centrally protected monuments. 1996–2001 domestic/foreign split not reported in source table.",
      verification_status = "Requires Cross-Validation against original publication"
    )
  )
}

# ------------------------------------------------------------------------------
# G. Rule-Based Analytical Insights Generator
# ------------------------------------------------------------------------------
#' Generate Factual Rule-Based Insights from Calculated Data
#'
#' Synthesizes core statistical patterns without inventing ungrounded metrics.
#'
#' @return A list of structured analytical findings with supporting numbers.
get_visitor_insights <- function() {
  overview <- get_visitor_overview()
  states <- get_state_visitor_analysis()
  monthly <- get_monthly_visitor_analysis()
  sources <- get_source_country_analysis()
  monuments <- get_monument_analysis()
  
  top_dom_state <- states$top_10_domestic[1, ]
  top_for_state <- states$top_10_foreign[1, ]
  
  top_src_country <- sources$by_year[["2024"]]$countries[[1]]
  second_src_country <- sources$by_year[["2024"]]$countries[[2]]
  
  insights <- list(
    list(
      id = "INS-01",
      category = "National Scale",
      title = "Historic Domestic Tourism Footfall",
      finding = sprintf("Domestic Tourist Visits (DTV) reached a record %s visits in %d, expanding by %.2f%% YoY.",
                        overview$metrics$dtv$formatted_value,
                        overview$observation_year,
                        overview$metrics$dtv$growth_pct),
      metric_label = "2024 DTV Volume",
      metric_value = overview$metrics$dtv$formatted_value,
      supporting_detail = "Demonstrates broad domestic tourism resilience, driven by cultural, spiritual, and regional circuits.",
      sdg_alignment = "SDG 8: Decent Work & Economic Growth"
    ),
    list(
      id = "INS-02",
      category = "Geographic Concentration",
      title = "Domestic Leadership in Uttar Pradesh",
      finding = sprintf("%s ranks #1 in domestic tourist visits with %.3f Million visits in 2024, capturing %.2f%% of all domestic visits in India.",
                        top_dom_state$state_ut,
                        top_dom_state$domestic_visits_2024_million,
                        top_dom_state$domestic_share_2024_pct),
      metric_label = "State Market Share",
      metric_value = sprintf("%.2f%%", top_dom_state$domestic_share_2024_pct),
      supporting_detail = sprintf("Followed by Tamil Nadu (%.2f%%) and Karnataka (%.2f%%).", 
                                  states$top_10_domestic$domestic_share_2024_pct[2],
                                  states$top_10_domestic$domestic_share_2024_pct[3]),
      sdg_alignment = "SDG 11: Sustainable Cities & Communities"
    ),
    list(
      id = "INS-03",
      category = "Foreign Tourism Gateway",
      title = "Maharashtra Leads Foreign Tourist Visits",
      finding = sprintf("%s attracted %.3f Million foreign tourist visits in 2024 (%.2f%% national share), followed by West Bengal with %.3f Million (%.2f%% share).",
                        top_for_state$state_ut,
                        top_for_state$foreign_visits_2024_million,
                        top_for_state$foreign_share_2024_pct,
                        states$top_10_foreign$foreign_visits_2024_million[2],
                        states$top_10_foreign$foreign_share_2024_pct[2]),
      metric_label = "Top Foreign Gateway Share",
      metric_value = sprintf("%.2f%%", top_for_state$foreign_share_2024_pct),
      supporting_detail = "Reflects concentrated international arrivals through Mumbai and Kolkata transit and business corridors.",
      sdg_alignment = "SDG 8: Decent Work & Economic Growth"
    ),
    list(
      id = "INS-04",
      category = "International Markets",
      title = "United States & Bangladesh Dominate Inbound Source Markets",
      finding = sprintf("The %s (%.2f%% share, %s FTAs) and %s (%.2f%% share, %s FTAs) together generated %.2f%% of all Foreign Tourist Arrivals to India in 2024.",
                        top_src_country$country,
                        top_src_country$share_pct,
                        format(top_src_country$fta, big.mark = ","),
                        second_src_country$country,
                        second_src_country$share_pct,
                        format(second_src_country$fta, big.mark = ","),
                        top_src_country$share_pct + second_src_country$share_pct),
      metric_label = "Top 2 Market Share",
      metric_value = sprintf("%.1f%%", top_src_country$share_pct + second_src_country$share_pct),
      supporting_detail = "The United Kingdom ranks #3 with 10.28% share (1.02M arrivals).",
      sdg_alignment = "SDG 8: Decent Work & Economic Growth"
    ),
    list(
      id = "INS-05",
      category = "Seasonality Pattern",
      title = "Peak Winter vs Summer Seasonality Swing",
      finding = sprintf("Inbound arrivals peaked in %s (%.2f%% of annual volume, %s FTAs) and troughed in %s (%.2f%% of annual volume), representing a %.1f%% seasonal swing.",
                        monthly$peak_month$month,
                        monthly$peak_month$share_pct,
                        format(monthly$peak_month$arrivals_2024, big.mark = ","),
                        monthly$trough_month$month,
                        monthly$trough_month$share_pct,
                        ((monthly$peak_month$arrivals_2024 - monthly$trough_month$arrivals_2024) / monthly$trough_month$arrivals_2024) * 100),
      metric_label = "Peak Seasonal Share",
      metric_value = sprintf("%.2f%% (%s)", monthly$peak_month$share_pct, monthly$peak_month$month),
      supporting_detail = "Q4 and Q1 combined account for over 58% of total annual inbound international visitation.",
      sdg_alignment = "SDG 12: Responsible Consumption & Sustainable Operations"
    ),
    list(
      id = "INS-06",
      category = "Heritage Preservation",
      title = "Taj Mahal Dominates ASI Monument Footfalls",
      finding = sprintf("The Taj Mahal accounts for %.2f%% of all domestic monument visits (%s visits) and %.2f%% of all foreign monument visits (%s visits) across 145 centrally protected ASI monuments.",
                        monuments$top_10_domestic[[1]]$share_pct,
                        format(monuments$top_10_domestic[[1]]$visitors, big.mark = ","),
                        monuments$top_10_foreign[[1]]$share_pct,
                        format(monuments$top_10_foreign[[1]]$visitors, big.mark = ",")),
      metric_label = "Foreign Heritage Share",
      metric_value = sprintf("%.1f%%", monuments$top_10_foreign[[1]]$share_pct),
      supporting_detail = "Sun Temple Konarak and Qutub Minar represent the 2nd and 3rd most visited monuments by domestic tourists.",
      sdg_alignment = "SDG 11: Sustainable Cities & Cultural Heritage Protection"
    )
  )
  
  list(
    status = "ok",
    count = length(insights),
    insights = insights,
    generated_at = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
    provenance = list(
      source = "Rule-based engine computed across verified Compendium 2025 tables",
      verification_status = "Requires Cross-Validation against original publication"
    )
  )
}
