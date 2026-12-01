# ==============================================================================
# TourismR Analytics Platform - Module 2 Verification Test Script
# File: backend-r/test_sustainability_analysis.R
# ==============================================================================

setwd(if (dir.exists("backend-r")) "backend-r" else ".")
source("R/data_loader.R")
source("R/sustainability_analysis.R")

cat("\n=======================================================\n")
cat("      MODULE 2: SUSTAINABILITY & IMPACT AUDIT          \n")
cat("=======================================================\n\n")

# 1. Test Overview
ov <- get_impact_overview()
cat(sprintf("[1] Overview Status: %s | FEE INR: %s | FEE USD: %s\n",
    ov$status, ov$metrics$fee_inr$formatted_value, ov$metrics$fee_usd$formatted_value))
cat(sprintf("    Tourism GDP Share: %.2f%% (Direct) / %.2f%% (Total)\n",
    ov$metrics$tourism_gdp$direct_share_pct, ov$metrics$tourism_gdp$total_share_pct))
cat(sprintf("    Tourism Jobs: %.2fM (Direct) / %.2fM (Total)\n",
    ov$metrics$tourism_employment$direct_jobs_million, ov$metrics$tourism_employment$total_jobs_million))

# 2. Test Annual FEE
fee_ann <- get_annual_fee_analysis()
cat(sprintf("\n[2] Annual FEE Count: %d years (%d to %d)\n",
    fee_ann$count, fee_ann$year_range[1], fee_ann$year_range[2]))
cat(sprintf("    2024 Record: ₹%s Cr ($%s M) | YoY: +%.2f%% INR / +%.2f%% USD\n",
    format(fee_ann$latest_2024$fee_inr_crore, big.mark = ","),
    format(fee_ann$latest_2024$fee_usd_million, big.mark = ","),
    fee_ann$latest_2024$growth_inr_pct, fee_ann$latest_2024$growth_usd_pct))
cat(sprintf("    Recovery vs 2019: %.2f%% in INR / %.2f%% in USD\n",
    fee_ann$latest_2024$recovery_vs_2019_inr_pct, fee_ann$latest_2024$recovery_vs_2019_usd_pct))

# 3. Test Monthly FEE
fee_mo <- get_monthly_fee_analysis()
cat(sprintf("\n[3] Monthly FEE 2024 Total: ₹%s Cr | 12 Months Count: %d\n",
    format(fee_mo$annual_totals_inr_crore$fee_2024, big.mark = ","), length(fee_mo$months)))
cat(sprintf("    Peak Month: %s (₹%s Cr / %.2f%%)\n",
    fee_mo$peak_month$month, format(fee_mo$peak_month$fee_inr_crore, big.mark = ","), fee_mo$peak_month$share_pct))
cat(sprintf("    Trough Month: %s (₹%s Cr / %.2f%%)\n",
    fee_mo$trough_month$month, format(fee_mo$trough_month$fee_inr_crore, big.mark = ","), fee_mo$trough_month$share_pct))
cat(sprintf("    Q1: ₹%s Cr (%.2f%%) | Q4: ₹%s Cr (%.2f%%)\n",
    format(fee_mo$quarterly_revenue$q1$fee_inr_crore_2024, big.mark = ","), fee_mo$quarterly_revenue$q1$share_of_annual_2024_pct,
    format(fee_mo$quarterly_revenue$q4$fee_inr_crore_2024, big.mark = ","), fee_mo$quarterly_revenue$q4$share_of_annual_2024_pct))

# Assert Total Row was excluded (sum of 12 months equals recorded total)
stopifnot(fee_mo$annual_totals_inr_crore$fee_2024 == 293033)
stopifnot(length(fee_mo$months) == 12)

# 4. Test GDP & GVA
gdp_gva <- get_gdp_gva_analysis()
cat(sprintf("\n[4] GDP/GVA Periods Count: %d | Latest: %s (Provisional: %s)\n",
    gdp_gva$count, gdp_gva$latest_period, gdp_gva$latest_metrics$is_provisional))
cat(sprintf("    Direct GDP: ₹%s Cr (%.2f%%)\n",
    format(gdp_gva$latest_metrics$tourism_direct_gdp_inr_crore, big.mark = ","), gdp_gva$latest_metrics$tourism_direct_gdp_share_pct))
cat(sprintf("    Direct + Indirect GDP: ₹%s Cr (%.2f%%) | Multiplier: %.4f\n",
    format(gdp_gva$latest_metrics$total_tourism_gdp_inr_crore, big.mark = ","),
    gdp_gva$latest_metrics$tourism_direct_indirect_gdp_share_pct,
    gdp_gva$latest_metrics$gva_gdp_multiplier))
stopifnot(gdp_gva$latest_metrics$tourism_direct_gdp_share_pct == 2.72)
stopifnot(gdp_gva$latest_metrics$tourism_direct_indirect_gdp_share_pct == 5.22)

# 5. Test Employment
empl <- get_employment_analysis()
cat(sprintf("\n[5] Employment Periods Count: %d | Latest: %s\n",
    empl$count, empl$latest_period))
cat(sprintf("    Total Economy Employment: %.2f Million\n", empl$latest_metrics$national_jobs_million))
cat(sprintf("    Direct Tourism Jobs: %.2f Million (%.2f%% share)\n",
    empl$latest_metrics$direct_jobs_million, empl$latest_metrics$direct_share_pct))
cat(sprintf("    Direct + Indirect Jobs: %.2f Million (%.2f%% share)\n",
    empl$latest_metrics$total_jobs_million, empl$latest_metrics$total_share_pct))
cat(sprintf("    Indirect Jobs: %.2f Million | Multiplier: %.2f\n",
    empl$latest_metrics$indirect_jobs_million, empl$latest_metrics$employment_multiplier))
stopifnot(empl$latest_metrics$direct_jobs_million == 36.9)
stopifnot(empl$latest_metrics$total_jobs_million == 84.63)

# 6. Test Environmental Data Availability
env <- get_environmental_status()
cat(sprintf("\n[6] Environmental Indicators Assessed: %d | Available: %d | Data Gaps: %d\n",
    env$total_indicators_assessed, env$available_count, env$missing_or_gap_count))
for (ind in env$indicators) {
  cat(sprintf("    - %s: [%s] -> %s\n", ind$indicator_name, ind$status_label, ind$framework))
}
stopifnot(env$total_indicators_assessed == 4)
stopifnot(env$available_count == 0) # Asserts zero fabricated numbers!

# 7. Test Insights
ins <- get_impact_insights()
cat(sprintf("\n[7] Impact Insights Count: %d\n", ins$count))
for (i in seq_along(ins$insights)) {
  item <- ins$insights[[i]]
  cat(sprintf("    [%s] %s: %s\n", item$id, item$title, item$metric_value))
}
stopifnot(ins$count == 6)

cat("\n=======================================================\n")
cat("      ALL MODULE 2 TESTS PASSED PERFECTLY (100%)       \n")
cat("=======================================================\n\n")
