import { getJson, sendJson, type PaginatedEnvelope } from "@/lib/api/client";
import type { components, paths } from "@/types/generated/api";
import { asTripGeoJson, type TripGeoJson } from "@/types/trip-geojson";

const TRIPS_LIST_PATH = "/api/v1/trips" satisfies keyof paths;
const TRIP_PATH = "/api/v1/trips/{trip_id}" satisfies keyof paths;
const GEOJSON_PATH = "/api/v1/trips/{trip_id}/geojson" satisfies keyof paths;
const CLAIM_PATH = "/api/v1/trips/{trip_id}/claim" satisfies keyof paths;
const REORDER_PATH =
  "/api/v1/trips/{trip_id}/days/{day}/stops/reorder" satisfies keyof paths;
const DAY_STOPS_PATH =
  "/api/v1/trips/{trip_id}/days/{day}/stops" satisfies keyof paths;
const DAY_STOP_PATH =
  "/api/v1/trips/{trip_id}/days/{day}/stops/{place_id}" satisfies keyof paths;
const REOPTIMIZE_PATH =
  "/api/v1/trips/{trip_id}/days/{day}/reoptimize" satisfies keyof paths;
const STAYS_PATH = "/api/v1/trips/{trip_id}/stays" satisfies keyof paths;
const FLIGHT_PLAN_PATH =
  "/api/v1/trips/{trip_id}/flight-plan" satisfies keyof paths;
const FLIGHT_ORIGIN_PATH =
  "/api/v1/trips/{trip_id}/flight-origin" satisfies keyof paths;
const STAY_STRETCHES_PATH =
  "/api/v1/trips/{trip_id}/stay-stretches" satisfies keyof paths;
const STAY_BASE_PATH =
  "/api/v1/trips/{trip_id}/stays/{place_id}/base" satisfies keyof paths;
const TRIP_MEDIA_PATH = "/api/v1/trips/{trip_id}/media" satisfies keyof paths;

export type TripOut = components["schemas"]["TripOut"];
export type TripPlaceOut = components["schemas"]["TripPlaceOut"];
export type ReorderStopsIn = components["schemas"]["ReorderStopsIn"];
export type AddStopIn = components["schemas"]["AddStopIn"];
export type TripStaysOut = components["schemas"]["TripStaysOut"];
export type TripFlightPlanOut = components["schemas"]["TripFlightPlanOut"];
export type FlightOriginIn = components["schemas"]["FlightOriginIn"];
export type TripStayStretchesOut = components["schemas"]["TripStayStretchesOut"];
export type StayStretchOut = components["schemas"]["StayStretchOut"];
export type LodgingSuggestionOut = components["schemas"]["LodgingSuggestionOut"];
export type ConfirmStayBaseIn = components["schemas"]["ConfirmStayBaseIn"];
export type PlaceMediaOut = components["schemas"]["PlaceMediaOut"];
export type TripPlaceMediaOut = components["schemas"]["TripPlaceMediaOut"];
export type TripsListPage = PaginatedEnvelope<TripOut>;
export type { TripGeoJson };

function tripDayPath(
  template: string,
  tripId: string,
  day: number,
  placeId?: string,
): string {
  let path = template
    .replace("{trip_id}", encodeURIComponent(tripId))
    .replace("{day}", encodeURIComponent(String(day)));
  if (placeId !== undefined) {
    path = path.replace("{place_id}", encodeURIComponent(placeId));
  }
  return path;
}

export type ListTripsParams = {
  page?: number;
  size?: number;
};

export function listTrips(
  params?: ListTripsParams,
  signal?: AbortSignal,
): Promise<TripsListPage> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) {
    search.set("page", String(params.page));
  }
  if (params?.size !== undefined) {
    search.set("size", String(params.size));
  }
  const query = search.toString();
  const path = query ? `${TRIPS_LIST_PATH}?${query}` : TRIPS_LIST_PATH;
  return getJson<TripsListPage>(path, { signal, parse: "paginated" });
}

export function getTrip(
  tripId: string,
  signal?: AbortSignal,
): Promise<TripOut> {
  const path = TRIP_PATH.replace("{trip_id}", encodeURIComponent(tripId));
  return getJson<TripOut>(path, { signal, parse: "api" });
}

export function claimTrip(
  tripId: string,
  signal?: AbortSignal,
): Promise<TripOut> {
  const path = CLAIM_PATH.replace("{trip_id}", encodeURIComponent(tripId));
  return sendJson<TripOut>(path, { method: "POST", signal, parse: "api" });
}

export function deleteTrip(
  tripId: string,
  signal?: AbortSignal,
): Promise<void> {
  const path = TRIP_PATH.replace("{trip_id}", encodeURIComponent(tripId));
  return sendJson<void>(path, { method: "DELETE", signal, parse: "empty" });
}

export function ifMatchHeader(
  version: number | null | undefined,
): Record<string, string> | undefined {
  if (typeof version !== "number" || !Number.isFinite(version)) {
    return undefined;
  }
  return { "If-Match": `"${Math.trunc(version)}"` };
}

function withoutExpectedVersion<T extends object>(body: T): T {
  const next = { ...body } as T & { expected_version?: unknown };
  delete next.expected_version;
  return next;
}

export function reorderDayStops(
  tripId: string,
  day: number,
  body: ReorderStopsIn,
  signal?: AbortSignal,
  version?: number | null,
): Promise<TripOut> {
  return sendJson<TripOut>(tripDayPath(REORDER_PATH, tripId, day), {
    method: "PATCH",
    body: withoutExpectedVersion(body),
    headers: ifMatchHeader(version),
    signal,
    parse: "api",
  });
}

export function addDayStop(
  tripId: string,
  day: number,
  body: AddStopIn,
  signal?: AbortSignal,
  version?: number | null,
): Promise<TripOut> {
  return sendJson<TripOut>(tripDayPath(DAY_STOPS_PATH, tripId, day), {
    method: "POST",
    body: withoutExpectedVersion(body),
    headers: ifMatchHeader(version),
    signal,
    parse: "api",
  });
}

export function removeDayStop(
  tripId: string,
  day: number,
  placeId: string,
  signal?: AbortSignal,
  version?: number | null,
): Promise<TripOut> {
  return sendJson<TripOut>(tripDayPath(DAY_STOP_PATH, tripId, day, placeId), {
    method: "DELETE",
    headers: ifMatchHeader(version),
    signal,
    parse: "api",
  });
}

export function reoptimizeDay(
  tripId: string,
  day: number,
  signal?: AbortSignal,
  version?: number | null,
): Promise<TripOut> {
  return sendJson<TripOut>(tripDayPath(REOPTIMIZE_PATH, tripId, day), {
    method: "POST",
    headers: ifMatchHeader(version),
    signal,
    parse: "api",
  });
}

export async function getTripGeojson(
  tripId: string,
  signal?: AbortSignal,
): Promise<TripGeoJson> {
  const path = GEOJSON_PATH.replace("{trip_id}", encodeURIComponent(tripId));
  const body = await getJson<unknown>(path, { signal, parse: "raw" });
  const geojson = asTripGeoJson(body);
  if (!geojson) {
    return { type: "FeatureCollection", features: [] };
  }
  return geojson;
}

export function getTripFlightPlan(
  tripId: string,
  signal?: AbortSignal,
): Promise<TripFlightPlanOut> {
  const path = FLIGHT_PLAN_PATH.replace(
    "{trip_id}",
    encodeURIComponent(tripId),
  );
  // Live flight search can outlast the default 20s GET budget.
  return getJson<TripFlightPlanOut>(path, {
    signal,
    parse: "api",
    timeoutMs: 60_000,
  });
}

export function setTripFlightOrigin(
  tripId: string,
  body: FlightOriginIn,
  signal?: AbortSignal,
): Promise<TripFlightPlanOut> {
  const path = FLIGHT_ORIGIN_PATH.replace(
    "{trip_id}",
    encodeURIComponent(tripId),
  );
  return sendJson<TripFlightPlanOut>(path, {
    method: "POST",
    body,
    signal,
    parse: "api",
  });
}

export function getTripStayStretches(
  tripId: string,
  signal?: AbortSignal,
): Promise<TripStayStretchesOut> {
  const path = STAY_STRETCHES_PATH.replace(
    "{trip_id}",
    encodeURIComponent(tripId),
  );
  // Lodging lookup can outlast the default 20s GET budget on a cold Overpass read.
  return getJson<TripStayStretchesOut>(path, {
    signal,
    parse: "api",
    timeoutMs: 60_000,
  });
}

export function getTripStays(
  tripId: string,
  signal?: AbortSignal,
): Promise<TripStaysOut> {
  const path = STAYS_PATH.replace("{trip_id}", encodeURIComponent(tripId));
  // Live hotel rates can outlast the default 20s GET budget.
  return getJson<TripStaysOut>(path, {
    signal,
    parse: "api",
    timeoutMs: 60_000,
  });
}

export function confirmStayAsBase(
  tripId: string,
  placeId: string,
  body: ConfirmStayBaseIn = {},
  signal?: AbortSignal,
  version?: number | null,
): Promise<TripOut> {
  const path = STAY_BASE_PATH.replace(
    "{trip_id}",
    encodeURIComponent(tripId),
  ).replace("{place_id}", encodeURIComponent(placeId));
  return sendJson<TripOut>(path, {
    method: "POST",
    body: withoutExpectedVersion(body),
    headers: ifMatchHeader(version),
    signal,
    parse: "api",
  });
}

export function getTripMedia(
  tripId: string,
  signal?: AbortSignal,
): Promise<TripPlaceMediaOut[]> {
  const path = TRIP_MEDIA_PATH.replace(
    "{trip_id}",
    encodeURIComponent(tripId),
  );
  return getJson<TripPlaceMediaOut[]>(path, { signal, parse: "api" });
}
