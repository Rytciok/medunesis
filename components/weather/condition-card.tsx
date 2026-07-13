import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { HoneyFlowCondition } from "@/lib/scoring/honeyFlow";

export function ConditionCard({ condition, title = "Šiandien" }: { condition: HoneyFlowCondition; title?: string }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <CardTitle>{condition.label}</CardTitle>
          </div>
          <Badge variant={condition.score >= 70 ? "default" : "secondary"}>{condition.score}/100</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={condition.score} />
        <p className="text-sm leading-6 text-muted-foreground">{condition.summary}</p>
        <ul className="space-y-2 text-sm">
          {condition.factors.slice(0, 4).map((factor) => (
            <li key={factor} className="rounded-md bg-muted px-3 py-2">{factor}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
