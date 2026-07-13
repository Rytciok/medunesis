import { NextResponse } from "next/server";

type AddressDetails = {
  displayName: string;
  latitude: string;
  longitude: string;
  placeId: string;
  provider: "google";
};

function googlePlaceResourceName(placeId: string) {
  return placeId.startsWith("places/") ? placeId : `places/${placeId}`;
}

function googleRequestHeaders(apiKey: string) {
  return {
    "X-Goog-Api-Key": apiKey,
    Referer: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  };
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const placeId = searchParams.get("placeId")?.trim() ?? "";
  const sessionToken = searchParams.get("sessionToken")?.trim() ?? "";
  const googleApiKey = process.env.GOOGLE_MAPS_API_KEY;

  if (!placeId) {
    return NextResponse.json({ error: "Missing placeId" }, { status: 400 });
  }

  if (!googleApiKey) {
    return NextResponse.json({ error: "Google Places is not configured" }, { status: 503 });
  }

  const params = new URLSearchParams({
    languageCode: "lt",
    regionCode: "lt"
  });
  if (sessionToken) params.set("sessionToken", sessionToken);

  const response = await fetch(`https://places.googleapis.com/v1/${googlePlaceResourceName(placeId)}?${params}`, {
    headers: {
      ...googleRequestHeaders(googleApiKey),
      "X-Goog-FieldMask": "id,formattedAddress,location"
    }
  });

  if (!response.ok) {
    return NextResponse.json({ error: "Google Places details failed" }, { status: response.status });
  }

  const data = await response.json() as {
    id?: string;
    formattedAddress?: string;
    location?: { latitude?: number; longitude?: number };
  };

  if (!data.formattedAddress || data.location?.latitude === undefined || data.location.longitude === undefined) {
    return NextResponse.json({ error: "Incomplete address details" }, { status: 502 });
  }

  const suggestion: AddressDetails = {
    displayName: data.formattedAddress,
    latitude: String(data.location.latitude),
    longitude: String(data.location.longitude),
    placeId: data.id ?? placeId,
    provider: "google"
  };

  return NextResponse.json({ suggestion });
}
