import { sendJson } from "@/lib/api/client";
import type { components, paths } from "@/types/generated/api";

const SEARCH_PATH = "/api/v1/locations/search" satisfies keyof paths;
const RESOLVE_PATH = "/api/v1/locations/resolve" satisfies keyof paths;
const SEARCH_AREA_PATH =
  "/api/v1/locations/search-area" satisfies keyof paths;

export type LocationResolution = components["schemas"]["LocationResolution"];
export type LocationResolveIn = components["schemas"]["LocationResolveIn"];
export type LocationSearchAreaIn =
  components["schemas"]["LocationSearchAreaIn"];
export type ResolvedLocation = components["schemas"]["ResolvedLocation"];
export type SearchArea = components["schemas"]["SearchArea"];

export function searchLocations(
  query: string,
  signal?: AbortSignal,
): Promise<LocationResolution> {
  return sendJson<LocationResolution>(SEARCH_PATH, {
    method: "POST",
    body: { query },
    signal,
    parse: "api",
  });
}

export function resolveLocation(
  body: LocationResolveIn,
  signal?: AbortSignal,
): Promise<LocationResolution> {
  return sendJson<LocationResolution>(RESOLVE_PATH, {
    method: "POST",
    body,
    signal,
    parse: "api",
  });
}

export function searchLocationArea(
  body: LocationSearchAreaIn,
  signal?: AbortSignal,
): Promise<SearchArea> {
  return sendJson<SearchArea>(SEARCH_AREA_PATH, {
    method: "POST",
    body,
    signal,
    parse: "api",
  });
}
