/** Pure trip-map selection helpers. Missing stop_status counts as routed. */

export type StopLike = {
  id: string;
  place_id: string;
  stop_status?: string | null;
};

export type FeatureLike = {
  geometry?: { type?: string | null } | null;
  properties?: {
    place_id?: string | null;
    trip_place_id?: string | null;
    day?: number | null;
    geometry_provenance?: string | null;
  } | null;
};

export type PlaceGroups<T extends StopLike> = {
  routed: T[];
  suggested: T[];
  removed: T[];
};

export type DayHighlight = {
  highlightedDay: number | null;
  fullOpacity: number;
  dimOpacity: number;
};

const ROUTED = new Set(["confirmed", "user_added"]);

export function isRoutedStop(stop: StopLike): boolean {
  const status = stop.stop_status;
  if (status == null || status === "") {
    return true;
  }
  return ROUTED.has(status);
}

export function splitStops<T extends StopLike>(stops: T[]): PlaceGroups<T> {
  const groups: PlaceGroups<T> = { routed: [], suggested: [], removed: [] };
  for (const stop of stops) {
    const status = stop.stop_status;
    if (status == null || status === "") {
      groups.routed.push(stop);
      continue;
    }
    if (status === "suggested") {
      groups.suggested.push(stop);
      continue;
    }
    if (status === "removed") {
      groups.removed.push(stop);
      continue;
    }
    groups.routed.push(stop);
  }
  return groups;
}

export function featureMatchesStop(feature: FeatureLike, stop: StopLike): boolean {
  const props = feature.properties;
  if (!props) {
    return false;
  }
  if (props.place_id && props.place_id === stop.place_id) {
    return true;
  }
  return Boolean(props.trip_place_id && props.trip_place_id === stop.id);
}

export function describeDayHighlight(highlightedDay: number | null): DayHighlight {
  return {
    highlightedDay,
    fullOpacity: 0.95,
    dimOpacity: highlightedDay == null ? 0.95 : 0.28,
  };
}

function isRoadLine(feature: FeatureLike): boolean {
  if (feature.geometry?.type !== "LineString") {
    return false;
  }
  const provenance = feature.properties?.geometry_provenance;
  if (provenance == null || provenance === "") {
    return true;
  }
  return provenance === "osrm";
}

/** True when the map has no road line: missing, haversine_estimate, or none. */
export function roadCaptionNeeded(features: FeatureLike[]): boolean {
  return !features.some(isRoadLine);
}
