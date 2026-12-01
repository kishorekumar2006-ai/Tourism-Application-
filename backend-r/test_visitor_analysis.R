# ==============================================================================
# TourismR Analytics Platform - Visitor Analysis Test Runner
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
  library(jsonlite)
})

source("backend-r/R/data_loader.R")
source("backend-r/R/visitor_analysis.R")

cat("\n=======================================================\n")
cat("Testing Visitor Analysis R Functions...\n")
cat("=======================================================\n\n")

# 1. Overview
cat("1. Testing get_visitor_overview()...\n")
ov <- get_visitor_overview()
cat(sprintf("   Observation Year: %d\n", ov$observation_year))
cat(sprintf("   DTV: %s (Growth: %.2f%%)\n", ov$metrics$dtv$formatted_value, ov$metrics$dtv$growth_pct))
cat(sprintf("   FTV: %s (Growth: %.2f%%)\n", ov$metrics$ftv$formatted_value, ov$metrics$ftv$growth_pct))
cat(sprintf("   FTA: %s (Growth: %.2f%%)\n", ov$metrics$fta$formatted_value, ov$metrics$fta$growth_pct))
cat(sprintf("   ITA: %s (Growth: %.2f%%)\n", ov$metrics$ita$formatted_value, ov$metrics$ita$growth_pct))
cat("   [PASS] Overview calculated successfully.\n\n")

# 2. Annual Trends
cat("2. Testing get_annual_visitor_trends()...\n")
trends <- get_annual_visitor_trends()
cat(sprintf("   Year count: %d, Range: %d - %d\n", trends$count, trends$year_range[1], trends$year_range[2]))
cat("   [PASS] Annual trends calculated successfully.\n\n")

# 3. State Analysis
cat("3. Testing get_state_visitor_analysis()...\n")
states <- get_state_visitor_analysis()
cat(sprintf("   States count: %d\n", states$total_states_covered))
cat(sprintf("   Top Domestic State: %s (%.2f%% share)\n", states$top_10_domestic$state_ut[1], states$top_10_domestic$domestic_share_2024_pct[1]))
cat(sprintf("   Top Foreign State: %s (%.2f%% share)\n", states$top_10_foreign$state_ut[1], states$top_10_foreign$foreign_share_2024_pct[1]))
cat("   [PASS] State analysis calculated successfully.\n\n")

# 4. Monthly Seasonality
cat("4. Testing get_monthly_visitor_analysis()...\n")
monthly <- get_monthly_visitor_analysis()
cat(sprintf("   Peak Month: %s (%.2f%%)\n", monthly$peak_month$month, monthly$peak_month$share_pct))
cat(sprintf("   Trough Month: %s (%.2f%%)\n", monthly$trough_month$month, monthly$trough_month$share_pct))
cat("   [PASS] Monthly seasonality calculated successfully.\n\n")

# 5. Source Countries
cat("5. Testing get_source_country_analysis()...\n")
sources <- get_source_country_analysis()
cat(sprintf("   Available years: %s\n", paste(sources$available_years, collapse=", ")))
cat(sprintf("   Top Country 2024: %s (%.2f%%)\n", sources$by_year[["2024"]]$countries[[1]]$country, sources$by_year[["2024"]]$countries[[1]]$share_pct))
cat("   [PASS] Source country analysis calculated successfully.\n\n")

# 6. Monuments
cat("6. Testing get_monument_analysis()...\n")
monuments <- get_monument_analysis()
cat(sprintf("   Monuments covered: %d\n", monuments$monument_count_covered))
cat(sprintf("   Top Domestic Monument: %s (%s visits)\n", monuments$top_10_domestic[[1]]$monument, format(monuments$top_10_domestic[[1]]$visitors, big.mark=",")))
cat(sprintf("   Top Foreign Monument: %s (%s visits)\n", monuments$top_10_foreign[[1]]$monument, format(monuments$top_10_foreign[[1]]$visitors, big.mark=",")))
cat("   [PASS] Monument analysis calculated successfully.\n\n")

# 7. Insights
cat("7. Testing get_visitor_insights()...\n")
ins <- get_visitor_insights()
cat(sprintf("   Insights generated: %d\n", ins$count))
for (i in ins$insights) {
  cat(sprintf("   - [%s] %s: %s\n", i$id, i$title, i$metric_value))
}
cat("   [PASS] Rule-based insights generated successfully.\n\n")

cat("=======================================================\n")
cat("ALL VISITOR ANALYSIS FUNCTIONS PASSED WITH REAL DATA!\n")
cat("=======================================================\n")
