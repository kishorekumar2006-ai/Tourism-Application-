# ==============================================================================
# TourismR Analytics Platform - R Backend Package Installer
# Project: TourismR (Sustainable Tourism Impact & Visitor Pattern Analytics)
# Architecture: R Plumber Microservice Backend
# ==============================================================================

cat("\n========================================================\n")
cat("  TourismR Backend - R Package Installation & Verification\n")
cat("========================================================\n\n")

# Ensure user library exists and is in library search path
user_lib <- Sys.getenv("R_LIBS_USER")
if (!nzchar(user_lib)) {
  user_lib <- file.path(Sys.getenv("LOCALAPPDATA"), "R", "win-library", 
                        paste0(R.version$major, ".", substr(R.version$minor, 1, 1)))
}

if (!dir.exists(user_lib)) {
  message(sprintf("Creating user R library directory at: %s", user_lib))
  dir.create(user_lib, recursive = TRUE, showWarnings = FALSE)
}

.libPaths(c(user_lib, .libPaths()))
message(sprintf("Active R library search paths:\n  - %s", paste(.libPaths(), collapse = "\n  - ")))

# Set default reliable CRAN mirror
options(repos = c(CRAN = "https://cloud.r-project.org/"))

# List of core required packages for TourismR
required_packages <- c(
  "plumber",     # REST API web service framework
  "jsonlite",    # Robust JSON serialization & deserialization
  "dplyr",       # Tidy data manipulation
  "readr",       # High-performance CSV/tabular data reading
  "tidyr",       # Tidy data reshaping
  "lubridate",   # Temporal parsing for seasonality & arrivals
  "forecast",    # ARIMA & ETS time-series forecasting algorithms
  "ggplot2",     # Visualizations & plot rendering
  "readxl",      # Excel spreadsheet import
  "writexl",     # Native multi-sheet Excel (.xlsx) workbook export (Module 5)
  "httr"         # HTTP client for external REST APIs (Module 4)
)

cat(sprintf("\nVerifying %d required packages...\n\n", length(required_packages)))

# Detect currently installed packages
installed_pkgs <- rownames(installed.packages())
missing_pkgs <- setdiff(required_packages, installed_pkgs)

if (length(missing_pkgs) > 0) {
  cat(sprintf("Found %d missing package(s) to install:\n", length(missing_pkgs)))
  cat(paste("  -", missing_pkgs, collapse = "\n"), "\n\n")
  
  for (pkg in missing_pkgs) {
    cat(sprintf("--> Installing package '%s'...\n", pkg))
    tryCatch({
      install.packages(pkg, lib = user_lib, dependencies = TRUE, quiet = FALSE)
      if (pkg %in% rownames(installed.packages())) {
        cat(sprintf("    [SUCCESS] '%s' installed successfully.\n", pkg))
      } else {
        warning(sprintf("    [WARNING] '%s' installation finished but package not found in library.", pkg))
      }
    }, error = function(e) {
      cat(sprintf("    [ERROR] Failed to install '%s': %s\n", pkg, e$message))
    })
  }
} else {
  cat("All required packages are already installed in your R environment.\n")
}

# Verification & status report
cat("\n========================================================\n")
cat("  Package Status Summary:\n")
cat("========================================================\n")

status_list <- lapply(required_packages, function(pkg) {
  is_inst <- pkg %in% rownames(installed.packages())
  ver <- if (is_inst) as.character(packageVersion(pkg)) else "NOT INSTALLED"
  can_load <- if (is_inst) requireNamespace(pkg, quietly = TRUE) else FALSE
  data.frame(
    Package = pkg,
    Installed = is_inst,
    Version = ver,
    Loadable = can_load,
    stringsAsFactors = FALSE
  )
})

status_df <- do.call(rbind, status_list)
print(status_df, row.names = FALSE)

all_ok <- all(status_df$Loadable)
if (all_ok) {
  cat("\n[READY] All TourismR backend packages are installed and loadable.\n")
} else {
  missing_or_failed <- status_df$Package[!status_df$Loadable]
  cat(sprintf("\n[ATTENTION] The following package(s) require resolution:\n  - %s\n", 
              paste(missing_or_failed, collapse = "\n  - ")))
  cat("Please ensure an active internet connection or install manually with:\n")
  cat(sprintf("  install.packages(c(%s))\n\n", 
              paste(sprintf("'%s'", missing_or_failed), collapse = ", ")))
}
