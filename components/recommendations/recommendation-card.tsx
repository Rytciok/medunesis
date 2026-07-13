import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HiveRecommendation } from "@/lib/recommendations/types";

export function RecommendationCard({ recommendation }: { recommendation: HiveRecommendation }) {
  const badgeVariant = recommendation.level === "warning" || recommendation.level === "urgent" ? "secondary" : "default";
  const levelLabel = {
    positive: "palanku",
    neutral: "neutralu",
    warning: "atsargiai",
    urgent: "skubu"
  }[recommendation.level];
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle>{recommendation.title}</CardTitle>
          <Badge variant={badgeVariant}>{levelLabel}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm font-medium">{recommendation.suggestedAction}</p>
        <p className="text-sm text-muted-foreground">Kitas tinkamas patikrinimo langas: {recommendation.nextCheckWindow}</p>
        <ul className="space-y-2 text-sm text-muted-foreground">
          {recommendation.reasons.map((reason) => (
            <li key={reason} className="rounded-md bg-muted px-3 py-2">{reason}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
