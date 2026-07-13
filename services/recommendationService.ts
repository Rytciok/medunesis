import { HoneyFlowCondition } from "@/lib/scoring/honeyFlow";
import { Hive, HiveRecommendation } from "@/lib/recommendations/types";

function daysSince(date?: string) {
  if (!date) return Number.POSITIVE_INFINITY;
  const then = new Date(`${date}T12:00:00`).getTime();
  return Math.floor((Date.now() - then) / 86400000);
}

export function buildHiveRecommendation(hive: Hive, condition: HoneyFlowCondition): HiveRecommendation {
  const inspectionAge = daysSince(hive.lastInspectionDate);
  const superAge = daysSince(hive.lastSuperAddedDate);
  const harvestAge = daysSince(hive.lastHarvestDate);
  const goodWeather = condition.score >= 70;
  const poorWeather = condition.score < 50;
  const reasons: string[] = [`Pasirinktoje vietoje: ${condition.label}.`];

  if (poorWeather) {
    reasons.push("Lietus, vėjas arba temperatūra šiandien gali trukdyti avilio atidarymui.");
    if (inspectionAge > 10) reasons.push(`Nuo paskutinės apžiūros praėjo ${inspectionAge} d.`);
    return {
      title: "Neatidarinėk avilio be būtinybės.",
      level: "warning",
      suggestedAction: "Palauk ramesnio oro, nebent yra skubi priežastis tikrinti šeimą.",
      nextCheckWindow: "Dar kartą peržiūrėk artimiausių 1-3 dienų prognozę.",
      reasons
    };
  }

  if (inspectionAge <= 3) {
    reasons.push("Avilys buvo apžiūrėtas neseniai.");
    return {
      title: "Skubių veiksmų šiandien nereikia.",
      level: "neutral",
      suggestedAction: "Toliau stebėk orus ir žydėjimo langą.",
      nextCheckWindow: "Peržiūrėk dar kartą po 3-5 dienų.",
      reasons
    };
  }

  if (goodWeather && hive.colonyStrength === "strong" && condition.activeSources.length > 0 && superAge > 10) {
    reasons.push("Šeima pažymėta kaip stipri.");
    reasons.push(`Nektaro šaltiniai gali būti aktyvūs: ${condition.activeSources.join(", ")}.`);
    reasons.push(Number.isFinite(superAge) ? `Nuo magazino uždėjimo praėjo ${superAge} d.` : "Magazino uždėjimo data nenurodyta.");
    if (harvestAge > 21) {
      reasons.push("Jei magazinai daugiausia užakiuoti, gali būti tinkamas metas planuoti medaus ėmimą.");
    }
    return {
      title: "Verta patikrinti, ar nereikia dar vieno magazino.",
      level: "positive",
      suggestedAction: "Prieš sprendžiant dėl magazino ar medaus ėmimo, įvertink vietą ir užakiuotas atsargas.",
      nextCheckWindow: "Šiandien arba artimiausią ramią, sausą dieną.",
      reasons
    };
  }

  if (goodWeather && inspectionAge > 7) {
    reasons.push(`Nuo paskutinės apžiūros praėjo ${inspectionAge} d.`);
    return {
      title: "Geras laikas apžiūrėti avilį.",
      level: "positive",
      suggestedAction: "Apsvarstyk įprastą apžiūrą, kol sąlygos palankios.",
      nextCheckWindow: "Per artimiausias 1-2 tinkamas dienas.",
      reasons
    };
  }

  reasons.push("Avilio duomenys nerodo skubių veiksmų poreikio.");
  return {
    title: "Toliau stebėk šį avilį.",
    level: "neutral",
    suggestedAction: "Kitos apžiūros metu įvertink vietą, perų vaizdą ir atsargas.",
    nextCheckWindow: "Per artimiausią savaitę.",
    reasons
  };
}
