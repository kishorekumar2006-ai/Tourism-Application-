# ==============================================================================
# Verification Suite for Module 5: Advanced Reporting, Comparison & Exports
# Run via: Rscript backend-r/test_advanced_reporting.R
# ==============================================================================

if (file.exists("backend-r/run_api.R")) {
  setwd("backend-r")
}

source("R/data_loader.R")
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

cat("=======================================================\n")
cat("   MODULE 5: ADVANCED DASHBOARD, COMPARISON & EXPORT   \n")
cat("=======================================================\n\n")

# 1. Catalog test
cat("[1] Testing get_module5_catalog()...\n")
cat_res <- get_module5_catalog()
stopifnot(cat_res$status == "ok")
stopifnot(length(cat_res$destinations) >= 12)
stopifnot(length(cat_res$states_uts) == 36)
stopifnot(length(cat_res$months) == 12)
cat(sprintf("    - Destinations: %d | States/UTs: %d | Months: %d\n",
            length(cat_res$destinations), length(cat_res$states_uts), length(cat_res$months)))
cat("    [PASS] Catalog and filter options verified.\n\n")

# 2. Destination Comparison test (with live APIs)
cat("[2] Testing compare_destinations(Jaipur, Agra, Delhi, Goa)...\n")
cmp <- compare_destinations(c("Jaipur", "Agra", "Delhi", "Goa"), pollutant = "pm25")
stopifnot(cmp$status == "ok")
stopifnot(length(cmp$destinations) == 4)
for (d in cmp$destinations) {
  stopifnot(isTRUE(d$matched))
  stopifnot(isTRUE(d$state_tourism$available))
  cat(sprintf("    - %-12s | State DTV 2024: %6.2fM | ASI Dom: %-10s | Weather: %-12s | AQ: %s\n",
              d$name,
              d$state_tourism$domestic_visits_2024_million,
              if (!is.null(d$asi_monuments$domestic_monument_visits_2024_25)) as.character(d$asi_monuments$domestic_monument_visits_2024_25) else "Not in Top10",
              if (d$weather$status == "available") sprintf("%.1fC", d$weather$temperature_c) else d$weather$status,
              if (d$air_quality$status == "available") sprintf("%.2f %s", d$air_quality$latest_value, d$air_quality$unit) else d$air_quality$status))
}
cat("    [PASS] Destination comparison preserves geographic & metric separation.\n\n")

# 3. Filtered CSV Export test
cat("[3] Testing export_filtered_csv()...\n")
csv_text <- export_filtered_csv(dataset = "state_visits", state = "Rajasthan")
stopifnot(grepl("Rajasthan", csv_text))
stopifnot(grepl("unit", csv_text))
stopifnot(grepl("data_source", csv_text))
stopifnot(grepl("exported_at_utc", csv_text))
cat(sprintf("    - Filtered Rajasthan CSV length: %d chars\n", nchar(csv_text)))
cat("    [PASS] CSV export preserves columns, units, source, and timestamps.\n\n")

# 4. Native XLSX Workbook Export test via writexl
cat("[4] Testing export_filtered_excel_bytes()...\n")
xlsx_raw <- export_filtered_excel_bytes(state = "Rajasthan", year = "2024", month = "December", compare = "Jaipur,Agra")
stopifnot(is.raw(xlsx_raw))
stopifnot(length(xlsx_raw) > 2000)
# Check PK ZIP magic header (0x50, 0x4B) for valid XLSX
stopifnot(identical(xlsx_raw[1:2], as.raw(c(0x50, 0x4b))))
cat(sprintf("    - Multi-sheet XLSX size: %d bytes (Valid ZIP/OOXML signature PK)\n", length(xlsx_raw)))
cat("    [PASS] Multi-sheet Excel (.xlsx) workbook generated cleanly.\n\n")

cat("=======================================================\n")
cat("   ALL MODULE 5 R VERIFICATION TESTS PASSED (100%)     \n")
cat("=======================================================\n")
