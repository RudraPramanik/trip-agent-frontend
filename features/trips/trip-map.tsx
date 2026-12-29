"use client";

import { useEffect, useRef, useState } from "react";
import {
  LngLatBounds,
  Map as MapLibreMap,
  NavigationControl,
  setWorkerUrl,
  type ExpressionSpecification,
  type FilterSpecification,
  type MapLayerMouseEvent,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { getMapSatelliteStyleUrl, getMapStyleUrl } from "@/lib/config";
import { cn } from "@/lib/utils";
import type { TripGeoJson } from "@/types/trip-geojson";
import { describeDayHighlight } from "./trip-selection";
import { useTripSelection } from "./trip-selection-store";

/** MapLibre demo tiles — development only when NEXT_PUBLIC_MAP_STYLE_URL is unset. */
const DEV_OSM_FALLBACK_STYLE = "https://demotiles.maplibre.org/style.json";

const SOURCE_ID = "trip-geojson";
/** Light halo under the route so it reads on MapTiler street blues. */
const LINE_CASING_LAYER_ID = "trip-lines-casing";
const LINE_LAYER_ID = "trip-lines";
const POINT_LAYER_ID = "trip-points";

/**
 * High-contrast itinerary stroke — keep thin.
 * Thick terracotta + cream casing over dense OSRM roads painted a solid orange box.
 */
const ROUTE_LINE_COLOR = "#be123c";
const ROUTE_CASING_COLOR = "#ffffff";
const ROUTE_CASING_WIDTH = 3.5;
const ROUTE_LINE_WIDTH = 2;
const STOP_FILL = "#0f766e";
const STOP_STROKE = "#ffffff";

type BasemapMode = "street" | "satellite";

/** Turbopack/Next cannot bundle the MapLibre worker; serve copies from public/maplibre. */
const MAPLIBRE_WORKER_URL = "/maplibre/maplibre-gl-worker.mjs";
let mapLibreWorkerConfigured = false;

function ensureMapLibreWorker(): void {
  if (mapLibreWorkerConfigured || typeof window === "undefined") {
    return;
  }
  setWorkerUrl(MAPLIBRE_WORKER_URL);
  mapLibreWorkerConfigured = true;
}

type TripMapProps = {
  geojson: TripGeoJson;
  tripId: string;
  onCollapse: () => void;
  className?: string;
};

function applySelectionPaint(
  map: MapLibreMap,
  placeId: string | null,
  highlightedDay: number | null,
) {
  if (!map.getLayer(POINT_LAYER_ID)) {
    return;
  }
  const highlight = describeDayHighlight(highlightedDay);
  const pointOpacity: number | ExpressionSpecification =
    highlightedDay == null
      ? highlight.fullOpacity
      : ([
          "case",
          ["==", ["get", "day"], highlightedDay],
          highlight.fullOpacity,
          highlight.dimOpacity,
        ] as ExpressionSpecification);
  const lineOpacity: number | ExpressionSpecification =
    highlightedDay == null
      ? 0.95
      : ([
          "case",
          ["==", ["get", "day"], highlightedDay],
          0.95,
          highlight.dimOpacity,
        ] as ExpressionSpecification);
  map.setPaintProperty(POINT_LAYER_ID, "circle-opacity", pointOpacity);
  map.setPaintProperty(POINT_LAYER_ID, "circle-stroke-opacity", pointOpacity);
  map.setPaintProperty(LINE_LAYER_ID, "line-opacity", lineOpacity);
  const casingOpacity: number | ExpressionSpecification =
    highlightedDay == null
      ? 0.75
      : (["case", ["==", ["get", "day"], highlightedDay], 0.75, 0.15] as ExpressionSpecification);
  map.setPaintProperty(LINE_CASING_LAYER_ID, "line-opacity", casingOpacity);
  const circleColor: string | ExpressionSpecification = placeId
    ? (["case", ["==", ["get", "place_id"], placeId], "#b45309", STOP_FILL] as ExpressionSpecification)
    : STOP_FILL;
  const circleRadius: number | ExpressionSpecification = placeId
    ? (["case", ["==", ["get", "place_id"], placeId], 9, 7] as ExpressionSpecification)
    : 7;
  map.setPaintProperty(POINT_LAYER_ID, "circle-color", circleColor);
  map.setPaintProperty(POINT_LAYER_ID, "circle-radius", circleRadius);
}

function resolveStreetStyleUrl():
  | { style: string; usingDevFallback: boolean }
  | null {
  const configured = getMapStyleUrl();
  if (configured) {
    return { style: configured, usingDevFallback: false };
  }
  if (process.env.NODE_ENV === "development") {
    return { style: DEV_OSM_FALLBACK_STYLE, usingDevFallback: true };
  }
  return null;
}

function collectLngLats(geojson: TripGeoJson): [number, number][] {
  const coords: [number, number][] = [];
  for (const feature of geojson.features) {
    if (feature.geometry.type === "Point") {
      coords.push(feature.geometry.coordinates);
    } else if (feature.geometry.type === "LineString") {
      for (const c of feature.geometry.coordinates) {
        coords.push(c);
      }
    }
  }
  return coords;
}

/** Attach (or re-attach) trip GeoJSON after map load / setStyle. Coordinates stay server-sourced. */
function attachTripGeoJson(
  map: MapLibreMap,
  geojson: TripGeoJson,
  options: {
    fit: boolean;
    placeId: string | null;
    highlightedDay: number | null;
  },
): void {
  if (map.getLayer(POINT_LAYER_ID)) {
    map.removeLayer(POINT_LAYER_ID);
  }
  if (map.getLayer(LINE_LAYER_ID)) {
    map.removeLayer(LINE_LAYER_ID);
  }
  if (map.getLayer(LINE_CASING_LAYER_ID)) {
    map.removeLayer(LINE_CASING_LAYER_ID);
  }
  if (map.getSource(SOURCE_ID)) {
    map.removeSource(SOURCE_ID);
  }

  map.addSource(SOURCE_ID, {
    type: "geojson",
    data: geojson,
  });

  const lineFilter: FilterSpecification = [
    "==",
    ["geometry-type"],
    "LineString",
  ];

  map.addLayer({
    id: LINE_CASING_LAYER_ID,
    type: "line",
    source: SOURCE_ID,
    filter: lineFilter,
    layout: {
      "line-cap": "round",
      "line-join": "round",
    },
    paint: {
      "line-color": ROUTE_CASING_COLOR,
      "line-width": [
        "interpolate",
        ["linear"],
        ["zoom"],
        10,
        2,
        14,
        ROUTE_CASING_WIDTH,
        16,
        ROUTE_CASING_WIDTH + 1,
      ],
      "line-opacity": 0.75,
    },
  });

  map.addLayer({
    id: LINE_LAYER_ID,
    type: "line",
    source: SOURCE_ID,
    filter: lineFilter,
    layout: {
      "line-cap": "round",
      "line-join": "round",
    },
    paint: {
      "line-color": ROUTE_LINE_COLOR,
      "line-width": [
        "interpolate",
        ["linear"],
        ["zoom"],
        10,
        1,
        14,
        ROUTE_LINE_WIDTH,
        16,
        ROUTE_LINE_WIDTH + 0.5,
      ],
      "line-opacity": 0.95,
    },
  });

  map.addLayer({
    id: POINT_LAYER_ID,
    type: "circle",
    source: SOURCE_ID,
    filter: ["==", ["geometry-type"], "Point"],
    paint: {
      "circle-radius": 7,
      "circle-color": STOP_FILL,
      "circle-stroke-width": 2,
      "circle-stroke-color": STOP_STROKE,
    },
  });

  if (options.fit) {
    const pointCoords: [number, number][] = [];
    for (const feature of geojson.features) {
      if (feature.geometry.type === "Point") {
        pointCoords.push(feature.geometry.coordinates);
      }
    }
    const coords =
      pointCoords.length > 0 ? pointCoords : collectLngLats(geojson);
    if (coords.length === 1) {
      map.jumpTo({ center: coords[0], zoom: 12 });
    } else if (coords.length > 1) {
      const bounds = new LngLatBounds(coords[0], coords[0]);
      for (const c of coords) {
        bounds.extend(c);
      }
      map.fitBounds(bounds, { padding: 48, maxZoom: 14 });
    }
  }

  applySelectionPaint(map, options.placeId, options.highlightedDay);
}

export function TripMap({ geojson, tripId, onCollapse, className }: TripMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const onCollapseRef = useRef(onCollapse);
  onCollapseRef.current = onCollapse;
  const geojsonRef = useRef(geojson);
  geojsonRef.current = geojson;
  const streetStyleRef = useRef<string | null>(null);
  const styleGenRef = useRef(0);
  const [usingDevFallback, setUsingDevFallback] = useState(false);
  const [basemapMode, setBasemapMode] = useState<BasemapMode>("street");
  const [styleSwitching, setStyleSwitching] = useState(false);
  const satelliteStyleUrl = getMapSatelliteStyleUrl();
  const selectedPlaceId = useTripSelection((state) =>
    state.tripId === tripId ? state.placeId : null,
  );
  const highlightedDay = useTripSelection((state) =>
    state.tripId === tripId ? state.highlightedDay : null,
  );
  const selectStop = useTripSelection((state) => state.selectStop);
  const selectStopRef = useRef(selectStop);
  selectStopRef.current = selectStop;
  const tripIdRef = useRef(tripId);
  tripIdRef.current = tripId;
  const selectedPlaceRef = useRef(selectedPlaceId);
  selectedPlaceRef.current = selectedPlaceId;
  const highlightedDayRef = useRef(highlightedDay);
  highlightedDayRef.current = highlightedDay;

  useEffect(() => {
    const resolved = resolveStreetStyleUrl();
    if (!resolved) {
      onCollapseRef.current();
      return;
    }
    if (!containerRef.current) {
      onCollapseRef.current();
      return;
    }

    setUsingDevFallback(resolved.usingDevFallback);
    setBasemapMode("street");
    streetStyleRef.current = resolved.style;

    let collapsed = false;
    const collapse = () => {
      if (collapsed) {
        return;
      }
      collapsed = true;
      onCollapseRef.current();
    };

    ensureMapLibreWorker();

    const map = new MapLibreMap({
      container: containerRef.current,
      style: resolved.style,
      center: [0, 20],
      zoom: 1,
    });
    mapRef.current = map;

    map.resize();
    map.addControl(new NavigationControl({ showCompass: false }), "top-right");

    const resizeMap = () => {
      mapRef.current?.resize();
    };
    const resizeObserver = new ResizeObserver(resizeMap);
    resizeObserver.observe(containerRef.current);

    const onMapError = (e: { error?: { message?: string } }) => {
      // Tile 404s are common; collapsing on every error leaves overlays with no basemap
      // (reads as a solid-color box). Only collapse when the style itself fails to load.
      const message = e?.error?.message ?? "";
      if (/failed to load|style|ajax/i.test(message) && !/tile/i.test(message)) {
        collapse();
      }
    };
    map.on("error", onMapError);

    const onPointClick = (event: MapLayerMouseEvent) => {
      const props = event.features?.[0]?.properties;
      if (!props || typeof props.place_id !== "string" || props.place_id === "") {
        return;
      }
      const dayValue = Number(props.day);
      selectStopRef.current({
        tripId: tripIdRef.current,
        placeId: props.place_id,
        tripPlaceId:
          typeof props.trip_place_id === "string" && props.trip_place_id !== ""
            ? props.trip_place_id
            : props.place_id,
        day: Number.isFinite(dayValue) ? dayValue : 1,
      });
    };

    map.on("load", () => {
      if (collapsed) {
        return;
      }
      try {
        attachTripGeoJson(map, geojsonRef.current, {
          fit: true,
          placeId: selectedPlaceRef.current,
          highlightedDay: highlightedDayRef.current,
        });
        map.on("click", POINT_LAYER_ID, onPointClick);
      } catch {
        collapse();
      }
    });

    return () => {
      styleGenRef.current += 1;
      resizeObserver.disconnect();
      map.off("error", onMapError);
      map.off("click", POINT_LAYER_ID, onPointClick);
      map.remove();
      mapRef.current = null;
    };
    // Mount once; geojson updates flow through geojsonRef + setData below.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional stable map instance
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }
    const source = map.getSource(SOURCE_ID);
    if (source && "setData" in source) {
      (source as { setData: (data: TripGeoJson) => void }).setData(geojson);
    }
    applySelectionPaint(map, selectedPlaceId, highlightedDay);
  }, [selectedPlaceId, highlightedDay, geojson]);

  const switchBasemap = (mode: BasemapMode) => {
    const map = mapRef.current;
    const streetStyle = streetStyleRef.current;
    if (!map || !streetStyle || styleSwitching || mode === basemapMode) {
      return;
    }
    const nextUrl =
      mode === "satellite" ? satelliteStyleUrl : streetStyle;
    if (!nextUrl) {
      return;
    }

    const gen = ++styleGenRef.current;
    setStyleSwitching(true);
    setBasemapMode(mode);

    const finishOk = () => {
      if (gen !== styleGenRef.current) {
        return;
      }
      try {
        attachTripGeoJson(map, geojsonRef.current, {
          fit: false,
          placeId: selectedPlaceRef.current,
          highlightedDay: highlightedDayRef.current,
        });
        setStyleSwitching(false);
      } catch {
        setStyleSwitching(false);
        onCollapseRef.current();
      }
    };

    const onStyleLoad = () => {
      map.off("style.load", onStyleLoad);
      finishOk();
    };
    map.once("style.load", onStyleLoad);

    try {
      map.setStyle(nextUrl);
    } catch {
      map.off("style.load", onStyleLoad);
      setStyleSwitching(false);
      onCollapseRef.current();
    }
  };

  return (
    <div className="flex w-full flex-col gap-2">
      {usingDevFallback ? (
        <p className="text-xs text-zinc-500">
          Using a development basemap. Set{" "}
          <code className="font-mono">NEXT_PUBLIC_MAP_STYLE_URL</code> (e.g.
          MapTiler style JSON) for production.
        </p>
      ) : null}
      <div className="relative w-full">
        {satelliteStyleUrl ? (
          <div
            className="absolute left-3 top-3 z-10 flex overflow-hidden rounded-md border border-zinc-200/80 bg-white/95 text-xs shadow-sm backdrop-blur-sm"
            role="group"
            aria-label="Basemap style"
          >
            <button
              type="button"
              disabled={styleSwitching}
              aria-pressed={basemapMode === "street"}
              className={cn(
                "px-2.5 py-1.5 font-medium transition-colors disabled:opacity-60",
                basemapMode === "street"
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-700 hover:bg-zinc-100",
              )}
              onClick={() => switchBasemap("street")}
            >
              Street
            </button>
            <button
              type="button"
              disabled={styleSwitching}
              aria-pressed={basemapMode === "satellite"}
              className={cn(
                "px-2.5 py-1.5 font-medium transition-colors disabled:opacity-60",
                basemapMode === "satellite"
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-700 hover:bg-zinc-100",
              )}
              onClick={() => switchBasemap("satellite")}
            >
              Satellite
            </button>
          </div>
        ) : null}
        <div
          ref={containerRef}
          className={cn(
            "h-72 w-full overflow-hidden rounded-2xl border bg-muted",
            className,
          )}
          role="img"
          aria-label="Trip map"
        />
      </div>
    </div>
  );
}
