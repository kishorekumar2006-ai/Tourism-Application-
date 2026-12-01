# ==============================================================================
# TourismR Analytics Platform - External API Configuration & Utilities
# File: R/api_config.R
# Module 4: External API Infrastructure & Shared Helpers
# ==============================================================================

# Ensure .Renviron is loaded in any invocation context
local({
  renviron_candidates <- c(".Renviron", "backend-r/.Renviron", "../backend-r/.Renviron")
  for (cand in renviron_candidates) {
    if (file.exists(cand)) {
      readRenviron(cand)
      break
    }
  }
})

# In-Memory Cache for External API Requests
if (!exists(".external_api_cache", envir = .GlobalEnv)) {
  .external_api_cache <- new.env(parent = emptyenv())
}

#' Retrieve Cached External API Response
#'
#' @param cache_key String identifier for the cached response
#' @param max_age_seconds Maximum allowed age in seconds before invalidation
#' @return Cached object if valid and fresh, otherwise NULL
http_cache_get <- function(cache_key, max_age_seconds = 300) {
  if (exists(cache_key, envir = .external_api_cache, inherits = FALSE)) {
    entry <- get(cache_key, envir = .external_api_cache, inherits = FALSE)
    age <- as.numeric(difftime(Sys.time(), entry$cached_at, units = "secs"))
    if (age <= max_age_seconds) {
      return(entry$data)
    } else {
      rm(list = cache_key, envir = .external_api_cache)
    }
  }
  return(NULL)
}

#' Store Response in External API Cache
#'
#' @param cache_key String identifier
#' @param data Response payload to cache
http_cache_set <- function(cache_key, data) {
  assign(cache_key, list(data = data, cached_at = Sys.time()), envir = .external_api_cache)
  invisible(TRUE)
}

#' Clear External API Cache
clear_external_api_cache <- function() {
  rm(list = ls(.external_api_cache), envir = .external_api_cache)
  invisible(TRUE)
}

#' Standardized JSON Response Constructor
#'
#' Enforces uniform response schema across all Module 4 external API endpoints:
#' - success: logical (TRUE/FALSE)
#' - data: list/dataframe of payload
#' - source: string attribution of original data provider
#' - data_status: string ("available", "not_configured", "no_data_available", "provider_error", etc.)
#' - last_updated: ISO timestamp or date of observation/response
#' - error: string error message if applicable, else NULL
make_api_response <- function(success = TRUE,
                              data = list(),
                              source = "",
                              data_status = "available",
                              last_updated = NULL,
                              error = NULL) {
  list(
    success = isTRUE(success),
    data = data,
    source = as.character(source),
    data_status = as.character(data_status),
    last_updated = if (!is.null(last_updated)) as.character(last_updated) else format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC"),
    error = if (!is.null(error) && nzchar(as.character(error))) as.character(error) else NULL
  )
}

#' Secure Environment Variable Reader
#'
#' Reads environment variable from process environment or .Renviron.
#' Never exposes or prints secret values to console.
get_api_env <- function(var_name, default = "") {
  val <- Sys.getenv(var_name, unset = default)
  # Trim whitespace
  val <- trimws(val)
  return(val)
}

#' Safe HTTP Error Formatter
format_http_error <- function(err) {
  msg <- if (inherits(err, "error")) err$message else as.character(err)
  # Strip potential key leaks if query params or headers were echoed
  msg <- gsub("api[-_]?key=[^&\\s]+", "api-key=REDACTED", msg, ignore.case = TRUE)
  msg <- gsub("Bearer\\s+[^&\\s]+", "Bearer REDACTED", msg, ignore.case = TRUE)
  return(msg)
}
