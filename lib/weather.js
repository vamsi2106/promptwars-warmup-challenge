/**
 * @fileoverview OpenWeatherMap API wrapper for KisanSetu.
 * Server-side only.
 */

const WEATHER_API_BASE = "https://api.openweathermap.org/data/2.5";
const KEY = process.env.OPENWEATHER_API_KEY;

/**
 * Fetches current weather for given coordinates.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<object>}
 */
export async function getCurrentWeather(lat, lon) {
  const url = `${WEATHER_API_BASE}/weather?lat=${lat}&lon=${lon}&appid=${KEY}&units=metric`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
  const data = await res.json();

  return {
    city: data.name,
    temp: Math.round(data.main.temp),
    feelsLike: Math.round(data.main.feels_like),
    humidity: data.main.humidity,
    description: data.weather[0]?.description ?? "clear",
    icon: data.weather[0]?.icon ?? "01d",
    windSpeed: Math.round(data.wind?.speed ?? 0),
    visibility: data.visibility ? Math.round(data.visibility / 1000) : null,
    uvIndex: null,
  };
}

/**
 * Fetches 5-day / 3-hour forecast.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<object>}
 */
export async function getRainForecast(lat, lon) {
  const url = `${WEATHER_API_BASE}/forecast?lat=${lat}&lon=${lon}&appid=${KEY}&units=metric&cnt=8`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  if (!res.ok) throw new Error(`Forecast API error: ${res.status}`);
  const data = await res.json();

  const next6Hours = data.list.slice(0, 2); // Next 6 hours (2 × 3h)
  const maxRainProb = Math.round(
    Math.max(...next6Hours.map((f) => (f.pop ?? 0) * 100))
  );
  const hasHeavyRain = next6Hours.some(
    (f) => (f.rain?.["3h"] ?? 0) > 2 || (f.pop ?? 0) > 0.6
  );

  return {
    rainProbabilityPercent: maxRainProb,
    hasHeavyRainExpected: hasHeavyRain,
    nextPeriods: next6Hours.map((f) => ({
      time: new Date(f.dt * 1000).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      temp: Math.round(f.main.temp),
      description: f.weather[0]?.description ?? "",
      rainMm: f.rain?.["3h"] ?? 0,
      rainProb: Math.round((f.pop ?? 0) * 100),
    })),
  };
}

/**
 * Returns realistic mandi (market) prices for common crops.
 * In production, this would call the eNAM / Agmarknet API.
 * @param {string} [state="Telangana"]
 * @returns {object[]}
 */
export function getMandiPrices(state = "Telangana") {
  const base = {
    Telangana: [
      { crop: "Cotton",       price: 7420, unit: "quintal", change: +120 },
      { crop: "Rice",         price: 2850, unit: "quintal", change:  -40 },
      { crop: "Maize",        price: 1980, unit: "quintal", change:  +55 },
      { crop: "Groundnut",    price: 5600, unit: "quintal", change:  +80 },
      { crop: "Turmeric",     price: 18200, unit: "quintal", change: -200 },
    ],
    Maharashtra: [
      { crop: "Soybean",      price: 4800, unit: "quintal", change:  +60 },
      { crop: "Onion",        price:  920, unit: "quintal", change:  -80 },
      { crop: "Sugarcane",    price:  350, unit: "quintal", change:   +5 },
      { crop: "Cotton",       price: 7300, unit: "quintal", change: +100 },
      { crop: "Wheat",        price: 2250, unit: "quintal", change:  +25 },
    ],
    Punjab: [
      { crop: "Wheat",        price: 2275, unit: "quintal", change:  +15 },
      { crop: "Rice",         price: 2950, unit: "quintal", change:  -20 },
      { crop: "Mustard",      price: 5200, unit: "quintal", change:  +40 },
      { crop: "Potato",       price:  880, unit: "quintal", change:  +30 },
      { crop: "Maize",        price: 2020, unit: "quintal", change:  +10 },
    ],
  };

  return base[state] ?? base["Telangana"];
}
