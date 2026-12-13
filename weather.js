
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const locationButton = document.getElementById("locationButton");
const unitToggle = document.getElementById("unitToggle");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const currentDate = document.getElementById("currentDate");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const feelsLike = document.getElementById("feelsLike");
const weatherSummary = document.getElementById("weatherSummary");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");
const cloudCover = document.getElementById("cloudCover");
const forecastGrid = document.getElementById("forecastGrid");

let isCelsius = true;
let weatherData = null;

const weatherConditions = {
    0: { text: "Clear Sky", icon: "☀️" },
    1: { text: "Mainly Clear", icon: "🌤️" },
    2: { text: "Partly Cloudy", icon: "⛅" },
    3: { text: "Overcast", icon: "☁️" },
    45: { text: "Foggy", icon: "🌫️" },
    48: { text: "Rime Fog", icon: "🌫️" },
    51: { text: "Light Drizzle", icon: "🌦️" },
    53: { text: "Moderate Drizzle", icon: "🌧️" },
    55: { text: "Heavy Drizzle", icon: "🌧️" },
    61: { text: "Light Rain", icon: "🌦️" },
    63: { text: "Moderate Rain", icon: "🌧️" },
    65: { text: "Heavy Rain", icon: "🌧️" },
    71: { text: "Light Snow", icon: "🌨️" },
    73: { text: "Moderate Snow", icon: "❄️" },
    75: { text: "Heavy Snow", icon: "❄️" },
    77: { text: "Snow Grains", icon: "🌨️" },
    80: { text: "Rain Showers", icon: "🌦️" },
    81: { text: "Moderate Showers", icon: "🌧️" },
    82: { text: "Heavy Showers", icon: "⛈️" },
    85: { text: "Snow Showers", icon: "🌨️" },
    86: { text: "Heavy Snow Showers", icon: "❄️" },
    95: { text: "Thunderstorm", icon: "⛈️" },
    96: { text: "Thunderstorm with Hail", icon: "⛈️" },
    99: { text: "Heavy Thunderstorm", icon: "⛈️" }
};

function getWeatherInfo(code, isDay = true) {
    if (code === 0 && !isDay) {
        return { text: "Clear Night", icon: "🌙" };
    }

    if (code === 1 && !isDay) {
        return { text: "Mostly Clear", icon: "🌙" };
    }

    return weatherConditions[code] || {
        text: "Unknown Weather",
        icon: "🌤️"
    };
}

function convertTemperature(value) {
    if (isCelsius) {
        return Math.round(value);
    }

    return Math.round((value * 9 / 5) + 32);
}

function formatTemperature(value) {
    const unit = isCelsius ? "°C" : "°F";
    return `${convertTemperature(value)}${unit}`;
}

function showMessage(text, isError = true) {
    message.textContent = text;
    message.style.color = isError ? "#D46C6C" : "#4B9B78";
}

function setLoading(loading) {
    searchButton.disabled = loading;
    searchButton.textContent = loading ? "Loading..." : "Search";
}

async function searchCity(city) {
    if (!city.trim()) {
        showMessage("Please enter a city name.");
        return;
    }

    setLoading(true);
    showMessage("Finding your city...", false);

    try {
        const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to search for this city.");
        }

        const data = await response.json();

        if (!data.results || data.results.length === 0) {
            throw new Error("City not found. Please check the spelling.");
        }

        const place = data.results[0];

        const locationName = [
            place.name,
            place.admin1,
            place.country
        ].filter(Boolean).filter((value, index, array) =>
            array.indexOf(value) === index
        ).join(", ");

        await getWeather(place.latitude, place.longitude, locationName);

    } catch (error) {
        showMessage(error.message);
    } finally {
        setLoading(false);
    }
}

async function getWeather(latitude, longitude, locationName) {
    try {
        const params = new URLSearchParams({
            latitude: latitude,
            longitude: longitude,
            current: [
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "is_day",
                "weather_code",
                "cloud_cover",
                "pressure_msl",
                "wind_speed_10m"
            ].join(","),
            daily: [
                "weather_code",
                "temperature_2m_max",
                "temperature_2m_min"
            ].join(","),
            timezone: "auto",
            forecast_days: "5"
        });

        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?${params}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const data = await response.json();

        if (!data.current || !data.daily) {
            throw new Error("Weather information is unavailable.");
        }

        weatherData = {
            location: locationName,
            current: data.current,
            daily: data.daily
        };

        displayWeather();
        showMessage("Weather updated successfully!", false);

    } catch (error) {
        showMessage(error.message);
    }
}

function displayWeather() {
    if (!weatherData) return;

    const current = weatherData.current;
    const condition = getWeatherInfo(
        current.weather_code,
        current.is_day === 1
    );

    cityName.textContent = weatherData.location;
    currentDate.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    weatherIcon.textContent = condition.icon;
    temperature.textContent = formatTemperature(current.temperature_2m);
    weatherCondition.textContent = condition.text;
    feelsLike.textContent =
        `Feels like ${formatTemperature(current.apparent_temperature)}`;

    humidity.textContent = `${current.relative_humidity_2m}%`;
    windSpeed.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    pressure.textContent = `${Math.round(current.pressure_msl)} hPa`;
    cloudCover.textContent = `${current.cloud_cover}%`;

    weatherSummary.textContent =
        `${condition.text} • ${Math.round(current.relative_humidity_2m)}% humidity`;

    displayForecast();
}

function displayForecast() {
    const daily = weatherData.daily;

    forecastGrid.innerHTML = "";

    daily.time.forEach(function(date, index) {
        const condition = getWeatherInfo(daily.weather_code[index]);

        const forecastCard = document.createElement("div");
        forecastCard.className = "forecast-card";

        const day = document.createElement("p");
        day.className = "forecast-day";

        day.textContent = index === 0
            ? "Today"
            : new Date(date + "T12:00:00").toLocaleDateString("en-IN", {
                weekday: "short"
            });

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = condition.icon;

        const high = document.createElement("p");
        high.className = "forecast-temp";
        high.textContent = formatTemperature(
            daily.temperature_2m_max[index]
        );

        const low = document.createElement("p");
        low.className = "forecast-min";
        low.textContent = formatTemperature(
            daily.temperature_2m_min[index]
        );

        forecastCard.append(day, icon, high, low);
        forecastGrid.appendChild(forecastCard);
    });
}

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    searchCity(cityInput.value.trim());
});

unitToggle.addEventListener("click", function() {
    isCelsius = !isCelsius;

    unitToggle.textContent = isCelsius
        ? "°C / °F"
        : "°F / °C";

    if (weatherData) {
        displayWeather();
    }
});

locationButton.addEventListener("click", function() {
    if (!navigator.geolocation) {
        showMessage("Location detection is not supported by your browser.");
        return;
    }

    locationButton.disabled = true;
    locationButton.textContent = "Locating...";

    navigator.geolocation.getCurrentPosition(
        async function(position) {
            try {
                await getWeather(
                    position.coords.latitude,
                    position.coords.longitude,
                    "Your Current Location"
                );
            } finally {
                locationButton.disabled = false;
                locationButton.textContent = "◎ Use My Location";
            }
        },
        function(error) {
            let errorMessage = "Unable to get your location.";

            if (error.code === 1) {
                errorMessage = "Please allow location access in your browser.";
            } else if (error.code === 2) {
                errorMessage = "Your location is currently unavailable.";
            } else if (error.code === 3) {
                errorMessage = "Location request timed out. Please try again.";
            }

            showMessage(errorMessage);
            locationButton.disabled = false;
            locationButton.textContent = "◎ Use My Location";
        },
        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
});
