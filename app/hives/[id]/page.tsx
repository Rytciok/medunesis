import { notFound, redirect } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { RecommendationCard } from "@/components/recommendations/recommendation-card";
import { ConditionCard } from "@/components/weather/condition-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth/user";
import { getApiaryById, getHiveById } from "@/lib/data/mockHives";
import { getMunicipalityBySlug } from "@/lib/data/municipalities";
import { getWeatherForecast } from "@/services/weatherService";
import { scoreHoneyFlow } from "@/lib/scoring/honeyFlow";
import { colonyStrengthLabel } from "@/lib/recommendations/labels";
import { buildHiveRecommendation } from "@/services/recommendationService";

export default async function HiveDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const hive = getHiveById(id);
  if (!hive) notFound();
  const apiary = getApiaryById(hive.apiaryId);
  if (!apiary) notFound();
  const municipality = getMunicipalityBySlug(hive.municipalitySlug);
  if (!municipality) notFound();
  const condition = scoreHoneyFlow((await getWeatherForecast(municipality)).days[0]);
  const recommendation = buildHiveRecommendation(hive, condition);

  return (
    <PageShell className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">{hive.name}</h1>
        <p className="text-muted-foreground">{apiary.name} · {apiary.address}</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <RecommendationCard recommendation={recommendation} />
        <ConditionCard condition={condition} title="Lauko sąlygos" />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Avilio profilis</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
          <p><span className="text-muted-foreground">Šeimos stiprumas:</span> {colonyStrengthLabel(hive.colonyStrength)}</p>
          <p><span className="text-muted-foreground">Bitynas:</span> {apiary.name}</p>
          <p><span className="text-muted-foreground">Adresas:</span> {apiary.address}</p>
          <p><span className="text-muted-foreground">Avilio tipas:</span> {hive.hiveType ?? "Nenurodyta"}</p>
          <p><span className="text-muted-foreground">Motinėlės amžius:</span> {hive.queenAge ?? "nežinoma"}</p>
          <p><span className="text-muted-foreground">Medaus korpusai:</span> {hive.honeySuperCount ?? 0}</p>
          <p><span className="text-muted-foreground">Paskutinė apžiūra:</span> {hive.lastInspectionDate ?? "Nenurodyta"}</p>
          <p><span className="text-muted-foreground">Paskutinis medaus ėmimas:</span> {hive.lastHarvestDate ?? "Nenurodyta"}</p>
        </CardContent>
      </Card>
    </PageShell>
  );
}
