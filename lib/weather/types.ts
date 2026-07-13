export type WeatherDay = {
  date: string;
  tempMax: number;
  tempMin: number;
  precipitationMm: number;
  precipitationProbability: number;
  windSpeed: number;
  humidity: number;
  cloudCover: number;
};

export type WeatherForecast = {
  source: "open-meteo" | "fallback";
  days: WeatherDay[];
};
