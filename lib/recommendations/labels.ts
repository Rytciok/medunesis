import { Hive } from "@/lib/recommendations/types";

export function colonyStrengthLabel(strength: Hive["colonyStrength"]) {
  if (strength === "weak") return "silpna";
  if (strength === "medium") return "vidutinė";
  return "stipri";
}
