// =============================================
// CONFIG
// =============================================
// api ya halne hoo

const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// =============================================
// STATE
// =============================================
let currentTempC = null;   
let currentUnit = "C";     
let weatherData = null;    

// =============================================
// MAIN FUNCTION - Get Weather
// =============================================
async function getWeather() {
    const city = document.getElementById("cityInput").value.trim();

    if (!city) {
        showError("Please enter a city name!");
        return;
    }

    showLoader(true);
    hideError();
    hideWeatherCard();

    try {
        const response = await fetch(`${BASE_URL}?q=${city}&appid=${CONFIG.API_KEY}&units=metric`);

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("City not found. Please check the city name.");
            } else if (response.status === 401) {
                throw new Error("Invalid API Key.");
            } else {
                throw new Error("Something went wrong. Please try again.");
            }
        }

        weatherData = await response.json();
        currentTempC = weatherData.main.temp;
        currentUnit = "C";

        displayWeather(weatherData);

    } catch (error) {
        showError(error.message);
    } finally {
        showLoader(false);
    }
}

// =============================================
// DISPLAY WEATHER DATA
// =============================================
function displayWeather(data) {
    document.getElementById("cityName").textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById("dateTime").textContent = getFormattedDate();
    document.getElementById("temp").textContent = `${Math.round(data.main.temp)}°C`;
    
    // Safely check for description and icon
    if (data.weather && data.weather.length > 0) {
        document.getElementById("weatherDesc").textContent = data.weather[0].description;
        const iconCode = data.weather[0].icon;
        document.getElementById("weatherIcon").src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    }

    // Safely check for humidity, wind, visibility, and feels_like so the app doesn't crash
    document.getElementById("humidity").textContent = data.main && data.main.humidity !== undefined ? `${data.main.humidity}%` : "N/A";
    document.getElementById("windSpeed").textContent = data.wind && data.wind.speed !== undefined ? `${(data.wind.speed * 3.6).toFixed(1)} km/h` : "N/A";
    document.getElementById("visibility").textContent = data.visibility !== undefined ? `${(data.visibility / 1000).toFixed(1)} km` : "N/A";
    document.getElementById("feelsLike").textContent = data.main && data.main.feels_like !== undefined ? `${Math.round(data.main.feels_like)}°C` : "N/A";

    document.getElementById("unitBtn").textContent = "Switch to °F";
    currentUnit = "C";

    showWeatherCard();
    changeBackground(data.weather && data.weather.length > 0 ? data.weather[0].main : "Clear");
}

// =============================================
// TOGGLE CELSIUS / FAHRENHEIT
// =============================================
function toggleUnit() {
    if (currentTempC === null) return;

    if (currentUnit === "C") {
        const tempF = (currentTempC * 9/5) + 32;
        const feelsLikeF = (weatherData.main.feels_like * 9/5) + 32;

        document.getElementById("temp").textContent = `${Math.round(tempF)}°F`;
        document.getElementById("feelsLike").textContent = weatherData.main.feels_like !== undefined ? `${Math.round(feelsLikeF)}°F` : "N/A";
        document.getElementById("unitBtn").textContent = "Switch to °C";
        currentUnit = "F";
    } else {
        document.getElementById("temp").textContent = `${Math.round(currentTempC)}°C`;
        document.getElementById("feelsLike").textContent = weatherData.main.feels_like !== undefined ? `${Math.round(weatherData.main.feels_like)}°C` : "N/A";
        document.getElementById("unitBtn").textContent = "Switch to °F";
        currentUnit = "C";
    }
}

// =============================================
// CHANGE BACKGROUND BASED ON WEATHER
// =============================================
function changeBackground(weatherMain) {
    const gradients = {
        Clear:        "linear-gradient(135deg, #1a1a2e, #0f3460, #e94560)",
        Clouds:       "linear-gradient(135deg, #2c3e50, #3d5a6b, #4a6fa5)",
        Rain:         "linear-gradient(135deg, #1c2833, #2c3e50, #34495e)",
        Drizzle:      "linear-gradient(135deg, #2c3e50, #4ca1af, #2c3e50)",
        Thunderstorm: "linear-gradient(135deg, #0f0c29, #302b63, #24243e)",
        Snow:         "linear-gradient(135deg, #e0eafc, #cfdef3, #a8c0d6)",
        Mist:         "linear-gradient(135deg, #3d3d3d, #8e9eab, #eef2f3)",
        Haze:         "linear-gradient(135deg, #3d3d3d, #8e9eab, #eef2f3)",
        Fog:          "linear-gradient(135deg, #606c88, #3f4c6b, #606c88)",
    };

    document.body.style.background = gradients[weatherMain] || gradients["Clear"];
}

// =============================================
// HELPER - Get Formatted Date
// =============================================
function getFormattedDate() {
    const now = new Date();
    const options = { weekday: "long", year: "numeric", month: "short", day: "numeric" };
    return now.toLocaleDateString("en-US", options);
}

// =============================================
// HELPER - Handle Enter Key Press
// =============================================
function handleKeyPress(event) {
    if (event.key === "Enter") getWeather();
}

// =============================================
// HELPERS - Show/Hide Elements
// =============================================
function showLoader(show) {
    document.getElementById("loader").style.display = show ? "block" : "none";
}
function showError(message) {
    document.getElementById("errorText").textContent = message;
    document.getElementById("errorMsg").style.display = "block";
}
function hideError() {
    document.getElementById("errorMsg").style.display = "none";
}
function showWeatherCard() {
    document.getElementById("weatherCard").style.display = "block";
}
function hideWeatherCard() {
    document.getElementById("weatherCard").style.display = "none";
}