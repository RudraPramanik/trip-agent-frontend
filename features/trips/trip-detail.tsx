"use client";

import { useEffect, useMemo } from "react";
import { preconnect } from "react-dom";
import type {
  PlaceMediaOut,
  StayStretchOut,
  TripOut,
  TripPlaceOut,
} from "@/lib/api/trips";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useNarrativeStore } from "@/store/narrative";
import { AddStopControl } from "./add-stop-control";
import { ClaimTripButton } from "./claim-trip-button";
import { DayEditControls } from "./day-edit-controls";
import { DayNarrative } from "./day-narrative";
import { DeleteTripControl } from "./delete-trip-control";
import { FlightBlock } from "./flight-block";
import { StayStretchBlock } from "./stay-stretch-block";
import { StopMedia } from "./stop-media";
import type { TripFlightPlanOut } from "@/lib/api/trips";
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
  flightPlan?: TripFlightPlanOut;
  flightPlanLoading?: boolean;
  flightPlanError?: boolean;
  onRetryFlightPlan?: () => void;
  stayStretches?: StayStretchOut[];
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

function chapterTitle(
  narrativeDays: { day: number; title?: string | null }[] | undefined,
  dayNumber: number,
): string | null {
  const title = narrativeDays
    ?.find((day) => day.day === dayNumber)
    ?.title?.trim();
  return title || null;
}

export function TripDetail({
  trip,
  flightPlan,
  flightPlanLoading = false,
  flightPlanError = false,
  onRetryFlightPlan,
  stayStretches = [],
}: TripDetailProps) {
  const places = trip.places ?? [];
  const byDay = groupPlacesByDay(places);
  const mediaQuery = useTripMedia(trip.id);
  const areaQuery = useDestinationMedia(trip.destination_id);
  const narrativeDays = useNarrativeStore(
    (state) => state.byTripId[trip.id]?.days,
  );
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
    <section className="flex w-full flex-col gap-8">
      <TripHero
        choice={heroChoice}
        artHint={routedInOrder[0]?.name ?? null}
      />
      <header className="space-y-3 border-b border-border/50 pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Trip
            </p>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Itinerary
            </h1>
          </div>
          <Badge variant="secondary" className="font-normal">
            {trip.status}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          <span>
            {trip.days} day{trip.days === 1 ? "" : "s"}
          </span>
          {anchorName ? <span>Search focus: {anchorName}</span> : null}
          {routeStart ? <span>{routeStart}</span> : null}
        </div>
        {prefs.length > 0 ? (
          <ul className="flex flex-wrap gap-1.5">
            {prefs.map(({ key, value }) => (
              <li key={key}>
                <Badge variant="outline" className="font-normal">
                  <span className="text-muted-foreground">{key}</span>
                  {value ? `: ${value}` : null}
                </Badge>
              </li>
            ))}
          </ul>
        ) : null}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <ClaimTripButton trip={trip} />
          <DeleteTripControl tripId={trip.id} navigateAway />
        </div>
      </header>

      <FlightBlock
        tripId={trip.id}
        startDate={trip.start_date}
        plan={flightPlan}
        leg="outbound"
        loading={flightPlanLoading}
        error={flightPlanError}
        canSetOrigin
        onRetry={onRetryFlightPlan}
      />

      {stayStretches.length > 0 ? (
        <div className="flex flex-col gap-4">
          {stayStretches.map((stretch) => (
            <StayStretchBlock
              key={`${stretch.start_day}-${stretch.end_day}`}
              tripId={trip.id}
              stretch={stretch}
            />
          ))}
        </div>
      ) : null}

      {dayNumbers.length === 0 ? (
        <div className="space-y-3">
          <DayNarrative tripId={trip.id} />
          <p className="text-sm text-muted-foreground">
            No stops on this trip yet.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          {dayNumbers.map((dayNumber) => {
            const dayPlaces = byDay.get(dayNumber) ?? [];
            const groups = splitStops(dayPlaces);
            const dayActive = highlightedDay === dayNumber;
            const dayTitle = chapterTitle(narrativeDays, dayNumber);
            return (
              <div key={dayNumber} className="flex flex-col gap-6">
              <section
                className="relative space-y-4 border-l-2 border-primary/20 pl-5 sm:pl-6"
              >
                <span
                  className={cn(
                    "absolute top-2 -left-[7px] size-3 rounded-full bg-primary ring-4 ring-background",
                    dayActive && "ring-primary/20",
                  )}
                />
                <header className="space-y-1">
                  <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                    Chapter
                  </p>
                  <h2 className="font-heading text-2xl font-semibold tracking-tight">
                    <button
                      type="button"
                      className={cn(
                        "rounded-md text-left transition-colors duration-200",
                        dayActive && "text-primary",
                      )}
                      onClick={() => {
                        highlightDay(trip.id, dayNumber);
                      }}
                    >
                      Day {dayNumber}
                      {dayTitle ? (
                        <span className="mt-1 block font-heading text-base font-medium text-foreground/80">
                          {dayTitle}
                        </span>
                      ) : null}
                    </button>
                  </h2>
                </header>
                <DayNarrative
                  tripId={trip.id}
                  dayNumber={dayNumber}
                  proseOnly
                />
                {groups.routed.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No stops on this day yet.
                  </p>
                ) : (
                  <ol className="space-y-4">
                    {groups.routed.map((place, index) => {
                      const selected = selectedPlaceId === place.place_id;
                      return (
                        <li key={place.id}>
                          <button
                            id={`stop-${place.id}`}
                            type="button"
                            data-selected={selected ? "true" : "false"}
                            className={cn(
                              "stop-select-motion flex w-full items-start gap-3 rounded-2xl border border-border/70 bg-card p-3 text-left text-sm shadow-sm sm:gap-4 sm:p-4",
                              selected &&
                                "border-primary bg-primary/[0.03] ring-2 ring-primary/35",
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
                            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                              <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                Stop {index + 1}
                              </span>
                              <p className="font-heading text-base font-semibold tracking-tight">
                                {place.name?.trim() || "Stop"}
                              </p>
                              {place.suggested_start_time ? (
                                <p className="text-sm text-muted-foreground">
                                  {place.suggested_start_time}
                                </p>
                              ) : null}
                              {place.arrival_note ? (
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                  {place.arrival_note}
                                </p>
                              ) : null}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                )}
                <div className="space-y-2 border-t border-border/40 pt-3">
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
                </div>
              </section>
              </div>
            );
          })}
        </div>
      )}
      <FlightBlock
        tripId={trip.id}
        startDate={trip.start_date}
        plan={flightPlan}
        leg="inbound"
      />
    </section>
  );
}
