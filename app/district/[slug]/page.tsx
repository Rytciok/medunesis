import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { LithuaniaMap } from "@/components/map/lithuania-map";
import { OutlookGrid } from "@/components/weather/outlook-grid";
import { ConditionCard } from "@/components/weather/condition-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getMunicipalityBySlug } from "@/lib/data/municipalities";
import { scoreHoneyFlow } from "@/lib/scoring/honeyFlow";
import { getWeatherForecast } from "@/services/weatherService";
import { getCurrentUser } from "@/lib/auth/user";
import { getPostHogClient } from "@/lib/posthog-server";

export default async function DistrictPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const municipality = getMunicipalityBySlug(slug);
  if (!municipality) notFound();

  const [forecast, user] = await Promise.all([
    getWeatherForecast(municipality),
    getCurrentUser(),
  ]);
  const conditions = forecast.days.map(scoreHoneyFlow);
  const today = conditions[0];

  if (user) {
    const posthog = getPostHogClient();
    posthog.capture({
      distinctId: user.id,
      event: "district_viewed",
      properties: {
        district_slug: slug,
        district_name: municipality.name,
        county: municipality.county,
      },
    });
    await posthog.shutdown();
  }

  return (
    <PageShell className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          <p className="text-sm font-medium text-primary">{municipality.county} apskritis</p>
          <h1 className="text-3xl font-semibold sm:text-5xl">{municipality.name}</h1>
          <p className="max-w-xl text-muted-foreground">
            Lauko sąlygų įvertinimas medunešiui pagal orus, žydėjimą ir savaitės prognozę. Tai nėra avilio valdymo nurodymai.
          </p>
          <Link href="/hives/new">
            <Button>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Pridėti bityną ir avilius
            </Button>
          </Link>
        </div>
        <LithuaniaMap selected={municipality} />
      </div>

      <ConditionCard condition={today} title="Šiandienos medunešio įvertinimas" />

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">7 dienų prognozė</h2>
        <OutlookGrid conditions={conditions} />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Kas turėjo įtakos įvertinimui</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          {today.factors.map((factor) => (
            <div key={factor} className="rounded-md bg-muted px-3 py-2">{factor}</div>
          ))}
        </CardContent>
      </Card>
    </PageShell>
  );
}
