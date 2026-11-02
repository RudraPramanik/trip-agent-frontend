"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { PlaceOut } from "@/lib/api/places";
import { eatListState } from "./catalog-pages";
import { usePlaces, type UsePlacesOptions } from "./use-places";
import { categoryArt } from "@/components/category-art";

type PlacesPickerProps = {
  destinationId: string;
  /** When set, rows are choosable (add-stop). Omit for a read-only catalog. */
  onSelect?: (place: PlaceOut) => void;
  disabled?: boolean;
  /** When set, only these `PlaceOut.category` values render. Omit to show every category. */
  categories?: readonly string[];
  /** When set with maxPages, follow existing page/size pagination. Omit for one default page. */
  pageSize?: number;
  maxPages?: number;
};

function visiblePlaces(
  items: PlaceOut[],
  categories: readonly string[] | undefined,
): PlaceOut[] {
  if (!categories) {
    return items;
  }
  const allow = new Set(categories);
  return items.filter((place) => allow.has(place.category));
}

function pagingOptions(
  pageSize: number | undefined,
  maxPages: number | undefined,
): UsePlacesOptions | undefined {
  if (pageSize === undefined || maxPages === undefined) {
    return undefined;
  }
  return { pageSize, maxPages };
}

export function PlacesPicker({
  destinationId,
  onSelect,
  disabled = false,
  categories,
  pageSize,
  maxPages,
}: PlacesPickerProps) {
  const places = usePlaces(destinationId, pagingOptions(pageSize, maxPages));
  const visible = visiblePlaces(places.items, categories);
  const filtering = categories !== undefined;

  if (!places.enabled) {
    return (
      <p className="text-sm text-muted-foreground">
        No destination on this trip, so the place catalog can’t load.
      </p>
    );
  }

  if (places.isNotFound) {
    return (
      <p className="text-sm text-muted-foreground">
        No place catalog for this destination.
      </p>
    );
  }

  if (places.isError) {
    return (
      <div className="flex flex-col gap-2 text-sm">
        <p className="text-muted-foreground">Couldn’t load places. Try again.</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            void places.refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (places.isPending && places.data === undefined) {
    return <p className="text-sm text-muted-foreground">Loading places…</p>;
  }

  const listState = eatListState({
    filtering,
    loadedCount: places.items.length,
    visibleCount: visible.length,
    incomplete: places.catalogIncomplete,
  });

  if (listState === "empty-catalog") {
    return (
      <p className="text-sm text-muted-foreground">
        No places in the catalog for this destination.
      </p>
    );
  }

  if (listState === "empty-food") {
    return (
      <p className="text-sm text-muted-foreground">
        No restaurants or cafes in this catalog.
      </p>
    );
  }

  const incompleteNote = places.catalogIncomplete ? (
    <p className="text-sm text-muted-foreground">
      More of this catalog was not loaded, so this is not every restaurant or
      cafe.
    </p>
  ) : null;

  if (listState === "incomplete" && visible.length === 0) {
    return incompleteNote;
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="grid gap-2 sm:grid-cols-2">
      {visible.map((place) => {
        const art = categoryArt(place.category);
        const Icon = art.icon;
        const body = (
          <>
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${art.from} ${art.to} text-white`}
              aria-hidden
            >
              <Icon className="size-4" />
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="font-medium">{place.name}</span>
              {place.category ? (
                <Badge variant="outline" className="w-fit">
                  {place.category}
                </Badge>
              ) : null}
            </span>
          </>
        );

        if (onSelect) {
          return (
            <li key={place.id}>
              <button
                type="button"
                disabled={disabled}
                className="flex w-full items-start gap-3 rounded-xl border bg-card p-3 text-left text-sm shadow-sm hover:bg-muted/60 disabled:opacity-50"
                onClick={() => {
                  onSelect(place);
                }}
              >
                {body}
              </button>
            </li>
          );
        }

        return (
          <li
            key={place.id}
            className="flex items-start gap-3 rounded-xl border bg-card p-3 text-sm shadow-sm"
          >
            {body}
          </li>
        );
      })}
      </ul>
      {incompleteNote}
    </div>
  );
}
