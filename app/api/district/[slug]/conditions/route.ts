import { NextResponse } from "next/server";
import { getMunicipalityBySlug } from "@/lib/data/municipalities";
import { scoreHoneyFlow } from "@/lib/scoring/honeyFlow";
import { getWeatherForecast } from "@/services/weatherService";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const municipality = getMunicipalityBySlug(slug);

  if (!municipality) {
    return NextResponse.json({ error: "District not found" }, { status: 404 });
  }

  const forecast = await getWeatherForecast(municipality);
  return NextResponse.json({
    municipality,
    conditions: forecast.days.map(scoreHoneyFlow)
  });
}
