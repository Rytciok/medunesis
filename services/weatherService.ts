import { Municipality } from "@/lib/data/municipalities";
import { WeatherForecast } from "@/lib/weather/types";

const cache = new Map<string, { expiresAt: number; forecast: WeatherForecast }>();

export async function getWeatherForecast(municipality: Municipality): Promise<WeatherForecast> {
  const key = municipality.slug;
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.forecast;
  }

  try {
    const params = new URLSearchParams({
      latitude: String(municipality.latitude),
      longitude: String(municipality.longitude),
      timezone: "Europe/Vilnius",
      forecast_days: "7",
      daily: [
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_sum",
        "precipitation_probability_max",
        "wind_speed_10m_max",
        "relative_humidity_2m_mean",
        "cloud_cover_mean"
      ].join(",")
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
      next: { revalidate: 60 * 60 }
    });

    if (!response.ok) {
      throw new Error("Weather request failed");
    }

    const data = await response.json();
    const forecast: WeatherForecast = {
      source: "open-meteo",
      days: data.daily.time.map((date: string, index: number) => ({
        date,
        tempMax: data.daily.temperature_2m_max[index],
        tempMin: data.daily.temperature_2m_min[index],
        precipitationMm: data.daily.precipitation_sum[index] ?? 0,
        precipitationProbability: data.daily.precipitation_probability_max[index] ?? 0,
        windSpeed: data.daily.wind_speed_10m_max[index] ?? 0,
        humidity: data.daily.relative_humidity_2m_mean[index] ?? 65,
        cloudCover: data.daily.cloud_cover_mean[index] ?? 50
      }))
    };
    cache.set(key, { forecast, expiresAt: Date.now() + 60 * 60 * 1000 });
    return forecast;
  } catch {
    const today = new Date();
    return {
      source: "fallback",
      days: Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() + index);
        return {
          date: date.toISOString().slice(0, 10),
          tempMax: 22 - index,
          tempMin: 13,
          precipitationMm: index === 2 || index === 5 ? 4 : 0.5,
          precipitationProbability: index === 2 || index === 5 ? 65 : 20,
          windSpeed: index === 1 || index === 4 ? 18 : 10,
          humidity: 64,
          cloudCover: 45
        };
      })
    };
  }
}
