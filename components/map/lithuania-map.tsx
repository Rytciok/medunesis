"use client";

import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import { Municipality } from "@/lib/data/municipalities";
import { cn } from "@/lib/utils";

type MapPoint = {
  latitude: number;
  longitude: number;
};

type LithuaniaMapProps = {
  selected: Municipality;
  center?: MapPoint;
  markerLabel?: string;
  markerHint?: string;
  onCenterChange?: (center: MapPoint) => void;
  className?: string;
};

const THREE_TIMES_ZOOM_DELTA = Math.log2(3);

export function LithuaniaMap({
  selected,
  center,
  markerLabel,
  markerHint = "Judink žemėlapį savo bityno vietai pasirinkti",
  onCenterChange,
  className
}: LithuaniaMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const onCenterChangeRef = useRef(onCenterChange);
  const initialCenterRef = useRef(center ?? selected);
  const initialZoomRef = useRef((center ? 13 : 7) - THREE_TIMES_ZOOM_DELTA);
  const selectedCenterRef = useRef(center ?? selected);
  const isSyncingRef = useRef(false);
  const didDragRef = useRef(false);
  const didZoomRef = useRef(false);

  useEffect(() => {
    onCenterChangeRef.current = onCenterChange;
  }, [onCenterChange]);

  useEffect(() => {
    if (!containerRef.current) return;
    const mapCenter = initialCenterRef.current;
    const map = new maplibregl.Map({
      container: containerRef.current,
      attributionControl: false,
      style: {
        version: 8,
        sources: {
          cartoPositron: {
            type: "raster",
            tiles: ["https://a.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}@2x.png"],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap contributors &copy; CARTO"
          },
          cartoPositronLabels: {
            type: "raster",
            tiles: ["https://a.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}@2x.png"],
            tileSize: 256,
            attribution: "&copy; OpenStreetMap contributors &copy; CARTO"
          }
        },
        layers: [
          {
            id: "carto-positron",
            type: "raster",
            source: "cartoPositron",
            paint: {
              "raster-brightness-max": 0.9,
              "raster-contrast": 0.08,
              "raster-fade-duration": 0
            }
          },
          {
            id: "carto-positron-labels",
            type: "raster",
            source: "cartoPositronLabels",
            paint: {
              "raster-fade-duration": 0
            }
          }
        ]
      },
      center: [mapCenter.longitude, mapCenter.latitude],
      zoom: initialZoomRef.current
    });

    mapRef.current = map;
    map.scrollZoom.disable();

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const lockedCenter = selectedCenterRef.current;
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      const zoomDelta = Math.max(-0.45, Math.min(0.45, -delta * 0.004));
      const nextZoom = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), map.getZoom() + zoomDelta));

      didZoomRef.current = true;
      isSyncingRef.current = true;
      map.jumpTo({
        center: [lockedCenter.longitude, lockedCenter.latitude],
        zoom: nextZoom
      });
    };

    map.getCanvasContainer().addEventListener("wheel", handleWheel, { passive: false });

    map.on("dragstart", () => {
      didDragRef.current = true;
    });
    map.on("zoomstart", () => {
      didZoomRef.current = true;
    });
    map.on("moveend", () => {
      const nextCenter = map.getCenter();
      const nextPoint = { latitude: nextCenter.lat, longitude: nextCenter.lng };
      const previousCenter = selectedCenterRef.current;
      const centerChanged =
        Math.abs(nextPoint.latitude - previousCenter.latitude) > 0.00001 ||
        Math.abs(nextPoint.longitude - previousCenter.longitude) > 0.00001;

      if (isSyncingRef.current) {
        isSyncingRef.current = false;
        return;
      }

      if (!centerChanged) return;

      if (didDragRef.current) {
        didDragRef.current = false;
        didZoomRef.current = false;
        selectedCenterRef.current = nextPoint;
        onCenterChangeRef.current?.(nextPoint);
        return;
      }

      if (didZoomRef.current) {
        didZoomRef.current = false;
        isSyncingRef.current = true;
        map.easeTo({
          center: [previousCenter.longitude, previousCenter.latitude],
          zoom: map.getZoom(),
          duration: 0
        });
      }
    });

    return () => {
      map.getCanvasContainer().removeEventListener("wheel", handleWheel);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!center || !mapRef.current) return;
    selectedCenterRef.current = center;
    const currentCenter = mapRef.current.getCenter();
    const hasMoved =
      Math.abs(currentCenter.lat - center.latitude) > 0.00001 ||
      Math.abs(currentCenter.lng - center.longitude) > 0.00001;

    if (hasMoved) {
      isSyncingRef.current = true;
      mapRef.current.easeTo({
        center: [center.longitude, center.latitude],
        duration: 350
      });
    }
  }, [center]);

  return (
    <div className={cn("relative h-80 w-full overflow-hidden rounded-2xl sm:h-[330px]", className)}>
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center">
        <div className="mb-2 rounded-md bg-white px-3 py-2 text-center shadow-md">
          <p className="max-w-64 truncate text-sm font-semibold text-sky-950">{markerLabel ?? selected.name}</p>
          <p className="text-xs text-muted-foreground">{markerHint}</p>
        </div>
        <div className="relative flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/20 ring-2 ring-white shadow-md">
          <div className="h-3.5 w-3.5 rounded-full bg-sky-500 ring-2 ring-sky-100" />
        </div>
      </div>
    </div>
  );
}
