# ==============================================================================
# TourismR Analytics Platform - Report & Inventory Generator
# File: generate_reports.R
# Purpose: Generate dataset_inventory.csv and data_quality_report.csv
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
  library(readr)
  library(dplyr)
})

# Source loader and validation modules
source("backend-r/R/data_loader.R")
source("backend-r/R/data_validation.R")

raw_dir <- resolve_raw_data_dir()
proc_dir <- resolve_processed_data_dir()

processed_datasets_dir <- file.path(proc_dir, "processed_datasets")
dir.create(processed_datasets_dir, recursive = TRUE, showWarnings = FALSE)

cat(sprintf("[INIT] Scanning datasets in: %s\n", raw_dir))
cat(sprintf("[INIT] Writing reports to:   %s\n\n", proc_dir))

raw_files <- list.files(raw_dir, pattern = "\\.csv$", full.names = TRUE)
cat(sprintf("Found %d CSV files to process.\n\n", length(raw_files)))

inventory_list <- list()
quality_list <- list()

for (f in raw_files) {
  fname <- basename(f)
  fsize <- file.info(f)$size
  
  df <- load_raw_dataset(fname, raw_dir = raw_dir)
  val <- validate_single_dataset(df, filename = fname)
  
  # 1. Inventory Entry
  inventory_list[[fname]] <- data.frame(
    dataset_name = fname,
    record_count = val$record_count,
    column_count = val$column_count,
    file_size_bytes = fsize,
    temporal_coverage = val$temporal_coverage,
    format_type = val$format_type,
    measurement_unit = val$measurement_unit,
    original_source = paste0(val$source_title, if (val$source_table != "Unspecified") paste0(" (", val$source_table, ")") else ""),
    source_table = val$source_table,
    verification_status = val$verification_status,
    stringsAsFactors = FALSE
  )
  
  # 2. Quality Report Entry
  missing_cols_summary <- if (val$missing_values_count > 0) {
    na_tbl <- inspect_missing_values(df)
    na_cols <- na_tbl$column[na_tbl$missing_count > 0]
    paste(sprintf("%s: %d", na_cols, na_tbl$missing_count[na_tbl$missing_count > 0]), collapse = "; ")
  } else {
    "None (0 missing)"
  }
  
  quality_list[[fname]] <- data.frame(
    dataset_name = fname,
    record_count = val$record_count,
    column_count = val$column_count,
    missing_value_count = val$missing_values_count,
    missing_fields_detail = missing_cols_summary,
    duplicate_count = val$duplicate_count,
    year_coverage = val$temporal_coverage,
    validation_status = val$validation_status,
    warning_count = length(val$warnings),
    quality_notes = if (length(val$notes) > 0) paste(val$notes, collapse = " | ") else "Passes basic schema checks",
    original_source = paste0(val$source_title, if (val$source_table != "Unspecified") paste0(" (", val$source_table, ")") else ""),
    verification_status = val$verification_status,
    inspected_at = val$validated_at,
    stringsAsFactors = FALSE
  )
  
  # 3. Store processed metadata descriptor in processed_datasets/
  meta_file <- file.path(processed_datasets_dir, paste0(tools::file_path_sans_ext(fname), "_metadata.json"))
  meta_obj <- list(
    dataset_name = fname,
    file_size_bytes = fsize,
    records = val$record_count,
    columns = names(df),
    data_types = sapply(df, function(x) class(x)[1]),
    column_mappings = get_column_concept_mapping(fname),
    validation = val
  )
  write(jsonlite::toJSON(meta_obj, auto_unbox = TRUE, pretty = TRUE), file = meta_file)
}

inventory_df <- do.call(rbind, inventory_list)
quality_df <- do.call(rbind, quality_list)

# Write output CSVs
inventory_csv_path <- file.path(proc_dir, "dataset_inventory.csv")
quality_csv_path <- file.path(proc_dir, "data_quality_report.csv")

readr::write_csv(inventory_df, inventory_csv_path)
readr::write_csv(quality_df, quality_csv_path)

cat(sprintf("[SUCCESS] Generated %s (%d records)\n", inventory_csv_path, nrow(inventory_df)))
cat(sprintf("[SUCCESS] Generated %s (%d records)\n", quality_csv_path, nrow(quality_df)))
cat(sprintf("[SUCCESS] Stored metadata in %s\n\n", processed_datasets_dir))
