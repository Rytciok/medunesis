import { NextResponse } from "next/server";

type AddressSuggestion = {
  displayName: string;
  latitude?: string;
  longitude?: string;
  placeId: string;
  provider: "google" | "nominatim" | "photon";
};

function normalizeAddressText(value: string) {
  return value
    .toLocaleLowerCase("lt-LT")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function dedupeSuggestions(suggestions: AddressSuggestion[]) {
  const seen = new Set<string>();
  return suggestions.filter((suggestion) => {
    const key = normalizeAddressText(`${suggestion.latitude}-${suggestion.longitude}-${suggestion.displayName}`);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function googleRequestHeaders(apiKey: string) {
  return {
    "X-Goog-Api-Key": apiKey,
    Referer: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  };
}

async function searchNominatim(query: string, signal: AbortSignal): Promise<AddressSuggestion[]> {
  const params = new URLSearchParams({
    format: "jsonv2",
    q: query,
    addressdetails: "1",
    limit: "8",
    countrycodes: "lt",
    dedupe: "1",
    "accept-language": "lt"
  });

  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: {
      "User-Agent": "Medonesis local preview address autocomplete"
    },
    signal
  });
  if (!response.ok) throw new Error("Nominatim search failed");

  const data = await response.json() as Array<{ display_name?: string; lat?: string; lon?: string; place_id?: number }>;
  return data
    .filter((item) => item.display_name && item.lat && item.lon && item.place_id)
    .map((item) => ({
      displayName: item.display_name as string,
      latitude: item.lat as string,
      longitude: item.lon as string,
      placeId: `nominatim-${item.place_id}`,
      provider: "nominatim"
    }));
}

async function searchGooglePlaces(
  query: string,
  sessionToken: string | null,
  apiKey: string,
  signal: AbortSignal
): Promise<AddressSuggestion[]> {
  const response = await fetch("https://places.googleapis.com/v1/places:autocomplete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...googleRequestHeaders(apiKey),
      "X-Goog-FieldMask": [
        "suggestions.placePrediction.place",
        "suggestions.placePrediction.placeId",
        "suggestions.placePrediction.text.text"
      ].join(",")
    },
    body: JSON.stringify({
      input: query,
      includedRegionCodes: ["lt"],
      languageCode: "lt",
      ...(sessionToken ? { sessionToken } : {})
    }),
    signal
  });

  if (!response.ok) throw new Error("Google Places autocomplete failed");

  const data = await response.json() as {
    suggestions?: Array<{
      placePrediction?: {
        place?: string;
        placeId?: string;
        text?: { text?: string };
      };
    }>;
  };

  return (data.suggestions ?? [])
    .map((suggestion) => suggestion.placePrediction)
    .filter((prediction): prediction is NonNullable<typeof prediction> =>
      Boolean(prediction?.text?.text && (prediction.place || prediction.placeId))
    )
    .map((prediction) => ({
      displayName: prediction.text?.text as string,
      placeId: prediction.place ?? prediction.placeId as string,
      provider: "google" as const
    }));
}

async function searchPhoton(query: string, signal: AbortSignal): Promise<AddressSuggestion[]> {
  const params = new URLSearchParams({
    q: query,
    lat: "54.6872",
    lon: "25.2797",
    limit: "8",
    lang: "lt"
  });

  const response = await fetch(`https://photon.komoot.io/api/?${params}`, { signal });
  if (!response.ok) throw new Error("Photon search failed");

  const data = await response.json() as {
    features?: Array<{
      geometry?: { coordinates?: [number, number] };
      properties?: {
        osm_id?: number;
        name?: string;
        street?: string;
        housenumber?: string;
        city?: string;
        district?: string;
        country?: string;
        countrycode?: string;
      };
    }>;
  };

  return (data.features ?? [])
    .filter((feature) => {
      const properties = feature.properties;
      const coordinates = feature.geometry?.coordinates;
      const countryText = `${properties?.country ?? ""} ${properties?.countrycode ?? ""}`;
      return Boolean(
        coordinates &&
        properties?.name &&
        (normalizeAddressText(countryText).includes("lietuva") || normalizeAddressText(countryText).includes("lt"))
      );
    })
    .map((feature) => {
      const properties = feature.properties;
      const coordinates = feature.geometry?.coordinates as [number, number];
      const streetLine = [properties?.street ?? properties?.name, properties?.housenumber]
        .filter(Boolean)
        .join(" ");
      const displayName = [streetLine, properties?.district, properties?.city, "Lietuva"]
        .filter(Boolean)
        .join(", ");

      return {
        displayName,
        latitude: String(coordinates[1]),
        longitude: String(coordinates[0]),
        placeId: `photon-${properties?.osm_id ?? displayName}`,
        provider: "photon"
      };
    });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const sessionToken = searchParams.get("sessionToken");

  if (query.length < 3) {
    return NextResponse.json({ suggestions: [] });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const googleApiKey = process.env.GOOGLE_MAPS_API_KEY;
    if (googleApiKey) {
      try {
        const googleSuggestions = dedupeSuggestions(
          await searchGooglePlaces(query, sessionToken, googleApiKey, controller.signal)
        ).slice(0, 5);

        if (googleSuggestions.length > 0) {
          return NextResponse.json({ suggestions: googleSuggestions });
        }
      } catch {
        // Keep the address field useful in local/dev environments if Google is unavailable.
      }
    }

    const results = await Promise.allSettled([
      searchPhoton(query, controller.signal),
      searchNominatim(query, controller.signal)
    ]);
    const suggestions = dedupeSuggestions(
      results.flatMap((result) => result.status === "fulfilled" ? result.value : [])
    ).slice(0, 8);

    return NextResponse.json({ suggestions });
  } finally {
    clearTimeout(timeoutId);
  }
}
