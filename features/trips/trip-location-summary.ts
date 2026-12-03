import type { TripOut } from "@/lib/api/trips";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function tripHasLocatedKeys(trip: TripOut): boolean {
  return (
    "discovery_anchor" in trip &&
    trip.discovery_anchor != null &&
    "search_area" in trip &&
    trip.search_area != null
  );
}

export function tripDiscoveryAnchorName(trip: TripOut): string | null {
  if (!tripHasLocatedKeys(trip) || !isRecord(trip.discovery_anchor)) {
    return null;
  }
  const name = trip.discovery_anchor.canonical_name;
  return typeof name === "string" && name.trim() ? name.trim() : null;
}

export function tripRouteStartLabel(trip: TripOut): string | null {
  if (!tripHasLocatedKeys(trip)) {
    return null;
  }
  const prefs = trip.preferences;
  if (isRecord(prefs)) {
    const lat = asNumber(prefs.base_lat);
    const lng = asNumber(prefs.base_lng);
    if (lat !== null && lng !== null) {
      return `Route start: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }
  }
  return "Route start: destination center";
}
