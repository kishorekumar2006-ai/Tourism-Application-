# ==============================================================================
# TourismR Analytics Platform - API Runner
# File: run_api.R
# Purpose: Entry point script to launch TourismR Plumber API microservice
# Usage: Rscript backend-r/run_api.R  OR  Rscript run_api.R
# ==============================================================================

cat("\n========================================================\n")
cat("      TourismR R Analytics Backend - Starting Server     \n")
cat("========================================================\n\n")

# ------------------------------------------------------------------------------
# 1. Reliable Backend Directory Resolution
# Ensures the working directory is always 'backend-r' regardless of invocation path
# ------------------------------------------------------------------------------
initial_dir <- getwd()
args <- commandArgs(trailingOnly = FALSE)
file_arg <- grep("--file=", args, value = TRUE)

if (length(file_arg) > 0) {
  script_dir <- dirname(normalizePath(sub("--file=", "", file_arg[1]), winslash = "/"))
  setwd(script_dir)
} else if (basename(initial_dir) != "backend-r" && dir.exists("backend-r")) {
  setwd("backend-r")
}

cat(sprintf("[INIT] Working directory resolved to: %s\n", getwd()))

# Explicitly load .Renviron configuration if present
renviron_paths <- c(".Renviron", "../backend-r/.Renviron", "backend-r/.Renviron")
for (env_p in renviron_paths) {
  if (file.exists(env_p)) {
    readRenviron(env_p)
    cat(sprintf("[INIT] Loaded environment configuration from: %s\n", env_p))
    break
  }
}

# ------------------------------------------------------------------------------
# 2. Configure R Library Path
# ------------------------------------------------------------------------------
user_lib <- Sys.getenv("R_LIBS_USER")
if (!nzchar(user_lib)) {
  user_lib <- file.path(Sys.getenv("LOCALAPPDATA"), "R", "win-library",
                        paste0(R.version$major, ".", substr(R.version$minor, 1, 1)))
}
if (dir.exists(user_lib)) {
  .libPaths(c(user_lib, .libPaths()))
}

# ------------------------------------------------------------------------------
# 3. Verify & Load Required Packages
# ------------------------------------------------------------------------------
required_packages <- c(
  "plumber",
  "jsonlite",
  "dplyr",
  "readr",
  "tidyr",
  "lubridate",
  "forecast",
  "ggplot2",
  "readxl",
  "writexl",
  "httr"
)

missing <- character(0)
for (pkg in required_packages) {
  if (!requireNamespace(pkg, quietly = TRUE)) {
    missing <- c(missing, pkg)
  }
}

if (length(missing) > 0) {
  cat("\n[ERROR] The following required package(s) are not installed:\n")
  cat(paste("  -", missing, collapse = "\n"), "\n\n")
  cat("Please run the package installer first:\n")
  cat("  Rscript install_packages.R\n\n")
  quit(status = 1)
}

# Load core packages
suppressPackageStartupMessages({
  library(plumber)
  library(jsonlite)
  library(dplyr)
  library(readr)
  library(tidyr)
  library(lubridate)
  library(forecast)
  library(ggplot2)
  library(readxl)
  library(writexl)
  library(httr)
})

cat(sprintf("[INIT] All %d required R packages loaded successfully.\n", length(required_packages)))

# ------------------------------------------------------------------------------
# 4. Source Modular R Skeletons
# ------------------------------------------------------------------------------
r_scripts <- c(
  "R/data_loader.R",
  "R/data_validation.R",
  "R/visitor_analysis.R",
  "R/sustainability_analysis.R",
  "R/tourism_forecasting.R",
  "R/insights.R"
)

for (script in r_scripts) {
  if (file.exists(script)) {
    tryCatch({
      source(script)
      cat(sprintf("  [MODULE LOADED] %s\n", script))
    }, error = function(e) {
      warning(sprintf("Could not source %s: %s", script, e$message))
    })
  }
}

# ------------------------------------------------------------------------------
# 5. Initialize Plumber Router
# ------------------------------------------------------------------------------
if (!file.exists("plumber.R")) {
  stop("CRITICAL: Missing 'plumber.R' router file in backend-r directory.", call. = FALSE)
}

pr <- tryCatch({
  plumber::pr("plumber.R")
}, error = function(e) {
  stop(sprintf("CRITICAL: Failed to initialize Plumber router: %s", e$message), call. = FALSE)
})

# Custom JSON error handler (HTTP 500)
pr$setErrorHandler(function(req, res, err) {
  res$status <- 500
  list(
    status = "error",
    code = 500,
    message = as.character(err),
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
    path = req$PATH_INFO
  )
})

# Custom 404 handler (HTTP 404)
pr$set404Handler(function(req, res) {
  res$status <- 404
  list(
    status = "not_found",
    code = 404,
    message = sprintf("Endpoint '%s' not found on TourismR Analytics API.", req$PATH_INFO),
    timestamp = format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
  )
})

# ------------------------------------------------------------------------------
# 6. Server Configuration & Launch
# ------------------------------------------------------------------------------
host <- "127.0.0.1"
port <- 8000

cat("\n--------------------------------------------------------\n")
cat("  TourismR R Analytics Backend - READY\n")
cat(sprintf("  Server Address: http://%s:%d/\n", host, port))
cat(sprintf("  Health Check:   http://%s:%d/health\n", host, port))
cat(sprintf("  API Info:       http://%s:%d/api/info\n", host, port))
cat(sprintf("  Swagger Docs:   http://%s:%d/__docs__/\n", host, port))
cat("  Allowed Origins: http://localhost:5173, http://127.0.0.1:5173\n")
cat("--------------------------------------------------------\n\n")

tryCatch({
  pr$run(host = host, port = port, docs = TRUE)
}, error = function(e) {
  cat(sprintf("\n[FATAL] Server runtime error: %s\n", e$message))
  quit(status = 1)
})
