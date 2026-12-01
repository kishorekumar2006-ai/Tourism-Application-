# ==============================================================================
# TourismR Analytics Platform - Data Loader Module
# File: R/data_loader.R
# Purpose: Robust CSV loading, UTF-8 parsing, schema preservation & metadata extraction
# Principles: Keep FTA separate from FTV. Keep DTV separate from domestic arrivals.
#             Keep annual and monthly datasets separate. Preserve financial years.
# ==============================================================================

#' Resolve Path to Raw Data Folder
#'
#' @return Normalized path string to backend-r/data/raw
resolve_raw_data_dir <- function() {
  candidates <- c(
    file.path("backend-r", "data", "raw"),
    file.path("data", "raw"),
    file.path("..", "data", "raw")
  )
  for (cand in candidates) {
    if (dir.exists(cand)) {
      return(normalizePath(cand, winslash = "/", mustWork = FALSE))
    }
  }
  file.path("backend-r", "data", "raw")
}

#' Resolve Path to Processed Data Folder
#'
#' @return Normalized path string to backend-r/data/processed
resolve_processed_data_dir <- function() {
  candidates <- c(
    file.path("backend-r", "data", "processed"),
    file.path("data", "processed"),
    file.path("..", "data", "processed")
  )
  for (cand in candidates) {
    if (dir.exists(cand)) {
      return(normalizePath(cand, winslash = "/", mustWork = FALSE))
    }
  }
  target <- file.path("backend-r", "data", "processed")
  dir.create(target, recursive = TRUE, showWarnings = FALSE)
  normalizePath(target, winslash = "/", mustWork = FALSE)
}

#' Sanitize Filename to Prevent Directory Traversal
#'
#' @param filename Target file name.
#' @return Clean basename without path characters.
sanitize_filename <- function(filename) {
  if (is.null(filename) || !is.character(filename) || length(filename) == 0) {
    return(NA_character_)
  }
  clean <- basename(filename)
  # Whitelist strictly alphanumeric, underscore, hyphen, and .csv extension
  # Disallows slashes, backslashes, directory traversal (..), and null bytes
  if (!grepl("^[A-Za-z0-9_-]+\\.csv$", clean)) {
    return(NA_character_)
  }
  clean
}

# In-memory cache environment for raw CSV datasets to avoid repeat disk I/O
.raw_data_cache <- new.env(parent = emptyenv())

#' Load Single Raw CSV Dataset
#'
#' Reads dataset using readr (UTF-8 by default), preserving original column names
#' and handling number formats cleanly. Caches in memory for fast repeat reads.
#'
#' @param filename Basename of CSV file inside data/raw.
#' @param raw_dir Optional path override.
#' @return A tibble / data.frame with intact original column names and values.
load_raw_dataset <- function(filename, raw_dir = resolve_raw_data_dir()) {
  clean_fname <- sanitize_filename(filename)
  if (is.na(clean_fname)) {
    stop(sprintf("Invalid or unsafe filename requested: '%s'", filename), call. = FALSE)
  }
  
  if (exists(clean_fname, envir = .raw_data_cache)) {
    return(get(clean_fname, envir = .raw_data_cache))
  }
  
  target_path <- file.path(raw_dir, clean_fname)
  if (!file.exists(target_path)) {
    stop(sprintf("Dataset file not found: '%s' in directory '%s'", clean_fname, raw_dir), call. = FALSE)
  }
  
  # Read with UTF-8 encoding, preserving raw column names
  df <- if (requireNamespace("readr", quietly = TRUE)) {
    readr::read_csv(
      target_path,
      locale = readr::locale(encoding = "UTF-8"),
      show_col_types = FALSE,
      guess_max = 5000,
      trim_ws = TRUE
    )
  } else {
    utils::read.csv(
      target_path,
      encoding = "UTF-8",
      check.names = FALSE,
      stringsAsFactors = FALSE
    )
  }
  
  assign(clean_fname, df, envir = .raw_data_cache)
  return(df)
}

#' Load All Available Raw Datasets
#'
#' Scans backend-r/data/raw/ and returns a named list of data frames.
#'
#' @param raw_dir Path to raw data folder.
#' @return A named list where each element is an ingested data frame.
load_all_raw_datasets <- function(raw_dir = resolve_raw_data_dir()) {
  csv_files <- list.files(raw_dir, pattern = "\\.csv$", full.names = FALSE)
  dataset_list <- list()
  
  for (f in csv_files) {
    tryCatch({
      dataset_list[[f]] <- load_raw_dataset(f, raw_dir = raw_dir)
    }, error = function(e) {
      warning(sprintf("Could not load dataset %s: %s", f, e$message))
    })
  }
  
  return(dataset_list)
}

#' Provide Domain Conceptual Mapping for Raw Columns
#'
#' Creates standardized concept mappings without altering original columns.
#'
#' @param filename Dataset filename.
#' @return A named character vector mapping raw column name -> standardized concept.
get_column_concept_mapping <- function(filename) {
  fname <- basename(filename)
  
  mappings <- list(
    "01_national_inbound_tourism_annual.csv" = c(
      "year" = "calendar_year",
      "foreign_tourist_arrivals_million" = "foreign_tourist_arrivals_count_million",
      "fta_growth_pct" = "fta_annual_growth_rate",
      "nri_arrivals_million" = "non_resident_indian_arrivals_million",
      "international_tourist_arrivals_million" = "international_tourist_arrivals_total_million"
    ),
    "02_national_domestic_foreign_visits_annual.csv" = c(
      "year" = "calendar_year",
      "domestic_tourist_visits" = "domestic_tourist_visits_count_dtv",
      "foreign_tourist_visits" = "foreign_tourist_visits_count_ftv",
      "domestic_visits_growth_pct" = "dtv_annual_growth_rate",
      "foreign_visits_growth_pct" = "ftv_annual_growth_rate"
    ),
    "03_state_ut_visits_2023_2024.csv" = c(
      "state_ut" = "destination_state_or_union_territory",
      "region" = "geographic_region_india",
      "domestic_visits_2023_million" = "domestic_visits_2023_m",
      "foreign_visits_2023_million" = "foreign_visits_2023_m",
      "domestic_visits_2024_million" = "domestic_visits_2024_m",
      "foreign_visits_2024_million" = "foreign_visits_2024_m",
      "domestic_share_2024_pct" = "domestic_market_share_2024",
      "foreign_share_2024_pct" = "foreign_market_share_2024"
    ),
    "04_monthly_foreign_tourist_arrivals.csv" = c(
      "month" = "calendar_month_name",
      "foreign_tourist_arrivals_2019" = "fta_pre_pandemic_baseline_2019",
      "foreign_tourist_arrivals_2023" = "fta_recovery_year_2023",
      "foreign_tourist_arrivals_2024" = "fta_current_year_2024",
      "share_of_2024_annual_arrivals_pct" = "seasonality_share_of_annual_arrivals"
    ),
    "05_top_source_countries_fta_2019_2023_2024.csv" = c(
      "year" = "observation_year",
      "rank" = "nationality_rank",
      "source_country" = "origin_country_name",
      "foreign_tourist_arrivals" = "inbound_visitor_count",
      "share_of_total_fta_pct" = "source_country_market_share"
    ),
    "06_foreign_exchange_earnings_annual.csv" = c(
      "year" = "calendar_year",
      "foreign_exchange_earnings_inr_crore" = "fee_inr_crore",
      "foreign_exchange_earnings_usd_million" = "fee_usd_million"
    ),
    "07_monthly_foreign_exchange_earnings.csv" = c(
      "month" = "calendar_month_name",
      "fee_inr_crore_2019" = "fee_inr_crore_2019",
      "fee_inr_crore_2023" = "fee_inr_crore_2023",
      "fee_inr_crore_2024" = "fee_inr_crore_2024",
      "row_type" = "record_aggregation_level"
    ),
    "08_tourism_gva_gdp_contribution.csv" = c(
      "period" = "financial_year_period",
      "total_gva_inr_crore" = "national_economy_gva",
      "total_gdp_inr_crore" = "national_economy_gdp",
      "tourism_direct_gdp_share_pct" = "direct_tourism_gdp_share_sdg8",
      "gva_gdp_multiplier" = "economic_multiplier_ratio"
    ),
    "09_tourism_employment.csv" = c(
      "period" = "financial_year_period",
      "total_employment_economy_million" = "workforce_national_economy_million",
      "tourism_direct_employment_million" = "tourism_direct_jobs_million",
      "tourism_direct_indirect_employment_share_pct" = "tourism_total_employment_share_sdg8"
    ),
    "10_asi_ticketed_monuments_annual_visits.csv" = c(
      "period" = "historical_or_fiscal_year_period",
      "number_of_monuments_covered" = "centrally_protected_monument_count",
      "domestic_visitors" = "heritage_domestic_visitors",
      "foreign_visitors" = "heritage_foreign_visitors",
      "total_visitors" = "heritage_total_visitors"
    ),
    "11_top_asi_monuments_2024_25.csv" = c(
      "visitor_category" = "visitor_demographic_segment",
      "rank" = "monument_popularity_rank",
      "monument" = "heritage_monument_name",
      "visitors" = "monument_visitors_count",
      "share_within_category_pct" = "monument_visitation_share"
    ),
    "12_environmental_data_availability.csv" = c(
      "indicator" = "sustainability_indicator_code",
      "unit" = "standard_measurement_unit",
      "status" = "compendium_data_availability_status",
      "next_step" = "methodological_requirement"
    )
  )
  
  if (fname %in% names(mappings)) {
    return(mappings[[fname]])
  }
  character(0)
}

#' Extract Dataset Sample for API Preview
#'
#' @param filename Basename of file.
#' @param n Number of rows to return (default 5, max 20).
#' @return A list containing columns, data rows, total_rows, and filename.
get_dataset_sample <- function(filename, n = 5) {
  clean_fname <- sanitize_filename(filename)
  if (is.na(clean_fname)) {
    stop("Invalid or prohibited filename requested.", call. = FALSE)
  }
  
  df <- load_raw_dataset(clean_fname)
  n_rows <- min(as.integer(n), 20L, nrow(df))
  n_rows <- max(1L, n_rows)
  
  sample_df <- head(as.data.frame(df), n_rows)
  
  # Format dates/NAs cleanly for JSON serialization without dropping
  sample_rows <- lapply(seq_len(nrow(sample_df)), function(i) {
    row_list <- as.list(sample_df[i, , drop = FALSE])
    lapply(row_list, function(val) {
      if (is.na(val)) NULL else val
    })
  })
  
  list(
    filename = clean_fname,
    total_records = nrow(df),
    total_columns = ncol(df),
    preview_rows_count = n_rows,
    columns = names(df),
    data_types = sapply(df, function(x) class(x)[1]),
    sample_data = sample_rows
  )
}
