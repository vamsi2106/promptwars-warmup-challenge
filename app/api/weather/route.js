/**
 * @fileoverview Weather API proxy for KisanSetu.
 * GET /api/weather?lat=17.38&lon=78.48
 */

import { NextResponse } from "next/server";
import { getCurrentWeather, getRainForecast, getMandiPrices } from "../../lib/weather";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const lat = parseFloat(searchParams.get("lat") ?? "17.3850");
  const lon = parseFloat(searchParams.get("lon") ?? "78.4867");
  const state = searchParams.get("state") ?? "Telangana";

  try {
    const [weather, rain] = await Promise.all([
      getCurrentWeather(lat, lon),
      getRainForecast(lat, lon),
    ]);

    const mandiPrices = getMandiPrices(state);

    return NextResponse.json({
      success: true,
      weather,
      rain,
      mandiPrices,
    });
  } catch (error) {
    console.error("[/api/weather] Error:", error);
    // Return fallback data rather than failing the whole page
    return NextResponse.json({
      success: false,
      weather: {
        city: "Hyderabad",
        temp: 32,
        feelsLike: 35,
        humidity: 58,
        description: "partly cloudy",
        icon: "02d",
        windSpeed: 12,
      },
      rain: {
        rainProbabilityPercent: 20,
        hasHeavyRainExpected: false,
        nextPeriods: [],
      },
      mandiPrices: getMandiPrices(state),
    });
  }
}
