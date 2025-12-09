function timeDiff(future, now) {
    return future - now;
}
function formatTimeDiff(diffMs) {
    const diffMin = Math.round(diffMs / (1000 * 60));

    if (Math.abs(diffMin) < 60) return `${diffMin} min`;
    const hours = Math.floor(diffMin / 60);
    const minutes = diffMin % 60;

    return minutes > 0 ? `${hours} h ${minutes} min` : `${hours} h`;
}

let timeUpdateInterval = null;
let sunStatusInterval = null;

export function getLocalTime(data)  {
    const timezone = data.timezone;
    const now = new Date();  // Current device time

    const formatted = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: timezone
    });

    return {
        formatted: formatted,
        dateObj: new Date(now.toLocaleString("en-US", { timeZone: timezone }))
    };

}
export function getLocalTimeString(data) {

    function updateTime() {
        const localTime = getLocalTime(data);
        document.getElementById("local_time").textContent =
            "Local time: " + localTime.formatted;
    }

    // Then update every second for real-time display
    timeUpdateInterval = setInterval(updateTime, 1000);
}

function getTodayDaily(data) {
    const today = new Date().toISOString().split("T")[0];  // "2025-12-04"

    return data.daily.time
        .map((date, i) => ({ index: i, date }))
        .find(item => item.date === today);
}

export function getSunStatus(data) {
    if (!data.daily || !data.daily.sunrise || !data.daily.sunset) {
        return "Sunrise/sunset data not available";
    }

    // Clear any existing interval
    if (sunStatusInterval) {
        clearInterval(sunStatusInterval);
    }

    const todayEntry = getTodayDaily(data);
    const sunrise = new Date(data.daily.sunrise[todayEntry.index]);
    const sunset = new Date(data.daily.sunset[todayEntry.index]);

    // Function to update the sun status display
    function updateSunStatus() {
        const now = getLocalTime(data).dateObj; // Use actual current time, not stale API time

        const toSunrise = timeDiff(sunrise, now);
        const toSunset = timeDiff(sunset, now);
        console.log(`Sunrise ${sunrise}, toSunrise: ${toSunrise})`);
        console.log(`Sunset: ${sunset}, toSunset: ${toSunset}`);
        const transitionPeriod = 60 * 60 * 1000; // 60 minutes in milliseconds
        const isSunrise = Math.abs(toSunrise) <= transitionPeriod;
        const isSunset = Math.abs(toSunset) <= transitionPeriod;
        const isDay = data.current.is_day;
        const isTransition = isSunrise || isSunset;

        applyTheme(isDay, isTransition, data.current.weather_code);

        let statusText;
        if (Math.abs(toSunrise) < Math.abs(toSunset)) {
            if (toSunrise >= 0)
                statusText = `🌅 Sunrise in ${formatTimeDiff(toSunrise)}`;
            else
                statusText = `🌄 Sunrise was ${formatTimeDiff(-toSunrise)} ago`;
        } else {
            if (toSunset >= 0)
                statusText = `🌇 Sunset in ${formatTimeDiff(toSunset)}`;
            else
                statusText = `🌆 Sunset was ${formatTimeDiff(-toSunset)} ago`;
        }

        const sunEventElement = document.querySelector('.sun-event');
        if (sunEventElement) {
            sunEventElement.textContent = statusText;
        }
    }

    // Update immediately
    updateSunStatus();

    // Then update every minute for real-time countdown
    sunStatusInterval = setInterval(updateSunStatus, 60000);
}

function applyTheme(isDay, isTransition, weather_code) {
    document.body.classList.remove("day", "night", "sunset-sunrise", "cloudy-day", "rainy", "snowy");

    if (isTransition) {
        document.body.classList.add("sunset-sunrise");
    } else if (isDay === 1) {
        if(weather_code === 2 || weather_code === 3){
            document.body.classList.add("cloudy-day");
        }
        if([71, 73, 75, 77, 85, 86].includes(weather_code)){
            document.body.classList.add("snowy");
        }
        if([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(weather_code)){
            document.body.classList.add("rainy");
        }
        document.body.classList.add("day");


    } else {
        document.body.classList.add("night");
    }
}
