import type { components } from "@/types/generated/api";

type LocationType = components["schemas"]["LocationType"];

const TYPE_LABELS: Record<LocationType, string> = {
  country: "Country",
  region: "Region",
  city: "City",
  neighborhood: "Neighborhood",
  landmark: "Landmark",
  poi: "Point of interest",
  address: "Address",
  map_pin: "Map pin",
};

export function locationTypeLabel(type: string): string {
  if (type in TYPE_LABELS) {
    return TYPE_LABELS[type as LocationType];
  }
  return type;
}

export function isRadiusEditableStrategy(
  strategy: string | null | undefined,
  locationType: string | null | undefined,
): boolean {
  if (locationType === "map_pin") {
    return true;
  }
  return strategy === "radius";
}
