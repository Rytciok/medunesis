import { getActiveFloweringSources } from "@/lib/flowering/calendar";
import { WeatherDay } from "@/lib/weather/types";

export type HoneyFlowLabel = "Bitės pluša" | "Bitės dirba lėčiau" | "Bitės ilsisi";

export type HoneyFlowCondition = {
  date: string;
  weather: WeatherDay;
  score: number;
  label: HoneyFlowLabel;
  summary: string;
  factors: string[];
  activeSources: string[];
};

function labelForScore(score: number): HoneyFlowLabel {
  if (score >= 80) return "Bitės pluša";
  if (score >= 50) return "Bitės dirba lėčiau";
  return "Bitės ilsisi";
}

function midpoint(day: WeatherDay) {
  return (day.tempMax + day.tempMin) / 2;
}

export function scoreHoneyFlow(day: WeatherDay): HoneyFlowCondition {
  const temp = midpoint(day);
  const date = new Date(`${day.date}T12:00:00`);
  const activeSources = getActiveFloweringSources(date).map((source) => source.name);
  let score = 50;
  const factors: string[] = [];

  if (temp >= 20 && temp <= 26) {
    score += 25;
    factors.push("Temperatūra labai palanki bičių skrydžiui.");
  } else if ((temp >= 15 && temp < 20) || (temp > 26 && temp <= 29)) {
    score += 12;
    factors.push("Temperatūra tinkama, nors ne ideali.");
  } else if (temp < 12 || temp > 32) {
    score -= 22;
    factors.push("Temperatūra gali riboti stabilų darbą.");
  } else {
    factors.push("Temperatūros sąlygos medunešiui vidutinės.");
  }

  if (day.windSpeed <= 12) {
    score += 12;
    factors.push("Vėjas pakankamai silpnas patogiam skrydžiui.");
  } else if (day.windSpeed <= 22) {
    score += 2;
    factors.push("Vėjas vidutinis ir gali lėtinti aktyvumą.");
  } else {
    score -= 16;
    factors.push("Stiprus vėjas gali riboti bičių skrydį.");
  }

  if (day.precipitationMm <= 1 && day.precipitationProbability < 35) {
    score += 12;
    factors.push("Lietaus tikimybė maža.");
  } else if (day.precipitationMm <= 5) {
    score -= 4;
    factors.push("Trumpi lietūs gali pertraukti darbą.");
  } else {
    score -= 24;
    factors.push("Lietus greičiausiai sumažins nektaro rinkimą.");
  }

  if (day.humidity >= 45 && day.humidity <= 75) {
    score += 4;
    factors.push("Drėgmė atrodo palanki.");
  } else {
    score -= 3;
    factors.push("Drėgmė mažiau palanki.");
  }

  if (activeSources.length > 0) {
    score += 10;
    factors.push(`Tikėtina, kad žydi: ${activeSources.join(", ")}.`);
  } else {
    score -= 8;
    factors.push("Sezoniniame kalendoriuje nėra ryškaus nektaro šaltinio.");
  }

  score = Math.max(0, Math.min(100, Math.round(score)));
  const label = labelForScore(score);
  const summary = score >= 80
    ? "Pagal šios dienos orus bitės turėtų plušėti, jei vietinis žydėjimas pakankamas."
    : score >= 50
      ? "Pagal šios dienos orus bitės turėtų būti aktyvios, bet darbas gali būti su pertraukomis."
      : "Pagal šios dienos orus bitės greičiausiai ilsėsis arba dirbs labai silpnai.";

  return { date: day.date, weather: day, score, label, summary, factors, activeSources };
}
