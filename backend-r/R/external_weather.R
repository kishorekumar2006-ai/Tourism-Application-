# ==============================================================================
# TourismR Analytics Platform - Open-Meteo Weather & Geocoding Integration
# File: R/external_weather.R
# Module 4: Live Destination Weather & Forecasts
# ==============================================================================

suppressPackageStartupMessages({
  library(httr)
  library(jsonlite)
})

# Source API config helpers
if (!exists("make_api_response", mode = "function")) {
  if (file.exists("R/api_config.R")) {
    source("R/api_config.R")
  } else if (file.exists("backend-r/R/api_config.R")) {
    source("backend-r/R/api_config.R")
  }
}

# ------------------------------------------------------------------------------
# Curated Indian Tourism Destination Presets
# ------------------------------------------------------------------------------
INDIAN_DESTINATION_PRESETS <- list(
  list(id = "jaipur", name = "Jaipur", state = "Rajasthan", latitude = 26.9196, longitude = 75.7878, region = "Northern", category = "Heritage & Culture"),
  list(id = "agra", name = "Agra", state = "Uttar Pradesh", latitude = 27.1767, longitude = 78.0081, region = "Northern", category = "Heritage (Taj Mahal)"),
  list(id = "varanasi", name = "Varanasi", state = "Uttar Pradesh", latitude = 25.3176, longitude = 82.9739, region = "Northern", category = "Spiritual & Pilgrimage"),
  list(id = "goa", name = "Goa (Panaji)", state = "Goa", latitude = 15.4909, longitude = 73.8278, region = "Western", category = "Coastal & Leisure"),
  list(id = "kochi", name = "Kochi", state = "Kerala", latitude = 9.9312, longitude = 76.2673, region = "Southern", category = "Coastal & Backwaters"),
  list(id = "shimla", name = "Shimla", state = "Himachal Pradesh", latitude = 31.1048, longitude = 77.1734, region = "Northern", category = "Hill Station & Eco-Tourism"),
  list(id = "srinagar", name = "Srinagar", state = "Jammu & Kashmir", latitude = 34.0837, longitude = 74.7973, region = "Northern", category = "Scenic Lakes & Valley"),
  list(id = "udaipur", name = "Udaipur", state = "Rajasthan", latitude = 24.5854, longitude = 73.7125, region = "Northern", category = "Heritage & Lakes"),
  list(id = "darjeeling", name = "Darjeeling", state = "West Bengal", latitude = 27.0410, longitude = 88.2663, region = "Eastern", category = "Hill Station & Tea Tourism"),
  list(id = "mysore", name = "Mysuru (Mysore)", state = "Karnataka", latitude = 12.2958, longitude = 76.6394, region = "Southern", category = "Heritage & Royal Architecture"),
  list(id = "leh", name = "Leh Ladakh", state = "Ladakh", latitude = 34.1526, longitude = 77.5771, region = "Northern", category = "High Altitude & Adventure"),
  list(id = "rishikesh", name = "Rishikesh", state = "Uttarakhand", latitude = 30.0869, longitude = 78.2676, region = "Northern", category = "Adventure & Yoga Corridor"),
  list(id = "amritsar", name = "Amritsar", state = "Punjab", latitude = 31.6340, longitude = 74.8723, region = "Northern", category = "Heritage & Pilgrimage"),
  list(id = "ooty", name = "Ooty (Udhagamandalam)", state = "Tamil Nadu", latitude = 11.4102, longitude = 76.6950, region = "Southern", category = "Nilgiri Eco-Corridor"),
  list(id = "hampi", name = "Hampi", state = "Karnataka", latitude = 15.3350, longitude = 76.4600, region = "Southern", category = "UNESCO World Heritage Site")
)

#' WMO Weather Interpretation Code Dictionary
decode_wmo_weather_code <- function(code) {
  if (is.null(code) || is.na(code)) return(list(description = "Unknown", category = "unknown", icon = "cloud"))
  c_num <- as.integer(code)
  
  if (c_num == 0) {
    list(description = "Clear sky", category = "clear", icon = "sun")
  } else if (c_num %in% c(1, 2, 3)) {
    desc <- switch(as.character(c_num), "1" = "Mainly clear", "2" = "Partly cloudy", "3" = "Overcast")
    list(description = desc, category = "partly_cloudy", icon = "cloud-sun")
  } else if (c_num %in% c(45, 48)) {
    list(description = "Foggy", category = "fog", icon = "cloud-fog")
  } else if (c_num %in% c(51, 53, 55)) {
    list(description = "Drizzle", category = "drizzle", icon = "cloud-drizzle")
  } else if (c_num %in% c(61, 63, 65)) {
    list(description = "Rain", category = "rain", icon = "cloud-rain")
  } else if (c_num %in% c(71, 73, 75, 77)) {
    list(description = "Snowfall", category = "snow", icon = "cloud-snow")
  } else if (c_num %in% c(80, 81, 82)) {
    list(description = "Rain showers", category = "showers", icon = "cloud-rain")
  } else if (c_num %in% c(95, 96, 99)) {
    list(description = "Thunderstorm", category = "thunderstorm", icon = "cloud-lightning")
  } else {
    list(description = sprintf("Weather Code %d", c_num), category = "clouds", icon = "cloud")
  }
}

# ------------------------------------------------------------------------------
# 1. Destination Geocoding Search
# ------------------------------------------------------------------------------

#' Search Indian Tourist Destinations using Open-Meteo Geocoding
#'
#' @param query Search query string (e.g. "Jaipur", "Manali", "Munnar")
#' @param limit Maximum results to return (default: 5)
#' @return Standardized API response containing validated Indian locations
search_indian_destinations <- function(query = "", limit = 5) {
  query <- trimws(as.character(query))
  limit <- as.integer(limit)
  if (is.na(limit) || limit < 1 || limit > 15) limit <- 5
  
  # Empty query: return curated destination presets
  if (!nzchar(query)) {
    return(make_api_response(
      success = TRUE,
      data = list(
        query = "",
        results_count = length(INDIAN_DESTINATION_PRESETS),
        destinations = INDIAN_DESTINATION_PRESETS,
        is_curated_preset = TRUE
      ),
      source = "TourismR Indian Destinations Catalog & Open-Meteo Geocoding",
      data_status = "available"
    ))
  }
  
  cache_key <- sprintf("geo_%s_%d", tolower(query), limit)
  cached <- http_cache_get(cache_key, max_age_seconds = 3600)
  if (!is.null(cached)) return(cached)
  
  # Query Open-Meteo Geocoding API
  encoded_query <- utils::URLencode(query)
  url <- sprintf("https://geocoding-api.open-meteo.com/v1/search?name=%s&count=%d&language=en&format=json",
                 encoded_query, limit * 2)
  
  resp <- tryCatch({
    httr::GET(url, httr::timeout(8), httr::user_agent("TourismR-Platform/1.0 (Sustainable Tourism Research)"))
  }, error = function(e) {
    return(NULL)
  })
  
  if (is.null(resp) || httr::status_code(resp) != 200) {
    # Fallback to fuzzy search in curated presets
    matches <- Filter(function(x) grepl(query, x$name, ignore.case = TRUE) || grepl(query, x$state, ignore.case = TRUE),
                      INDIAN_DESTINATION_PRESETS)
    if (length(matches) > 0) {
      res_fallback <- make_api_response(
        success = TRUE,
        data = list(
          query = query,
          results_count = length(matches),
          destinations = matches,
          is_curated_preset = TRUE
        ),
        source = "TourismR Curated Destination Catalog (Offline Geocoder Fallback)",
        data_status = "available"
      )
      return(res_fallback)
    }
    
    return(make_api_response(
      success = FALSE,
      data = list(query = query, destinations = list()),
      source = "Open-Meteo Geocoding API",
      data_status = "provider_error",
      error = "Unable to connect to Open-Meteo Geocoding API service."
    ))
  }
  
  json_body <- httr::content(resp, as = "text", encoding = "UTF-8")
  parsed <- tryCatch(jsonlite::fromJSON(json_body), error = function(e) list())
  
  dest_list <- list()
  if (!is.null(parsed$results) && nrow(parsed$results) > 0) {
    df_res <- parsed$results
    # Filter for India first if available
    in_india <- df_res[df_res$country_code == "IN" | grepl("India", df_res$country, ignore.case = TRUE), ]
    df_use <- if (nrow(in_india) > 0) in_india else df_res
    
    max_take <- min(limit, nrow(df_use))
    for (i in seq_len(max_take)) {
      r <- df_use[i, ]
      admin_state <- if (!is.null(r$admin1) && !is.na(r$admin1)) as.character(r$admin1) else ""
      dest_list[[length(dest_list) + 1]] <- list(
        id = sprintf("%s_%s", tolower(gsub("[^a-zA-Z0-9]", "", r$name)), tolower(gsub("[^a-zA-Z0-9]", "", admin_state))),
        name = as.character(r$name),
        state = admin_state,
        country = if (!is.null(r$country) && !is.na(r$country)) as.character(r$country) else "India",
        latitude = as.numeric(r$latitude),
        longitude = as.numeric(r$longitude),
        elevation = if (!is.null(r$elevation) && !is.na(r$elevation)) as.numeric(r$elevation) else NULL,
        timezone = if (!is.null(r$timezone) && !is.na(r$timezone)) as.character(r$timezone) else "Asia/Kolkata",
        is_curated_preset = FALSE
      )
    }
  }
  
  # If geocoding returned 0 results, also check presets
  if (length(dest_list) == 0) {
    matches <- Filter(function(x) grepl(query, x$name, ignore.case = TRUE) || grepl(query, x$state, ignore.case = TRUE),
                      INDIAN_DESTINATION_PRESETS)
    if (length(matches) > 0) {
      dest_list <- matches
    }
  }
  
  res_obj <- make_api_response(
    success = TRUE,
    data = list(
      query = query,
      results_count = length(dest_list),
      destinations = dest_list
    ),
    source = "Open-Meteo Geocoding API (https://open-meteo.com)",
    data_status = if (length(dest_list) > 0) "available" else "no_data_available"
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}

# ------------------------------------------------------------------------------
# 2. Live Weather & 7-Day Forecast
# ------------------------------------------------------------------------------

#' Retrieve Live Weather and 7-Day Forecast from Open-Meteo
#'
#' @param latitude Latitude in decimal degrees (-90 to 90)
#' @param longitude Longitude in decimal degrees (-180 to 180)
#' @param destination_name Optional destination label for contextual response
#' @param timezone Default: "Asia/Kolkata"
#' @return Standardized API response containing current conditions and daily forecasts
get_destination_weather <- function(latitude, longitude, destination_name = "", timezone = "Asia/Kolkata") {
  lat_num <- as.numeric(latitude)
  lon_num <- as.numeric(longitude)
  
  # Coordinate validation
  if (is.na(lat_num) || is.na(lon_num) || lat_num < -90 || lat_num > 90 || lon_num < -180 || lon_num > 180) {
    return(make_api_response(
      success = FALSE,
      data = list(),
      source = "Open-Meteo Weather API",
      data_status = "invalid_parameters",
      error = "Invalid coordinates. Latitude must be between -90 and 90; longitude between -180 and 180."
    ))
  }
  
  cache_key <- sprintf("w_%.4f_%.4f", lat_num, lon_num)
  cached <- http_cache_get(cache_key, max_age_seconds = 600) # 10 minute cache
  if (!is.null(cached)) return(cached)
  
  # Construct Open-Meteo Forecast Query
  url <- sprintf(
    "https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=%s",
    lat_num, lon_num, utils::URLencode(timezone)
  )
  
  resp <- tryCatch({
    httr::GET(url, httr::timeout(10), httr::user_agent("TourismR-Platform/1.0 (Sustainable Tourism Research)"))
  }, error = function(e) {
    return(NULL)
  })
  
  if (is.null(resp) || httr::status_code(resp) != 200) {
    status_msg <- if (!is.null(resp)) sprintf("Open-Meteo returned HTTP %d", httr::status_code(resp)) else "Network connection timed out"
    return(make_api_response(
      success = FALSE,
      data = list(latitude = lat_num, longitude = lon_num, destination = destination_name),
      source = "Open-Meteo Weather API",
      data_status = "provider_error",
      error = status_msg
    ))
  }
  
  json_body <- httr::content(resp, as = "text", encoding = "UTF-8")
  parsed <- tryCatch(jsonlite::fromJSON(json_body), error = function(e) list())
  
  if (is.null(parsed$current) || is.null(parsed$daily)) {
    return(make_api_response(
      success = FALSE,
      data = list(),
      source = "Open-Meteo Weather API",
      data_status = "unexpected_response",
      error = "Malformed payload received from Open-Meteo service."
    ))
  }
  
  curr <- parsed$current
  curr_code_info <- decode_wmo_weather_code(curr$weather_code)
  
  current_weather <- list(
    time = curr$time,
    temperature_c = curr$temperature_2m,
    apparent_temperature_c = curr$apparent_temperature,
    relative_humidity_pct = curr$relative_humidity_2m,
    precipitation_mm = curr$precipitation,
    wind_speed_kmh = curr$wind_speed_10m,
    wind_direction_deg = curr$wind_direction_10m,
    weather_code = curr$weather_code,
    weather_condition = curr_code_info$description,
    weather_category = curr_code_info$category,
    icon = curr_code_info$icon,
    units = list(
      temperature = "°C",
      humidity = "%",
      wind_speed = "km/h",
      precipitation = "mm"
    )
  )
  
  daily <- parsed$daily
  n_days <- length(daily$time)
  daily_forecast <- list()
  
  for (d_idx in seq_len(n_days)) {
    d_code_info <- decode_wmo_weather_code(daily$weather_code[d_idx])
    daily_forecast[[d_idx]] <- list(
      date = daily$time[d_idx],
      temperature_max_c = daily$temperature_2m_max[d_idx],
      temperature_min_c = daily$temperature_2m_min[d_idx],
      precipitation_probability_pct = if (!is.null(daily$precipitation_probability_max)) daily$precipitation_probability_max[d_idx] else NA,
      weather_code = daily$weather_code[d_idx],
      weather_condition = d_code_info$description,
      weather_category = d_code_info$category,
      icon = d_code_info$icon,
      sunrise = if (!is.null(daily$sunrise)) daily$sunrise[d_idx] else NULL,
      sunset = if (!is.null(daily$sunset)) daily$sunset[d_idx] else NULL
    )
  }
  
  payload <- list(
    destination = destination_name,
    coordinates = list(
      latitude = lat_num,
      longitude = lon_num,
      elevation = parsed$elevation
    ),
    timezone = parsed$timezone,
    timezone_abbreviation = parsed$timezone_abbreviation,
    current = current_weather,
    forecast_days_count = n_days,
    daily_forecast = daily_forecast,
    attribution = list(
      provider = "Open-Meteo Weather API",
      url = "https://open-meteo.com/",
      license = "CC-BY 4.0",
      terms = "Free non-commercial weather data API with no API key required."
    )
  )
  
  res_obj <- make_api_response(
    success = TRUE,
    data = payload,
    source = "Open-Meteo Weather API (https://open-meteo.com/en/docs)",
    data_status = "available",
    last_updated = curr$time
  )
  
  http_cache_set(cache_key, res_obj)
  return(res_obj)
}
