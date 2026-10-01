import type { LucideIcon } from "lucide-react";
import { Coffee, Landmark, MapPin, Mountain, Trees, Utensils } from "lucide-react";

export type CategoryArt = {
  from: string;
  to: string;
  icon: LucideIcon;
  label: string;
  /** Tailwind classes for tile media box (aspect / min-height). */
  tileClass: string;
};

function includesAny(value: string, needles: string[]): boolean {
  return needles.some((needle) => value.includes(needle));
}

export function categoryArt(category: string | null | undefined): CategoryArt {
  const value = (category ?? "").toLowerCase();
  if (includesAny(value, ["cafe", "coffee", "tea"])) {
    return {
      from: "from-amber-500",
      to: "to-orange-700",
      icon: Coffee,
      label: "Cafe",
      tileClass: "aspect-[4/5] min-h-44",
    };
  }
  if (includesAny(value, ["park", "garden", "forest"])) {
    return {
      from: "from-emerald-500",
      to: "to-teal-800",
      icon: Trees,
      label: "Park",
      tileClass: "aspect-[3/4] min-h-48",
    };
  }
  if (includesAny(value, ["view", "viewpoint", "lookout", "peak", "hill"])) {
    return {
      from: "from-sky-500",
      to: "to-indigo-700",
      icon: Mountain,
      label: "Viewpoint",
      tileClass: "aspect-[5/6] min-h-52",
    };
  }
  if (includesAny(value, ["restaurant", "food", "eatery"])) {
    return {
      from: "from-rose-500",
      to: "to-orange-700",
      icon: Utensils,
      label: "Food",
      tileClass: "aspect-square min-h-40",
    };
  }
  if (includesAny(value, ["museum", "temple", "church", "heritage", "monument"])) {
    return {
      from: "from-stone-500",
      to: "to-neutral-800",
      icon: Landmark,
      label: "Place",
      tileClass: "aspect-[4/5] min-h-44",
    };
  }
  return {
    from: "from-teal-500",
    to: "to-emerald-900",
    icon: MapPin,
    label: "Place",
    tileClass: "aspect-[3/4] min-h-44",
  };
}

export function categoryHonestyLabel(category: string | null | undefined): string {
  const art = categoryArt(category);
  return `${art.label} category illustration, not a photograph of this venue`;
}

export function matchesCategoryChip(category: string, chip: string): boolean {
  if (chip === "all") {
    return true;
  }
  const value = category.toLowerCase();
  if (chip === "cafe") {
    return includesAny(value, ["cafe", "coffee", "tea"]);
  }
  if (chip === "park") {
    return includesAny(value, ["park", "garden", "forest"]);
  }
  if (chip === "viewpoint") {
    return includesAny(value, ["view", "viewpoint", "lookout", "peak", "hill"]);
  }
  if (chip === "more") {
    return (
      !matchesCategoryChip(category, "cafe") &&
      !matchesCategoryChip(category, "park") &&
      !matchesCategoryChip(category, "viewpoint")
    );
  }
  return true;
}
