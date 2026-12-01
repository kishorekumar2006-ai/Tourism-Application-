# ==============================================================================
# TourismR Analytics Platform - Open Government Data (data.gov.in) Integration
# File: R/external_data_gov.R
# Module 4: Indian Government Open Data Portal Integration
# ==============================================================================

suppressPackageStartupMessages({
  library(httr)
  library(jsonlite)
})

if (!exists("make_api_response", mode = "function")) {
  if (file.exists("R/api_config.R")) {
    source("R/api_config.R")
  } else if (file.exists("backend-r/R/api_config.R")) {
    source("backend-r/R/api_config.R")
  }
}

# ------------------------------------------------------------------------------
# Official Verified Government Tourism Dataset Catalog on data.gov.in
# ------------------------------------------------------------------------------
DATA_GOV_TOURISM_CATALOG <- list(
  list(
    resource_id = "3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69",
    title = "Real time Air Quality Index from various locations",
    department = "Central Pollution Control Board",
    ministry = "Ministry of Environment, Forest and Climate Change",
    frequency = "Continuous Real-Time",
    reporting_period = "Live Telemetry (2026)",
    sectors = c("Environment and Forest", "Industrial Air Pollution", "Vehicular Air Pollution"),
    fields = c("country", "state", "city", "station", "last_update", "latitude", "longitude", "pollutant_id", "min_value", "max_value", "avg_value"),
    units = "Active CAAQM Observations (4,032 records)",
    license = "Government Open Data License - India (GODL)",
    api_endpoint = "https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69",
    notes = "Official environmental telemetry published on data.gov.in by CPCB / MoEFCC with live station observations."
  ),
  list(
    resource_id = "6176ee09-3d56-4a3b-8115-21841576b2f6",
    title = "All India Pincode Directory",
    department = "Department of Posts",
    ministry = "Ministry of Communications",
    frequency = "Periodic updates",
    reporting_period = "2024–2026",
    sectors = c("Postal Services", "Geographical Infrastructure"),
    fields = c("officename", "pincode", "officetype", "Deliverystatus", "divisionname", "regionname", "circlename", "taluk", "districtname", "statename"),
    units = "Postal Records (155,570 records)",
    license = "Government Open Data License - India (GODL)",
    api_endpoint = "https://api.data.gov.in/resource/6176ee09-3d56-4a3b-8115-21841576b2f6",
    notes = "National administrative location directory for destination mapping and postal logistics."
  ),
  list(
    resource_id = "9a22a518-5a33-4bab-8d12-1a3c3e6f5c8e",
    title = "State/UT-Wise Domestic and Foreign Tourist Visits in India",
    department = "Ministry of Tourism",
    ministry = "Ministry of Tourism, Government of India",
    frequency = "Annual / Periodical",
    reporting_period = "2018–2023",
    sectors = c("Tourism", "State Statistics"),
    fields = c("State/UT", "Year", "Domestic Tourist Visits", "Foreign Tourist Visits"),
    units = "Visitor Counts (Persons)",
    license = "Government Open Data License - India (GODL)",
    api_endpoint = "https://api.data.gov.in/resource/9a22a518-5a33-4bab-8d12-1a3c3e6f5c8e",
    notes = "Archived resource on data.gov.in (returns 'Meta not found'). Preserved in catalog for historical provenance."
  )
)

#' Query Indian Open Government Data (data.gov.in) API
#'
#' @param resource_id Alphanumeric OGD resource UUID
#' @param limit Number of records to return (default: 10, max: 100)
#' @param offset Pagination offset (default: 0)
#' @param filters Optional key-value list for server-side filtering
#' @param api_key Optional API key override; if NULL, reads DATA_GOV_IN_API_KEY from environment
#' @return Standardized API response
get_data_gov_data <- function(resource_id = NULL, limit = 10, offset = 0, filters = NULL, api_key = NULL) {
  # 1. Resolve API key
  key <- if (!is.null(api_key) && nzchar(api_key)) api_key else get_api_env("DATA_GOV_IN_API_KEY")
  
  # 2. Resolve Resource ID
  res_id <- if (!is.null(resource_id) && nzchar(resource_id)) resource_id else get_api_env("DATA_GOV_IN_RESOURCE_ID")
  
  # If no resource ID specified or set to archived/offline UUID, default to primary active verified catalog dataset
  if (!nzchar(res_id) || res_id == "9a22a518-5a33-4bab-8d12-1a3c3e6f5c8e") {
    res_id <- DATA_GOV_TOURISM_CATALOG[[1]]$resource_id
  }
  
  limit <- as.integer(limit)
  offset <- as.integer(offset)
  if (is.na(limit) || limit < 1 || limit > 100) limit <- 10
  if (is.na(offset) || offset < 0) offset <- 0
  
  catalog_info <- Filter(function(x) x$resource_id == res_id, DATA_GOV_TOURISM_CATALOG)
  meta <- if (length(catalog_info) > 0) catalog_info[[1]] else list(
    resource_id = res_id,
    title = sprintf("OGD Dataset Resource (%s)", substr(res_id, 1, 8)),
    department = "Government of India Department",
    ministry = "Government of India",
    units = "Official Observations",
    license = "Government Open Data License - India (GODL)",
    notes = "Dynamic dataset query from data.gov.in portal."
  )
  
  # 3. Check configuration status
  if (!nzchar(key)) {
    return(make_api_response(
      success = FALSE,
      data = list(
        catalog = DATA_GOV_TOURISM_CATALOG,
        selected_resource_id = res_id,
        dataset_meta = meta,
        configuration_guide = list(
          status = "not_configured",
          message = "DATA_GOV_IN_API_KEY is not set in backend environment.",
          how_to_obtain = "1. Register a free user account at https://www.data.gov.in/",
          how_to_generate = "2. Navigate to 'My Account' -> 'API Keys' and generate a personal API key.",
          how_to_configure = "3. Add DATA_GOV_IN_API_KEY=<your_key> to backend-r/.Renviron and restart the API.",
          recommended_resource_id = DATA_GOV_TOURISM_CATALOG[[1]]$resource_id
        )
      ),
      source = "Open Government Data (OGD) Platform India (https://data.gov.in)",
      data_status = "not_configured",
      error = "API key missing. Set DATA_GOV_IN_API_KEY in backend-r/.Renviron to activate live data fetching."
    ))
  }
  
  cache_key <- sprintf("dgov_%s_%d_%d", res_id, limit, offset)
  cached <- http_cache_get(cache_key, max_age_seconds = 1800)
  if (!is.null(cached)) return(cached)
  
  # 4. Construct live data.gov.in request
  query_params <- list(
    `api-key` = key,
    format = "json",
    limit = limit,
    offset = offset
  )
  
  if (!is.null(filters) && is.list(filters)) {
    for (f_name in names(filters)) {
      query_params[[sprintf("filters[%s]", f_name)]] <- filters[[f_name]]
    }
  }
  
  url <- sprintf("https://api.data.gov.in/resource/%s", utils::URLencode(res_id))
  
  resp <- tryCatch({
    httr::GET(url, query = query_params, httr::timeout(10),
              httr::user_agent("TourismR-Platform/1.0 (Sustainable Tourism Research)"))
  }, error = function(e) {
    return(NULL)
  })
  
  if (is.null(resp)) {
    return(make_api_response(
      success = FALSE,
      data = list(resource_id = res_id, dataset_meta = meta),
      source = "data.gov.in Open Government Data API",
      data_status = "network_timeout",
      error = "Connection timed out while reaching https://api.data.gov.in"
    ))
  }
  
  status_code <- httr::status_code(resp)
  raw_body <- httr::content(resp, as = "text", encoding = "UTF-8")
  
  if (status_code == 401 || status_code == 403) {
    return(make_api_response(
      success = FALSE,
      data = list(resource_id = res_id, dataset_meta = meta),
      source = "data.gov.in Open Government Data API",
      data_status = "invalid_credentials",
      error = "Invalid or expired data.gov.in API key. Please check your credentials in .Renviron."
    ))
  }
  
  if (status_code != 200) {
    return(make_api_response(
      success = FALSE,
      data = list(resource_id = res_id, dataset_meta = meta),
      source = "data.gov.in Open Government Data API",
      data_status = "provider_error",
      error = sprintf("data.gov.in returned HTTP status %d: %s", status_code, substr(raw_body, 1, 150))
    ))
  }
  
  parsed <- tryCatch(jsonlite::fromJSON(raw_body), error = function(e) list())
  
  records <- if (!is.null(parsed$records) && is.data.frame(parsed$records)) {
    parsed$records
  } else if (!is.null(parsed$records) && is.list(parsed$records)) {
    parsed$records
  } else {
    list()
  }
  
  total_records <- if (!is.null(parsed$total)) as.integer(parsed$total) else length(records)
  
  payload <- list(
    configured = TRUE,
    resource_id = res_id,
    dataset_title = if (!is.null(parsed$title) && nzchar(parsed$title)) parsed$title else meta$title,
    publishing_department = if (!is.null(parsed$org_title) && nzchar(parsed$org_title)) parsed$org_title else meta$department,
    ministry = meta$ministry,
    license = if (!is.null(parsed$field_license)) parsed$field_license else meta$license,
    pagination = list(
      limit = limit,
      offset = offset,
      total_records = total_records,
      returned_records = if (is.data.frame(records)) nrow(records) else length(records)
    ),
    field_metadata = if (!is.null(parsed$field)) parsed$field else list(),
    fields = if (!is.null(parsed$field)) parsed$field else list(),
    records_retrieved = if (is.data.frame(records)) nrow(records) else length(records),
    records = records,
    catalog = DATA_GOV_TOURISM_CATALOG,
    data_provenance_note = "Government Open Data records are independent external datasets and are never merged into TourismR core compendium tables without explicit tagging."
  )
  
  res_obj <- make_api_response(
    success = TRUE,
    data = payload,
    source = "data.gov.in Open Government Data API (GODL License)",
    data_status = "available",
    last_updated = if (!is.null(parsed$updated_date)) parsed$updated_date else format(Sys.time(), "%Y-%m-%dT%H:%M:%SZ", tz = "UTC")
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}
