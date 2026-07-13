"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, LocateFixed } from "lucide-react";
import { LithuaniaMap } from "@/components/map/lithuania-map";
import { ForecastConditionsCard } from "@/components/weather/forecast-conditions-card";
import { Button } from "@/components/ui/button";
import { HoneyFlowCondition } from "@/lib/scoring/honeyFlow";
import { Municipality, municipalities } from "@/lib/data/municipalities";

type HomeMapInsightsProps = {
  initialMunicipality: Municipality;
  initialConditions: HoneyFlowCondition[];
};

type LocationPoint = {
  latitude: number;
  longitude: number;
};

function distanceKm(a: LocationPoint, b: LocationPoint) {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const deltaLat = toRad(b.latitude - a.latitude);
  const deltaLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

function nearestMunicipality(location: LocationPoint) {
  return municipalities.reduce((nearest, municipality) => {
    const currentDistance = distanceKm(location, municipality);
    const nearestDistance = distanceKm(location, nearest);
    return currentDistance < nearestDistance ? municipality : nearest;
  }, municipalities[0]);
}

function truncateAddress(address: string) {
  return address.length > 60 ? `${address.slice(0, 57)}...` : address;
}

function fallbackAddress(location: LocationPoint) {
  return `${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}`;
}

export function HomeMapInsights({ initialMunicipality, initialConditions }: HomeMapInsightsProps) {
  const [selectedSlug, setSelectedSlug] = useState(initialMunicipality.slug);
  const [selected, setSelected] = useState(initialMunicipality);
  const [conditions, setConditions] = useState(initialConditions);
  const [selectedLocation, setSelectedLocation] = useState<LocationPoint>({
    latitude: initialMunicipality.latitude,
    longitude: initialMunicipality.longitude
  });
  const [address, setAddress] = useState(initialMunicipality.name);
  const [isLoading, setIsLoading] = useState(false);
  const [isAddressLoading, setIsAddressLoading] = useState(false);

  const mapCenter = useMemo(() => selectedLocation, [selectedLocation]);

  const handleCurrentLocation = useCallback(() => {
    if (!("geolocation" in navigator)) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const currentLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        };
        const nearest = nearestMunicipality(currentLocation);
        setSelectedLocation(currentLocation);
        setSelectedSlug(nearest.slug);
      },
      () => undefined,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  useEffect(() => {
    handleCurrentLocation();
  }, [handleCurrentLocation]);

  useEffect(() => {
    const controller = new AbortController();
    setIsAddressLoading(true);

    const params = new URLSearchParams({
      format: "jsonv2",
      lat: String(selectedLocation.latitude),
      lon: String(selectedLocation.longitude),
      zoom: "18",
      addressdetails: "1",
      "accept-language": "lt"
    });

    fetch(`https://nominatim.openstreetmap.org/reverse?${params}`, {
      signal: controller.signal
    })
      .then((response) => {
        if (!response.ok) throw new Error("Reverse geocoding failed");
        return response.json();
      })
      .then((data: { display_name?: string; name?: string }) => {
        setAddress(data.display_name || data.name || fallbackAddress(selectedLocation));
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setAddress(fallbackAddress(selectedLocation));
      })
      .finally(() => {
        setIsAddressLoading(false);
      });

    return () => controller.abort();
  }, [selectedLocation]);

  useEffect(() => {
    const municipality = municipalities.find((item) => item.slug === selectedSlug) ?? initialMunicipality;
    setSelected(municipality);

    if (municipality.slug === initialMunicipality.slug) {
      setConditions(initialConditions);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    fetch(`/api/district/${municipality.slug}/conditions`)
      .then((response) => response.json())
      .then((data: { conditions?: HoneyFlowCondition[] }) => {
        if (!cancelled && data.conditions) {
          setConditions(data.conditions);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialConditions, initialMunicipality, selectedSlug]);

  return (
    <section className="home-map-section space-y-0">
      <div className="home-map-shell mobile-full-bleed">
        <div className="relative">
          <LithuaniaMap
            selected={selected}
            center={mapCenter}
            markerLabel={isAddressLoading ? "Ieškoma adreso..." : truncateAddress(address)}
            onCenterChange={(center) => {
              const nearest = nearestMunicipality(center);
              setSelectedLocation(center);
              setSelectedSlug(nearest.slug);
            }}
            className="home-map-canvas mx-auto w-full"
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Naudoti dabartinę vietą"
            title="Naudoti dabartinę vietą"
            onClick={handleCurrentLocation}
            className="home-location-button absolute bottom-[calc(25%+16px)] z-30 rounded-xl border-0 bg-card/95 shadow-md backdrop-blur"
          >
            <LocateFixed className="h-5 w-5" aria-hidden="true" />
          </Button>
          <div className="home-forecast-shell mobile-full-bleed absolute top-3/4 z-20 grid gap-4 px-0">
            {isLoading ? (
              <div className="flex min-h-32 items-center justify-center rounded-lg bg-card text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                Atnaujinamos sąlygos
              </div>
            ) : (
              <ForecastConditionsCard conditions={conditions} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
