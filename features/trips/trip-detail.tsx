"use client";

import { useEffect, useMemo } from "react";
import { preconnect } from "react-dom";
import type { PlaceMediaOut, TripOut, TripPlaceOut } from "@/lib/api/trips";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AddStopControl } from "./add-stop-control";
import { ClaimTripButton } from "./claim-trip-button";
import { DayEditControls } from "./day-edit-controls";
import { DayNarrative } from "./day-narrative";
import { DeleteTripControl } from "./delete-trip-control";
import { StopMedia } from "./stop-media";
import { chooseHero, type HeroStop } from "./trip-guidebook";
import { TripHero } from "./trip-hero";
import {
  tripDiscoveryAnchorName,
  tripRouteStartLabel,
} from "./trip-location-summary";
import { splitStops } from "./trip-selection";
import { useTripSelection } from "./trip-selection-store";
import { useDestinationMedia } from "./use-destination-media";
import { useTripMedia } from "./use-trip-media";

const WIKIMEDIA_ORIGIN = "https://upload.wikimedia.org";

type TripDetailProps = {
  trip: TripOut;
};

function preferenceEntries(
  preferences: TripOut["preferences"],
): { key: string; value: string }[] {
  if (!preferences) {
    return [];
  }
  return Object.entries(preferences).flatMap(([key, value]) => {
    if (value === undefined || value === null) {
      return [];
    }
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
      return [{ key, value: String(value) }];
    }
    if (Array.isArray(value)) {
      return [{ key, value: value.map(String).join(", ") }];
    }
    return [{ key, value: JSON.stringify(value) }];
  });
}

function groupPlacesByDay(places: TripPlaceOut[]): Map<number, TripPlaceOut[]> {
  const byDay = new Map<number, TripPlaceOut[]>();
  for (const place of places) {
    const list = byDay.get(place.day_number) ?? [];
    list.push(place);
    byDay.set(place.day_number, list);
  }
  for (const list of byDay.values()) {
    list.sort((a, b) => a.order_in_day - b.order_in_day);
  }
  return byDay;
}

export function TripDetail({ trip }: TripDetailProps) {
  const places = trip.places ?? [];
  const byDay = groupPlacesByDay(places);
  const mediaQuery = useTripMedia(trip.id);
  const areaQuery = useDestinationMedia(trip.destination_id);
  const mediaByPlace = useMemo(() => {
    const map = new Map<string, PlaceMediaOut[]>();
    for (const row of mediaQuery.data ?? []) {
      map.set(row.place_id, row.items ?? []);
    }
    return map;
  }, [mediaQuery.data]);
  const selectedPlaceId = useTripSelection((state) =>
    state.tripId === trip.id ? state.placeId : null,
  );
  const selectedRowId = useTripSelection((state) =>
    state.tripId === trip.id ? state.tripPlaceId : null,
  );
  const highlightedDay = useTripSelection((state) =>
    state.tripId === trip.id ? state.highlightedDay : null,
  );
  const bindTrip = useTripSelection((state) => state.bindTrip);
  const selectStop = useTripSelection((state) => state.selectStop);
  const highlightDay = useTripSelection((state) => state.highlightDay);

  useEffect(() => {
    bindTrip(trip.id);
  }, [bindTrip, trip.id]);

  useEffect(() => {
    if (!selectedRowId) {
      return;
    }
    document.getElementById(`stop-${selectedRowId}`)?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [selectedRowId]);
  const dayCount = Math.max(trip.days, 0);
  const dayNumbers =
    dayCount > 0
      ? Array.from({ length: dayCount }, (_, i) => i + 1)
      : [...byDay.keys()].sort((a, b) => a - b);
  const prefs = preferenceEntries(trip.preferences);
  const anchorName = tripDiscoveryAnchorName(trip);
  const routeStart = tripRouteStartLabel(trip);
  // Routed stops in day then stop order: the hero takes the first one with a usable photo.
  const routedInOrder = dayNumbers.flatMap(
    (day) => splitStops(byDay.get(day) ?? []).routed,
  );
  const mediaPending = mediaQuery.isPending;
  // A failed read is settled too: it then falls through to the next hero choice.
  const heroStops: HeroStop[] = routedInOrder.map((stop) => ({
    place_id: stop.place_id,
    name: stop.name,
    items: mediaByPlace.get(stop.place_id),
  }));
  const heroChoice = chooseHero({
    area: areaQuery.data ?? null,
    stops: heroStops,
    areaSettled: !areaQuery.isPending,
    stopsSettled: !mediaPending,
  });

  useEffect(() => {
    // Open the connection to the photo host early; the media read is already in flight.
    preconnect(WIKIMEDIA_ORIGIN);
  }, []);

  return (
    <section className="flex w-full flex-col gap-6">
      <TripHero
        choice={heroChoice}
        artHint={routedInOrder[0]?.name ?? null}
      />
      <header className="space-y-3 border-b border-border/60 pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Trip
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              Itinerary
            </h1>
          </div>
          <Badge variant="secondary">{trip.status}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          {trip.days} day{trip.days === 1 ? "" : "s"}
        </p>
        {anchorName || routeStart ? (
          <div className="space-y-1 text-sm text-muted-foreground">
            {anchorName ? <p>Search focus: {anchorName}</p> : null}
            {routeStart ? <p>{routeStart}</p> : null}
          </div>
        ) : null}
        {prefs.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {prefs.map(({ key, value }) => (
              <li key={key}>
                <Badge variant="outline">
                  <span className="font-medium">{key}</span>
                  {value ? `: ${value}` : null}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <ClaimTripButton trip={trip} />
          <DeleteTripControl tripId={trip.id} navigateAway />
        </div>
      </header>

      {dayNumbers.length === 0 ? (
        <div className="space-y-3">
          <DayNarrative tripId={trip.id} />
          <p className="text-sm text-muted-foreground">
            No stops on this trip yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {dayNumbers.map((dayNumber) => {
            const dayPlaces = byDay.get(dayNumber) ?? [];
            const groups = splitStops(dayPlaces);
            const dayActive = highlightedDay === dayNumber;
            return (
              <section
                key={dayNumber}
                className="relative space-y-3 border-l-2 border-primary/25 pl-5"
              >
                <span className="absolute top-1.5 -left-[7px] size-3 rounded-full bg-primary ring-4 ring-background" />
                <h2 className="font-heading text-lg font-semibold tracking-tight">
                  <button
                    type="button"
                    className={cn(
                      "rounded-md px-1 text-left",
                      dayActive && "bg-primary/10",
                    )}
                    onClick={() => {
                      highlightDay(trip.id, dayNumber);
                    }}
                  >
                    Day {dayNumber}
                  </button>
                </h2>
                <DayNarrative tripId={trip.id} dayNumber={dayNumber} />
                {groups.routed.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No stops on this day yet.
                  </p>
                ) : (
                  <ol className="space-y-3">
                    {groups.routed.map((place, index) => (
                      <li key={place.id}>
                        <button
                          id={`stop-${place.id}`}
                          type="button"
                          className={cn(
                            "flex w-full items-start gap-3 rounded-xl border border-border/80 bg-card p-3 text-left text-sm shadow-sm",
                            selectedPlaceId === place.place_id &&
                              "border-primary ring-2 ring-primary/40",
                          )}
                          onClick={() => {
                            selectStop({
                              tripId: trip.id,
                              placeId: place.place_id,
                              tripPlaceId: place.id,
                              day: dayNumber,
                            });
                          }}
                        >
                          <StopMedia
                            items={mediaByPlace.get(place.place_id)}
                            label={place.name?.trim() || "Stop"}
                            pending={mediaPending}
                          />
                          <span className="block min-w-0 flex-1">
                            <p className="font-medium">
                              {index + 1}. {place.name?.trim() || "Stop"}
                            </p>
                            {place.suggested_start_time ? (
                              <p className="mt-0.5 text-muted-foreground">
                                {place.suggested_start_time}
                              </p>
                            ) : null}
                            {place.arrival_note ? (
                              <p className="mt-1 text-muted-foreground">
                                {place.arrival_note}
                              </p>
                            ) : null}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
                <DayEditControls
                  trip={trip}
                  dayNumber={dayNumber}
                  places={groups.routed}
                />
                <AddStopControl
                  trip={trip}
                  dayNumber={dayNumber}
                  suggestions={groups.suggested}
                />
              </section>
            );
          })}
        </div>
      )}
    </section>
  );
}
