const form = document.getElementById("weather-form");
const input = document.getElementById("location-input");
const searchBtn = document.getElementById("search-btn");
const statusEl = document.getElementById("status");
const weatherCard = document.getElementById("weather-card");

const placeNameEl = document.getElementById("place-name");
const currentSummaryEl = document.getElementById("current-summary");
const tempValueEl = document.getElementById("temp-value");
const feelsLikeValueEl = document.getElementById("feels-like-value");
const humidityValueEl = document.getElementById("humidity-value");
const windValueEl = document.getElementById("wind-value");
const forecastListEl = document.getElementById("forecast-list");

const weatherCodeDescriptions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Freezing drizzle",
  57: "Heavy freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with hail",
  99: "Severe thunderstorm with hail",
};

function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  searchBtn.textContent = isLoading ? "Loading..." : "Get weather";
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#fecaca" : "#bae6fd";
}

function weatherText(code) {
  return weatherCodeDescriptions[code] ?? "Unknown conditions";
}

function formatPlaceName(place) {
  const locationParts = [place.name, place.admin1, place.country].filter(Boolean);
  return locationParts.join(", ");
}

function formatDay(dateISO) {
  return new Date(dateISO).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

async function fetchJSON(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Weather service failed (${response.status})`);
  }

  return response.json();
}

function renderWeather(place, weather) {
  const current = weather.current;
  const daily = weather.daily;
  const currentUnits = weather.current_units;
  const dailyUnits = weather.daily_units;

  placeNameEl.textContent = formatPlaceName(place);
  currentSummaryEl.textContent = weatherText(current.weather_code);
  tempValueEl.textContent = `${current.temperature_2m}${currentUnits.temperature_2m}`;
  feelsLikeValueEl.textContent = `${current.apparent_temperature}${currentUnits.apparent_temperature}`;
  humidityValueEl.textContent = `${current.relative_humidity_2m}${currentUnits.relative_humidity_2m}`;
  windValueEl.textContent = `${current.wind_speed_10m} ${currentUnits.wind_speed_10m}`;

  forecastListEl.innerHTML = "";

  for (let i = 1; i <= 3; i += 1) {
    const li = document.createElement("li");
    li.className = "forecast-item";

    const day = formatDay(daily.time[i]);
    const summary = weatherText(daily.weather_code[i]);
    const temps = `${daily.temperature_2m_min[i]}${dailyUnits.temperature_2m_min} / ${daily.temperature_2m_max[i]}${dailyUnits.temperature_2m_max}`;
    const rainChance = `${daily.precipitation_probability_max[i]}${dailyUnits.precipitation_probability_max}`;

    li.innerHTML = `
      <span>${day}</span>
      <span>${summary}</span>
      <span>${temps}</span>
      <span>Rain: ${rainChance}</span>
    `;

    forecastListEl.appendChild(li);
  }

  weatherCard.classList.remove("hidden");
}

async function onSubmit(event) {
  event.preventDefault();
  const query = input.value.trim();

  if (!query) {
    setStatus("Please enter a location.", true);
    return;
  }

  weatherCard.classList.add("hidden");
  setLoading(true);
  setStatus("Looking up your location...");

  try {
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      query
    )}&count=1&language=en&format=json`;
    const geoData = await fetchJSON(geocodeUrl);

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("Location not found. Try another city/town.");
    }

    const place = geoData.results[0];
    setStatus("Fetching weather...");

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&forecast_days=4&timezone=auto`;
    const weatherData = await fetchJSON(weatherUrl);

    renderWeather(place, weatherData);
    setStatus(`Showing weather for ${formatPlaceName(place)}.`);
  } catch (error) {
    setStatus(error.message || "Something went wrong while fetching weather.", true);
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", onSubmit);
