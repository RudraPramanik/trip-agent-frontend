import { listPlaces, type PlaceOut } from "@/lib/api/places";

export const FOOD_CATEGORIES = ["restaurant", "cafe"] as const;
export const EAT_PAGE_SIZE = 100;
export const EAT_MAX_PAGES = 5;

export type PagedPlaceCatalog = {
  items: PlaceOut[];
  incomplete: boolean;
};

export type EatListState = "rows" | "empty-food" | "incomplete" | "empty-catalog";

/** Which Eat message to show after a catalog load. Incomplete wins over the empty-food line. */
export function eatListState(input: {
  filtering: boolean;
  loadedCount: number;
  visibleCount: number;
  incomplete: boolean;
}): EatListState {
  if (!input.filtering && input.loadedCount === 0) {
    return "empty-catalog";
  }
  if (input.filtering && input.visibleCount === 0 && !input.incomplete) {
    return "empty-food";
  }
  if (input.visibleCount === 0) {
    return "incomplete";
  }
  return "rows";
}

/** True when this page is the last one we will request and the API still has another. */
export function catalogStoppedEarly(
  hasNext: boolean,
  page: number,
  maxPages: number,
): boolean {
  return hasNext && page >= maxPages;
}

export async function loadPagedPlaces(
  destinationId: string,
  pageSize: number,
  maxPages: number,
  signal?: AbortSignal,
): Promise<PagedPlaceCatalog> {
  const items: PlaceOut[] = [];
  const pages = Math.max(1, maxPages);
  for (let page = 1; page <= pages; page += 1) {
    const result = await listPlaces(
      { destination_id: destinationId, page, size: pageSize },
      signal,
    );
    items.push(...result.items);
    const hasNext = result.has_next === true;
    if (!hasNext || catalogStoppedEarly(hasNext, page, pages)) {
      return {
        items,
        incomplete: catalogStoppedEarly(hasNext, page, pages),
      };
    }
  }
  return { items, incomplete: false };
}
