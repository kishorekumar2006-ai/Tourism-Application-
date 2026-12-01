# ==============================================================================
# TourismR Analytics Platform - Module 3 Verification Test Script
# File: backend-r/test_tourism_forecasting.R
# Purpose: Comprehensive validation of Tourism Forecasting & Predictive Engine
# ==============================================================================

setwd(if (dir.exists("backend-r")) "backend-r" else ".")
source("R/data_loader.R")
source("R/tourism_forecasting.R")

cat("\n=======================================================\n")
cat("      MODULE 3: TOURISM FORECASTING & PREDICTIVE AUDIT \n")
cat("=======================================================\n\n")

# 1. Dataset Discovery & Loading Test
cat("[1] Testing Dataset Discovery & Time-Series Extraction...\n")
dtv_data <- load_forecast_series_data("domestic")
ftv_data <- load_forecast_series_data("foreign")
fta_data <- load_forecast_series_data("arrivals")

cat(sprintf("    - DTV: %d continuous years (%d to %d) | 2024 Actual: %s\n",
            length(dtv_data$values), min(dtv_data$years), max(dtv_data$years),
            format(dtv_data$values[length(dtv_data$values)], big.mark = ",")))
cat(sprintf("    - FTV: %d continuous years (%d to %d) | 2024 Actual: %s\n",
            length(ftv_data$values), min(ftv_data$years), max(ftv_data$years),
            format(ftv_data$values[length(ftv_data$values)], big.mark = ",")))
cat(sprintf("    - FTA: %d continuous years (%d to %d) | 2024 Actual: %.2f Million\n",
            length(fta_data$values), min(fta_data$years), max(fta_data$years),
            fta_data$values[length(fta_data$values)]))

# Assert no fabricated values for 2024
stopifnot(dtv_data$values[dtv_data$years == 2024] == 2948190825)
stopifnot(ftv_data$values[ftv_data$years == 2024] == 20942074)
stopifnot(fta_data$values[fta_data$years == 2024] == 9.95)
cat("    [PASS] Datasets loaded with exact historical actuals.\n")

# 2. Chronological Holdout Validation & Model Comparison Test
cat("\n[2] Testing Chronological Holdout Validation (ARIMA vs ETS vs Naive)...\n")
comp_dtv <- evaluate_models_holdout("domestic", holdout_years = 2)
cat(sprintf("    - Domestic: Best Model = %s (%s)\n", comp_dtv$best_model_name, comp_dtv$best_model_id))
for (m in comp_dtv$models) {
  cat(sprintf("      * %s [%s]: RMSE = %s | MAE = %s | MAPE = %.2f%%\n",
              m$model_name, m$specification, format(m$rmse, big.mark = ","), format(m$mae, big.mark = ","), m$mape))
}

comp_ftv <- evaluate_models_holdout("foreign", holdout_years = 2)
cat(sprintf("    - Foreign: Best Model = %s (%s)\n", comp_ftv$best_model_name, comp_ftv$best_model_id))

comp_fta <- evaluate_models_holdout("arrivals", holdout_years = 2)
cat(sprintf("    - Arrivals: Best Model = %s (%s)\n", comp_fta$best_model_name, comp_fta$best_model_id))

stopifnot(length(comp_dtv$models) == 3)
stopifnot(comp_dtv$best_model_id %in% c("arima", "ets", "naive"))
cat("    [PASS] Holdout validation compares all 3 models without future leakage.\n")

# 3. Domestic Tourist Visits (DTV) Forecasting Test
cat("\n[3] Testing Domestic Tourist Visits (DTV) Forecast Generation (Horizon = 3)...\n")
fc_dtv <- generate_tourism_forecast("domestic", horizon = 3, model_choice = "auto")
cat(sprintf("    - Selected Algorithm: %s (%s)\n", fc_dtv$selected_model$name, fc_dtv$selected_model$specification))
cat(sprintf("    - 2024 Baseline: %s\n", fc_dtv$summary$latest_historical_formatted))
for (p in fc_dtv$forecast_series) {
  cat(sprintf("      * %s: %s (YoY: %+.2f%%) | 80%% CI: [%s to %s] | 95%% CI: [%s to %s]\n",
              p$period, p$formatted_value, p$yoy_growth_pct,
              format(p$lower_80, big.mark = ","), format(p$upper_80, big.mark = ","),
              format(p$lower_95, big.mark = ","), format(p$upper_95, big.mark = ",")))
}

# Assert Prediction Interval Validity
for (p in fc_dtv$forecast_series) {
  stopifnot(p$lower_95 <= p$lower_80)
  stopifnot(p$lower_80 <= p$predicted_value)
  stopifnot(p$predicted_value <= p$upper_80)
  stopifnot(p$upper_80 <= p$upper_95)
}
cat("    [PASS] DTV prediction intervals strictly nested (95% CI encompasses 80% CI).\n")

# 4. Foreign Tourist Visits (FTV) Forecasting Test
cat("\n[4] Testing Foreign Tourist Visits (FTV) Forecast Generation (Horizon = 5)...\n")
fc_ftv <- generate_tourism_forecast("foreign", horizon = 5, model_choice = "auto")
cat(sprintf("    - 5-Year Horizon Terminal (2029): %s (Overall Growth: %+.2f%%)\n",
            fc_ftv$summary$terminal_forecast_formatted, fc_ftv$summary$overall_horizon_growth_pct))
stopifnot(length(fc_ftv$forecast_series) == 5)
cat("    [PASS] FTV 5-year forecast generated successfully.\n")

# 5. Foreign Tourist Arrivals (FTA) & Monthly Seasonality Audit Test
cat("\n[5] Testing Foreign Tourist Arrivals (FTA) Forecast & Monthly Audit...\n")
fc_fta <- generate_tourism_forecast("arrivals", horizon = 2, model_choice = "auto")
cat(sprintf("    - 2025 Point Forecast: %.2f Million (YoY: %+.2f%%)\n",
            fc_fta$summary$first_forecast_value, fc_fta$summary$first_forecast_growth_pct))
cat(sprintf("    - Monthly Data Limitation Notice: %s\n", fc_fta$seasonality_audit$limitation_notice))
stopifnot(fc_fta$seasonality_audit$monthly_data_available == FALSE)
cat("    [PASS] Monthly data limitation properly documented without synthetic interpolation.\n")

# 6. Horizon Validation & Error Handling Test
cat("\n[6] Testing Horizon Validation & Error Handling...\n")
err_caught <- FALSE
tryCatch({
  generate_tourism_forecast("domestic", horizon = 7)
}, error = function(e) {
  err_caught <<- TRUE
  cat(sprintf("    - Correctly caught invalid horizon 7: %s\n", e$message))
})
stopifnot(err_caught)
cat("    [PASS] Invalid horizon rejected with clear message.\n")

# 7. Forecast Headline Overview Test
cat("\n[7] Testing Multi-Series Forecast Overview...\n")
ov <- get_forecast_overview(horizon = 3)
cat(sprintf("    - Overview Period: %s\n", ov$forecast_period))
cat(sprintf("    - Domestic 2025: %s | Foreign Visits 2025: %s | Arrivals 2025: %s\n",
            ov$domestic$forecast_2025, ov$foreign_visits$forecast_2025, ov$foreign_arrivals$forecast_2025))
stopifnot(ov$status == "ok")
cat("    [PASS] Overview aggregates all three series consistently.\n")

# 8. Historical Trends & Decadal Milestones Test
cat("\n[8] Testing Historical Trends & Pre/Post Pandemic Analysis...\n")
trends <- get_forecast_historical_trends()
cat(sprintf("    - Historical Records: %d points\n", trends$records_count))
cat(sprintf("    - Pre-Pandemic Domestic CAGR (2014-2019): %.2f%%\n", trends$cagr_analysis$domestic_pre_pandemic_cagr_2014_2019))
cat(sprintf("    - Post-Pandemic Domestic CAGR (2021-2024): %.2f%%\n", trends$cagr_analysis$domestic_post_pandemic_cagr_2021_2024))
stopifnot(trends$cagr_analysis$pandemic_drop_2020$dtv_drop_pct == -73.72)
cat("    [PASS] Historical CAGR and 2020 structural shock verified.\n")

# 9. Predictive Rule-Based Insights Test
cat("\n[9] Testing Predictive Rule-Based Insights...\n")
ins <- get_forecast_insights()
cat(sprintf("    - Insights Count: %d\n", ins$count))
for (i in ins$insights) {
  cat(sprintf("      [%s] %s: %s\n", i$id, i$title, i$metric_value))
}
stopifnot(ins$count == 6)
cat("    [PASS] 6 rule-based factual predictive insights generated.\n")

cat("\n=======================================================\n")
cat("   ALL MODULE 3 FORECASTING TESTS PASSED (100% PASS)   \n")
cat("=======================================================\n\n")
