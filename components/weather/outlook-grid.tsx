import { ConditionCard } from "@/components/weather/condition-card";
import { HoneyFlowCondition } from "@/lib/scoring/honeyFlow";

export function OutlookGrid({ conditions }: { conditions: HoneyFlowCondition[] }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {conditions.map((condition, index) => (
        <ConditionCard
          key={condition.date}
          condition={condition}
          title={index === 0 ? "Šiandien" : new Date(`${condition.date}T12:00:00`).toLocaleDateString("lt-LT", { weekday: "short", day: "numeric", month: "short" })}
        />
      ))}
    </div>
  );
}
