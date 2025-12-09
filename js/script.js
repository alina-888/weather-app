import { weatherEmojisDay, weatherEmojisNight, weatherDescriptions } from "./config.js";
import { getLocalTimeString, getSunStatus } from "./utils.js";

let url = new URL("http://localhost:63342/weather-app/index.html");
let urlParams = null;
//get last searched city from localStorage
const savedCity = localStorage.getItem("lastCity");
const input = document.getElementById("city");


// Check URL parameters for city
const queryString = window.location.search;
urlParams = new URLSearchParams(queryString);
const urlCity = urlParams.get('city');
if (urlCity) {
    const city = urlCity.split('-').join(' ');
    input.value = city;
    fetchWeatherForCity(city);
}else{
    if (savedCity) {
        urlParams.set('city', savedCity.split(' ').join('-'));
        window.location.replace(`${url}?${urlParams}`);
        // input.value = savedCity;
    }

// If there's a city in the input, fetch its weather on load
    if(input.value){
        urlParams.set('city', input.value.split(' ').join('-'));
        window.location.replace(`${url}?${urlParams}`);
    }

}





// Fetch weather for a given city
function fetchWeatherForCity(city) {
    if (!city) return;
    // Save last searched city to localStorage
    localStorage.setItem("lastCity", city);

    // get latitude and longitude for the city
    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=10&language=en&format=json`)
        .then(r => r.json())
        .then(geo => {
            if(!geo.results || geo.results.length === 0){
                console.error("City not found");
                document.querySelector("#today-weather .date-label").textContent =
                    "City not found. Please try again.";
                return;
            }

            const lat = geo.results[0].latitude;
            const lon = geo.results[0].longitude;

            return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,is_day,precipitation,precipitation_probability,cloud_cover,weather_code&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min,weather_code&past_days=3&timezone=auto`);
        })
        .then(r => r.json())
        .then(data => {

            console.log("FULL DATA:", data);

            displayAllWeatherCards(data);
        })
        .catch(err => console.error(err));
}

// Get weather data for a specific day (offset from today)
function getWeatherForDay(data, dayOffset) {
    if (!data.daily || !data.daily.time) {
        console.warn("No daily data available");
        return null;
    }

    // Find today's date index
    const today = new Date().toISOString().split('T')[0];
    const todayIndex = data.daily.time.indexOf(today);
    console.log("Today index:", todayIndex);
    if (todayIndex === -1) {
        console.warn("Could not find today's date in data");
        return null;
    }

    // Get the index for the target day
    const targetIndex = todayIndex + dayOffset;
    console.log("Target index for day offset", dayOffset, "is", targetIndex);
    if (targetIndex < 0 || targetIndex >= data.daily.time.length) {
        console.warn(`No data available for day offset ${dayOffset}`);
        return null;
    }

    const targetDate = data.daily.time[targetIndex];
    const weatherCode = data.daily.weather_code[targetIndex];
    const tempMax = data.daily.temperature_2m_max[targetIndex];
    const tempMin = data.daily.temperature_2m_min[targetIndex];
    const sunrise = data.daily.sunrise[targetIndex];
    const sunset = data.daily.sunset[targetIndex];

    // Format the date nicely
    const dateObj = new Date(targetDate);

    let formattedDate = dateObj.toLocaleDateString("en-US", {
            weekday: 'long',
            month: 'short',
            day: 'numeric'
        });


    // Get weather icon and description
    const icon = weatherEmojisDay[weatherCode] || "❓";
    const description = weatherDescriptions[weatherCode] || "unknown weather";

    return {
        date: formattedDate,
        weatherCode: weatherCode,
        icon: icon,
        description: description,
        tempMax: tempMax,
        tempMin: tempMin,
        sunrise: sunrise,
        sunset: sunset,
        rawDate: targetDate
    };
}

// Search button click handler
document.getElementById("search").addEventListener("click", () => {
    urlParams.set('city', input.value.split(' ').join('-'));
    window.location.replace(`${url}?${urlParams}`);
});

// Main function to display all weather cards
function displayAllWeatherCards(data) {
    if(!data || !data.current) return;


    // Display yesterday's weather
    const yesterdayData = getWeatherForDay(data, -1);
    if (yesterdayData) {
        displayWeatherCard('yesterday-weather', yesterdayData, false);
    }

    // Display today's weather (current)
    displayTodayWeather(data);

    // Display tomorrow's weather
    const tomorrowData = getWeatherForDay(data, 1);
    if (tomorrowData) {
        displayWeatherCard('tomorrow-weather', tomorrowData, false);
    }

    // Display day after tomorrow
    const dayAfterData = getWeatherForDay(data, 2);
    if (dayAfterData) {
        displayWeatherCard('day-after-weather', dayAfterData, false);
    }
}

// Display today's weather with current conditions
function displayTodayWeather(data) {
    const card = document.getElementById('today-weather');
    if (!card) return;

    const code = data.current.weather_code;


    const icon = data.current.is_day === 0
        ? weatherEmojisNight[code] || weatherEmojisDay[code] || "❓"
        : weatherEmojisDay[code] || "❓";

    const description = weatherDescriptions[code] || "unknown weather";
    const precipitation = data.current.precipitation;

    getLocalTimeString(data);
    getSunStatus(data);

    card.querySelector('.date-label').textContent = "Today";
    card.querySelector('.weather-icon').textContent = `${icon} ${description}`;
    card.querySelector('.temperature').textContent = `${data.current.temperature_2m}°C`;

    if(precipitation !== 0){
        card.querySelector('.precipitation').textContent = `Precipitation: ${precipitation}`;
    } else {
        card.querySelector('.precipitation').textContent = `Precipitation: none`;
    }

    card.querySelector('.precipitation-probability').textContent =
        `Precipitation probability: ${data.current.precipitation_probability}%`;
    card.querySelector('.cloud-cover').textContent =
        `Cloud cover: ${data.current.cloud_cover}%`;
}

// Reusable function to display weather for any day
function displayWeatherCard(cardId, weatherData, showDetails = false) {
    const card = document.getElementById(cardId);
    if (!card || !weatherData) return;

    card.querySelector('.date-label').textContent = weatherData.date;
    card.querySelector('.weather-icon').textContent = `${weatherData.icon}`;
    card.querySelector('.weather-description').textContent = weatherData.description;

    // Show temperature range for past/future days
    if (weatherData.tempMax !== undefined && weatherData.tempMin !== undefined) {
        card.querySelector('.temperature').textContent =
            `${weatherData.tempMax}°C / ${weatherData.tempMin}°C`;
    }
}

// Apply theme based on time of day
// function applyTheme(theme) {
//     document.body.classList.remove("day", "night", "sunset-sunrise");
//
//     if (theme === "sunrise" || theme === "sunset") {
//         document.body.classList.add("sunset-sunrise");
//     } else if (theme === "day") {
//         document.body.classList.add("day");
//     } else {
//         document.body.classList.add("night");
//     }
// }




//TODO review and uncomment
//
// const suggestionsBox = document.getElementById("suggestions");
//
// input.addEventListener("input", async () => {
//     const query = input.value.trim();
//
//     if (query.length < 2) {
//         suggestionsBox.style.display = "none";
//         return;
//     }
//
//     // Fetch suggestions
//     const response = await fetch(
//         `https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=5&language=en&format=json`
//     );
//     const data = await response.json();
//
//     // No results
//     if (!data.results) {
//         suggestionsBox.innerHTML = "";
//         suggestionsBox.style.display = "none";
//         return;
//     }
//
//     // Fill suggestions
//     suggestionsBox.innerHTML = "";
//     data.results.forEach(city => {
//         const li = document.createElement("li");
//         li.textContent = `${city.name}, ${city.country} (${city.admin1 || ""})`;
//
//         li.addEventListener("click", () => {
//             input.value = city.name;               // fill input
//             suggestionsBox.style.display = "none"; // hide dropdown
//         });
//
//         suggestionsBox.appendChild(li);
//     });
//
//     suggestionsBox.style.display = "block";
// });

// document.addEventListener("click", (e) => {
//     if (!e.target.closest(".autocomplete-container")) {
//         suggestionsBox.style.display = "none";
//     }
// });

const inputs = document.querySelectorAll('.controls input');
const carousel = document.getElementById("carousel");
let position = 2;
const maxPosition = 4;
const minPosition = 1;

function updatePosition(newPosition) {
    position = newPosition;
    carousel.style.setProperty('--position', position);
}

document.getElementById("prev-btn").addEventListener("click", () => {
    console.log(position);
    if (position > minPosition) {
        updatePosition(position - 1);
        inputs[position - 1].checked = true;
    }
    console.log(position);
});

document.getElementById("next-btn").addEventListener("click", () => {
    if (position < maxPosition) {
        updatePosition(position + 1);
        inputs[position - 1].checked = true;
    }
    console.log(position);
});

inputs.forEach((input, index) => {
    input.addEventListener('change', () => {
        position = index + 1;
        updatePosition(position);
    });
});

const video = document.getElementById('video-background');

function loadVideo() {
    if (video.readyState === 0) {
        video.load();
    }
}