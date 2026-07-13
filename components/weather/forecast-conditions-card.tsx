"use client";

import { useMemo, useState } from "react";
import { CloudRain, Droplets, Thermometer, Wind, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { HoneyFlowCondition } from "@/lib/scoring/honeyFlow";
import { cn } from "@/lib/utils";

type AspectTone = "good" | "medium" | "bad";

type Aspect = {
  label: string;
  value: string;
  description: string;
  tone: AspectTone;
  Icon: LucideIcon;
};

const toneStyles: Record<AspectTone, string> = {
  good: "bg-white text-slate-950",
  medium: "bg-white text-slate-950",
  bad: "bg-white text-slate-950"
};

const iconBoxStyles: Record<AspectTone, string> = {
  good: "bg-emerald-50",
  medium: "bg-amber-50",
  bad: "bg-rose-50"
};

const iconStyles: Record<AspectTone, string> = {
  good: "text-emerald-600",
  medium: "text-amber-500",
  bad: "text-rose-600"
};

function dayTitle(condition: HoneyFlowCondition, index: number) {
  if (index === 0) return "Šiandien";
  const title = new Date(`${condition.date}T12:00:00`).toLocaleDateString("lt-LT", {
    weekday: "short"
  });
  return title.charAt(0).toLocaleUpperCase("lt-LT") + title.slice(1);
}

function selectorDate(condition: HoneyFlowCondition) {
  const date = new Date(`${condition.date}T12:00:00`);
  const month = date.toLocaleDateString("lt-LT", { month: "short" }).replace(".", "");
  return `${month.charAt(0).toLocaleUpperCase("lt-LT") + month.slice(1)} ${date.getDate()}`;
}

function selectedDate(condition: HoneyFlowCondition) {
  const date = new Date(`${condition.date}T12:00:00`);
  const month = date.toLocaleDateString("lt-LT", { month: "long" });
  return `${month.charAt(0).toLocaleUpperCase("lt-LT") + month.slice(1)} ${date.getDate()}`;
}

function activityColor(score: number) {
  if (score >= 80) return "hsl(152 76% 32%)";
  if (score >= 50) return "hsl(35 92% 42%)";
  return "hsl(354 70% 48%)";
}

function temperatureTone(tempMax: number, tempMin: number): AspectTone {
  const midpoint = (tempMax + tempMin) / 2;
  if (midpoint >= 20 && midpoint <= 26) return "good";
  if ((midpoint >= 15 && midpoint < 20) || (midpoint > 26 && midpoint <= 29)) return "medium";
  return "bad";
}

function windTone(windSpeed: number): AspectTone {
  if (windSpeed <= 12) return "good";
  if (windSpeed <= 22) return "medium";
  return "bad";
}

function rainTone(precipitationMm: number, precipitationProbability: number): AspectTone {
  if (precipitationMm <= 1 && precipitationProbability < 35) return "good";
  if (precipitationMm <= 5) return "medium";
  return "bad";
}

function humidityTone(humidity: number): AspectTone {
  if (humidity >= 45 && humidity <= 75) return "good";
  if ((humidity >= 35 && humidity < 45) || (humidity > 75 && humidity <= 85)) return "medium";
  return "bad";
}

function temperatureDescription(tone: AspectTone) {
  if (tone === "good") return "Temperatūra palanki bičių skrydžiui. Šiltas ir pastovus oras turėtų palaikyti darbą.";
  if (tone === "medium") return "Temperatūra tinkama, bet ne ideali. Bitės gali dirbti lėčiau.";
  return "Temperatūra gali riboti bičių aktyvumą. Medunešis dėl to gali būti silpnesnis.";
}

function windDescription(tone: AspectTone) {
  if (tone === "good") return "Vėjas silpnas, todėl skrydis turėtų būti patogus. Tai palanku nektaro rinkimui.";
  if (tone === "medium") return "Vėjas vidutinis ir gali lėtinti skrydį. Darbas lauke gali būti nepastovus.";
  return "Vėjas stiprus ir gali riboti bičių skrydį. Tikėtinas mažesnis aktyvumas.";
}

function rainDescription(tone: AspectTone, probability: number) {
  if (tone === "good") return `Lietaus mažai, kritulių tikimybė ${Math.round(probability)}%. Sąlygos neturėtų stipriai trukdyti darbui.`;
  if (tone === "medium") return `Galimi trumpi lietūs, kritulių tikimybė ${Math.round(probability)}%. Darbas gali būti su pertraukomis.`;
  return `Lietus tikėtinas, kritulių tikimybė ${Math.round(probability)}%. Bitės greičiausiai dirbs silpnai arba ilsėsis.`;
}

function humidityDescription(tone: AspectTone) {
  if (tone === "good") return "Drėgmė yra palanki. Ji neturėtų būti pagrindinis medunešį ribojantis veiksnys.";
  if (tone === "medium") return "Drėgmė vidutinė arba kiek nukrypusi nuo palankios. Poveikis turėtų būti nedidelis.";
  return "Drėgmė mažiau palanki. Ji gali prisidėti prie silpnesnio bičių aktyvumo.";
}

function aspectsFor(condition: HoneyFlowCondition): Aspect[] {
  const weather = condition.weather;
  const temperature = temperatureTone(weather.tempMax, weather.tempMin);
  const wind = windTone(weather.windSpeed);
  const rain = rainTone(weather.precipitationMm, weather.precipitationProbability);
  const humidity = humidityTone(weather.humidity);

  return [
    {
      label: "Temperatūra",
      value: `${Math.round(weather.tempMin)}-${Math.round(weather.tempMax)}°C`,
      description: temperatureDescription(temperature),
      tone: temperature,
      Icon: Thermometer
    },
    {
      label: "Vėjas",
      value: `${Math.round(weather.windSpeed)} km/h`,
      description: windDescription(wind),
      tone: wind,
      Icon: Wind
    },
    {
      label: "Lietus",
      value: `${weather.precipitationMm.toFixed(1)} mm`,
      description: rainDescription(rain, weather.precipitationProbability),
      tone: rain,
      Icon: CloudRain
    },
    {
      label: "Drėgmė",
      value: `${Math.round(weather.humidity)}%`,
      description: humidityDescription(humidity),
      tone: humidity,
      Icon: Droplets
    }
  ];
}

export function ForecastConditionsCard({ conditions }: { conditions: HoneyFlowCondition[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = conditions[selectedIndex] ?? conditions[0];
  const aspects = useMemo(() => aspectsFor(selected), [selected]);

  return (
    <Card className="forecast-card shadow-lg shadow-black/10">
      <CardContent className="forecast-card-content grid gap-0 p-0">
        <div className="forecast-day-selector border-b border-slate-200/70 p-1.5">
          <div className="forecast-day-list">
            {conditions.map((condition, index) => {
              const isSelected = selectedIndex === index;
              return (
                <button
                  key={condition.date}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className={cn(
                    "forecast-day-button flex items-center justify-between gap-3 rounded-md px-3 py-3 text-left transition-colors",
                    isSelected
                      ? "bg-slate-100 text-foreground"
                      : "hover:bg-slate-50"
                  )}
                >
                  <div>
                    <p className="font-medium">{dayTitle(condition, index)}</p>
                    <p className="forecast-day-date text-xs text-muted-foreground">{selectorDate(condition)}</p>
                  </div>
                  <div className="text-right">
                    <p className="forecast-day-score font-medium" style={{ color: activityColor(condition.score) }}>
                      {condition.score}%
                    </p>
                    <p className="forecast-day-label text-xs text-muted-foreground">{condition.label}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="forecast-details p-5">
          <div>
            <p className="text-sm leading-none text-muted-foreground">{selectedDate(selected)}</p>
            <h2 className="mt-4 text-2xl font-semibold leading-none text-slate-950">
              {selected.score}% bičių aktyvumas
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{selected.summary}</p>
          </div>

          <div className="mt-6 grid">
            {aspects.map(({ label, value, description, tone, Icon }, index) => (
              <div key={label} className={cn("py-3 first:pt-0", toneStyles[tone])}>
                <div className="flex min-w-0 items-start gap-3">
                  <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-md", iconBoxStyles[tone])}>
                    <Icon className={cn("h-4 w-4", iconStyles[tone])} aria-hidden="true" />
                  </div>
                  <div className={cn(
                    "min-w-0 space-y-0 border-b border-slate-200/70 pb-3",
                    index === aspects.length - 1 && "border-b-0"
                  )}>
                    <p className="text-sm font-normal leading-6 text-slate-950">
                      {label}: {value}
                    </p>
                    <p className="text-sm leading-6 text-slate-500">{description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
