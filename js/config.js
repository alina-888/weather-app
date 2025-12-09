export const weatherEmojisDay = {
    // Clear / sun
    0: "☀️",
    1: "🌤️",

    // Cloudy
    2: "⛅",
    3: "☁️",

    // Fog
    45: "🌫️",
    48: "🌫️",

    // Drizzle
    51: "🌦️",
    53: "🌦️",
    55: "🌦️",

    // Freezing drizzle
    56: "🌧️",
    57: "🌧️",

    // Rain
    61: "🌧️",
    63: "🌧️",
    65: "🌧️",

    // Freezing rain
    66: "🌧️",
    67: "🌧️",

    // Snow
    71: "❄️",
    73: "❄️",
    75: "❄️",

    // Snow grains
    77: "❄️",

    // Rain showers
    80: "🌦️",
    81: "🌦️",
    82: "🌧️",

    // Snow showers
    85: "❄️",
    86: "❄️",

    // Thunderstorm
    95: "⛈️",
    96: "⛈️",
    99: "⛈️",
};

export const weatherEmojisNight = {
    0: "🌕",   // Clear sky (night)
    1: "🌖",
    2: "🌘"
};

export const weatherDescriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Moderate drizzle",
    55: "Dense drizzle",
    56: "Freezing drizzle (light)",
    57: "Freezing drizzle (dense)",
    61: "Slight rain",
    63: "Moderate rain",
    65: "Heavy rain",
    66: "Freezing rain (light)",
    67: "Freezing rain (heavy)",
    71: "Slight snow fall",
    73: "Moderate snow fall",
    75: "Heavy snow fall",
    77: "Snow grains",
    80: "Slight rain showers",
    81: "Moderate rain showers",
    82: "Violent rain showers",
    85: "Slight snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with slight hail",
    99: "Thunderstorm with heavy hail"
};

export const TRANSITION_MINUTES = 60;

export const WEATHER_API = "https://api.open-meteo.com/v1/forecast";
export const GEOCODING_API = "https://geocoding-api.open-meteo.com/v1/search";
