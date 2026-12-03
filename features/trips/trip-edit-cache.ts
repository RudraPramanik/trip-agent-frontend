"use client";

import type { QueryClient } from "@tanstack/react-query";
import type { TripOut } from "@/lib/api/trips";
import { ApiError } from "@/lib/api/errors";

export function loadedTripVersion(
  queryClient: QueryClient,
  tripId: string,
): number | undefined {
  const cached = queryClient.getQueryData<TripOut>(["trips", tripId]);
  if (!cached || typeof cached !== "object") {
    return undefined;
  }
  const version = (cached as { version?: unknown }).version;
  if (typeof version !== "number" || !Number.isFinite(version)) {
    return undefined;
  }
  return version;
}

export function applyTripEditSuccess(
  queryClient: QueryClient,
  tripId: string,
  trip: TripOut,
) {
  queryClient.setQueryData(["trips", tripId], trip);
  void queryClient.invalidateQueries({ queryKey: ["trips", tripId] });
  void queryClient.invalidateQueries({ queryKey: ["trips", tripId, "geojson"] });
  void queryClient.invalidateQueries({ queryKey: ["trips", "list"] });
}

export function noteTripVersionConflict(
  queryClient: QueryClient,
  tripId: string,
  error: unknown,
) {
  if (!(error instanceof ApiError) || error.code !== "trip_version_conflict") {
    return;
  }
  void queryClient.invalidateQueries({ queryKey: ["trips", tripId] });
  void queryClient.invalidateQueries({ queryKey: ["trips", tripId, "geojson"] });
}
