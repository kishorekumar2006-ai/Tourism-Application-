# ==============================================================================
# TourismR Analytics Platform - Data Validation Module
# File: R/data_validation.R
# Purpose: Comprehensive schema, integrity, duplicate, and quality validation
# Principles: Preserve original data. Do NOT convert NAs to zero. Do NOT drop rows.
# ==============================================================================

#' Inspect Missing Values in a Dataset
#'
#' @param df A data.frame to inspect.
#' @return A data.frame summarizing missing value counts and percentages per column.
inspect_missing_values <- function(df) {
  if (!is.data.frame(df) || nrow(df) == 0) {
    return(data.frame(
      column = character(0),
      missing_count = integer(0),
      missing_pct = numeric(0),
      stringsAsFactors = FALSE
    ))
  }
  
  na_counts <- colSums(is.na(df))
  data.frame(
    column = names(na_counts),
    missing_count = as.integer(na_counts),
    missing_pct = round(100 * as.numeric(na_counts) / nrow(df), 2),
    stringsAsFactors = FALSE
  )
}

#' Detect Duplicate Records in a Dataset
#'
#' @param df A data.frame to inspect.
#' @return A list with duplicate count and indices of duplicate rows if any.
detect_duplicates <- function(df) {
  if (!is.data.frame(df) || nrow(df) == 0) {
    return(list(duplicate_count = 0, has_duplicates = FALSE, duplicate_rows = integer(0)))
  }
  
  dup_idx <- which(duplicated(df))
  list(
    duplicate_count = length(dup_idx),
    has_duplicates = (length(dup_idx) > 0),
    duplicate_rows = dup_idx
  )
}

#' Validate Year and Temporal Fields
#'
#' Handles standard integer years (e.g., 1991, 2024), financial years (e.g., "2024-25"),
#' and monthly descriptors (e.g., "January", "2016-17*").
#'
#' @param df A data.frame containing temporal records.
#' @return A list with temporal column name, format type, min_period, max_period, and temporal warnings.
validate_temporal_coverage <- function(df) {
  col_candidates <- c("year", "period", "month", "financial_year")
  found_cols <- intersect(col_candidates, names(df))
  
  if (length(found_cols) == 0) {
    return(list(
      has_temporal = FALSE,
      temporal_column = NA_character_,
      format_type = "non_temporal",
      period_range = "N/A",
      warnings = character(0)
    ))
  }
  
  t_col <- found_cols[1]
  vals <- df[[t_col]]
  warnings <- character(0)
  
  # Check for standard 4-digit years
  is_numeric_year <- is.numeric(vals) && all(vals >= 1950 & vals <= 2050, na.rm = TRUE)
  
  if (is_numeric_year) {
    min_y <- min(vals, na.rm = TRUE)
    max_y <- max(vals, na.rm = TRUE)
    return(list(
      has_temporal = TRUE,
      temporal_column = t_col,
      format_type = "annual_calendar_year",
      period_range = sprintf("%d - %d", min_y, max_y),
      warnings = warnings
    ))
  }
  
  # Check for monthly names
  months_ref <- c("january", "february", "march", "april", "may", "june",
                  "july", "august", "september", "october", "november", "december")
  if (any(tolower(as.character(vals)) %in% months_ref)) {
    return(list(
      has_temporal = TRUE,
      temporal_column = t_col,
      format_type = "monthly_seasonal",
      period_range = "12 Months (Jan - Dec)",
      warnings = warnings
    ))
  }
  
  # Check for financial years or mixed period strings (e.g., "2024-25", "2016-17*")
  char_vals <- as.character(vals)
  fy_pattern <- "\\b(19|20)\\d{2}[-–/]\\d{2,4}\\*?\\b"
  if (any(grepl(fy_pattern, char_vals))) {
    clean_fy <- gsub("\\*", "", char_vals)
    return(list(
      has_temporal = TRUE,
      temporal_column = t_col,
      format_type = "financial_year_range",
      period_range = sprintf("%s to %s", clean_fy[1], clean_fy[length(clean_fy)]),
      warnings = warnings
    ))
  }
  
  # General period strings
  list(
    has_temporal = TRUE,
    temporal_column = t_col,
    format_type = "discrete_periods",
    period_range = sprintf("%s to %s", char_vals[1], char_vals[length(char_vals)]),
    warnings = warnings
  )
}

#' Validate Numeric Field Ranges and Negative Values
#'
#' @param df A data.frame.
#' @return A list detailing negative counts, percentage violations, and warnings.
validate_numeric_fields <- function(df) {
  num_cols <- names(df)[sapply(df, is.numeric)]
  warnings <- character(0)
  negative_counts <- list()
  
  for (col in num_cols) {
    vals <- df[[col]]
    vals_clean <- vals[!is.na(vals)]
    
    # Growth percentages can legitimately be negative (e.g. COVID period -75%)
    is_growth_col <- grepl("growth", col, ignore.case = TRUE)
    
    # Absolute counts and shares must not be negative
    if (!is_growth_col && any(vals_clean < 0)) {
      neg_count <- sum(vals_clean < 0)
      negative_counts[[col]] <- neg_count
      warnings <- c(warnings, sprintf("Column '%s' contains %d negative values.", col, neg_count))
    }
    
    # Share percentages should normally be between 0 and 100
    is_share_col <- grepl("share", col, ignore.case = TRUE) && grepl("pct", col, ignore.case = TRUE)
    if (is_share_col && any(vals_clean > 100.1 | vals_clean < 0)) {
      warnings <- c(warnings, sprintf("Share column '%s' has values outside expected [0, 100] percent range.", col))
    }
  }
  
  list(
    numeric_columns_count = length(num_cols),
    negative_violations = negative_counts,
    warnings = warnings
  )
}

#' Comprehensive Dataset Validator
#'
#' Evaluates a single tourism CSV dataset against schema, integrity, and quality rules.
#'
#' @param df Data frame to validate.
#' @param filename Name of the file being inspected.
#' @return A structured list containing validation metadata, counts, and status.
validate_single_dataset <- function(df, filename = "unnamed.csv") {
  if (!is.data.frame(df)) {
    return(list(
      filename = filename,
      validation_status = "invalid",
      record_count = 0,
      column_count = 0,
      missing_values_count = 0,
      duplicate_count = 0,
      temporal_coverage = "N/A",
      source_table = "N/A",
      source_title = "N/A",
      measurement_unit = "N/A",
      verification_status = "Invalid Input",
      errors = c("Target object is not a valid data frame."),
      warnings = character(0),
      notes = character(0)
    ))
  }
  
  errors <- character(0)
  warnings <- character(0)
  notes <- character(0)
  
  # Basic dimensions
  rows <- nrow(df)
  cols <- ncol(df)
  
  if (rows == 0) {
    errors <- c(errors, "Dataset contains 0 rows.")
  }
  if (cols == 0) {
    errors <- c(errors, "Dataset contains 0 columns.")
  }
  
  # Missing values analysis
  na_table <- inspect_missing_values(df)
  total_nas <- sum(na_table$missing_count)
  if (total_nas > 0) {
    high_na_cols <- na_table$column[na_table$missing_pct > 30]
    if (length(high_na_cols) > 0) {
      notes <- c(notes, sprintf("Columns with >30%% NAs (historically unrecorded / non-split): %s", 
                                paste(high_na_cols, collapse = ", ")))
    }
  }
  
  # Duplicates analysis
  dup_info <- detect_duplicates(df)
  if (dup_info$has_duplicates) {
    warnings <- c(warnings, sprintf("Detected %d duplicate records.", dup_info$duplicate_count))
  }
  
  # Temporal analysis
  temp_info <- validate_temporal_coverage(df)
  warnings <- c(warnings, temp_info$warnings)
  
  # Numeric checks
  num_info <- validate_numeric_fields(df)
  warnings <- c(warnings, num_info$warnings)
  
  # Provenance metadata extraction
  source_table <- if ("source_table" %in% names(df)) as.character(df$source_table[1]) else "Unspecified"
  source_title <- if ("source" %in% names(df)) as.character(df$source[1]) else "India Tourism Data Compendium 2025"
  source_note  <- if ("source_note" %in% names(df)) as.character(df$source_note[1]) else ""
  
  # Determine primary unit of measurement from column names or source note
  measurement_unit <- "Counts / Native Units"
  if (any(grepl("million", names(df), ignore.case = TRUE))) {
    measurement_unit <- "Million (Persons/Visits)"
  } else if (any(grepl("crore", names(df), ignore.case = TRUE))) {
    measurement_unit <- "INR Crore"
  } else if (any(grepl("usd_million", names(df), ignore.case = TRUE))) {
    measurement_unit <- "USD Million"
  } else if (grepl("environmental", filename, ignore.case = TRUE)) {
    measurement_unit = "Indicator Availability Matrix"
  }
  
  # Verification status per instructions:
  # Curated transcriptions of official published tables requiring cross-validation against original publications.
  verification_status <- "Requires Cross-Validation against original publication"
  if (grepl("environmental", filename, ignore.case = TRUE)) {
    verification_status <- "Structural Metadata (Availability Matrix)"
  }
  
  # Overall validation status determination
  validation_status <- if (length(errors) > 0) {
    "invalid"
  } else if (length(warnings) > 0) {
    "valid_with_warnings"
  } else {
    "valid"
  }
  
  list(
    filename = filename,
    validation_status = validation_status,
    record_count = rows,
    column_count = cols,
    missing_values_count = total_nas,
    duplicate_count = dup_info$duplicate_count,
    temporal_coverage = temp_info$period_range,
    format_type = temp_info$format_type,
    source_table = source_table,
    source_title = source_title,
    source_note = source_note,
    measurement_unit = measurement_unit,
    verification_status = verification_status,
    errors = errors,
    warnings = warnings,
    notes = notes,
    validated_at = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
  )
}

#' Validate All CSV Datasets in Raw Directory
#'
#' @param data_dir Path to raw data folder.
#' @return A list of validation results and a summary data.frame.
validate_all_raw_datasets <- function(data_dir = "backend-r/data/raw") {
  if (!dir.exists(data_dir)) {
    data_dir <- file.path("data", "raw")
  }
  
  csv_files <- list.files(data_dir, pattern = "\\.csv$", full.names = TRUE)
  if (length(csv_files) == 0) {
    return(list(results = list(), summary = data.frame()))
  }
  
  results <- list()
  summary_rows <- list()
  
  for (f in csv_files) {
    fname <- basename(f)
    df <- tryCatch({
      readr::read_csv(f, show_col_types = FALSE)
    }, error = function(e) {
      utils::read.csv(f, stringsAsFactors = FALSE)
    })
    
    val <- validate_single_dataset(df, filename = fname)
    results[[fname]] <- val
    
    summary_rows[[fname]] <- data.frame(
      dataset_name = fname,
      record_count = val$record_count,
      column_count = val$column_count,
      missing_values_count = val$missing_values_count,
      duplicate_count = val$duplicate_count,
      temporal_coverage = val$temporal_coverage,
      validation_status = val$validation_status,
      original_source = paste0(val$source_title, if (val$source_table != "Unspecified") paste0(" (", val$source_table, ")") else ""),
      measurement_unit = val$measurement_unit,
      verification_status = val$verification_status,
      warning_count = length(val$warnings),
      stringsAsFactors = FALSE
    )
  }
  
  summary_df <- do.call(rbind, summary_rows)
  list(results = results, summary = summary_df)
}
