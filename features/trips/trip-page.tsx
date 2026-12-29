"use client";

import { useState, useSyncExternalStore } from "react";
import { Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  EAT_MAX_PAGES,
  EAT_PAGE_SIZE,
  FOOD_CATEGORIES,
  PlacesPicker,
} from "@/features/places";
import { getMapStyleUrl } from "@/lib/config";
import { StayBlock } from "./stay-block";
import { useTrip } from "./use-trip";
import { useTripFlightPlan } from "./use-trip-flight-plan";
import { useTripStayStretches } from "./use-trip-stay-stretches";
import { useTripGeojson } from "./use-trip-geojson";
import { TripDetail } from "./trip-detail";
import { TripForbidden } from "./trip-forbidden";
import { roadCaptionNeeded } from "./trip-selection";
import { TripMap } from "./trip-map";
import { TripNotFound } from "./trip-not-found";
import type { TripGeoJson } from "@/types/trip-geojson";

type TripPageProps = {
  tripId: string;
};

const WIDE_MAP_QUERY = "(min-width: 1024px)";

function subscribeWideMap(onStoreChange: () => void) {
  const media = window.matchMedia(WIDE_MAP_QUERY);
  media.addEventListener("change", onStoreChange);
  return () => {
    media.removeEventListener("change", onStoreChange);
  };
}

function getWideMapSnapshot() {
  return window.matchMedia(WIDE_MAP_QUERY).matches;
}

function getWideMapServerSnapshot() {
  return false;
}

function TripMapPanel({
  geojson,
  tripId,
  className,
  onCollapse,
  onExpand,
}: {
  geojson: TripGeoJson;
  tripId: string;
  className: string;
  onCollapse: () => void;
  onExpand?: () => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {onExpand ? (
        <div className="flex justify-end">
          <Button type="button" size="sm" variant="outline" onClick={onExpand}>
            <Maximize2 />
            Expand
          </Button>
        </div>
      ) : null}
      <TripMap
        geojson={geojson}
        tripId={tripId}
        className={className}
        onCollapse={onCollapse}
      />
      {roadCaptionNeeded(geojson.features) ? (
        <p className="text-xs text-muted-foreground">
          Road geometry isn’t available for this day. Stops are shown as points.
        </p>
      ) : null}
    </div>
  );
}

export function TripPage({ tripId }: TripPageProps) {
  const id = tripId.trim();
  const trip = useTrip(id);
  const flightPlan = useTripFlightPlan(id);
  const stayStretches = useTripStayStretches(id);
  const stretches = stayStretches.data?.stretches ?? [];
  const showStretchStays = stretches.length > 0;
  const [mapCollapsed, setMapCollapsed] = useState(false);
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const isWide = useSyncExternalStore(
    subscribeWideMap,
    getWideMapSnapshot,
    getWideMapServerSnapshot,
  );
  const geojson = useTripGeojson(id, trip.isSuccess);
  const styleConfigured = Boolean(getMapStyleUrl());
  const styleAvailable =
    styleConfigured || process.env.NODE_ENV === "development";
  const showMap =
    trip.isSuccess &&
    styleAvailable &&
    !mapCollapsed &&
    geojson.isSuccess &&
    (geojson.data?.features.length ?? 0) > 0;

  const collapseMap = () => {
    setMapCollapsed(true);
    setMapModalOpen(false);
  };

  if (!id) {
    return <TripNotFound />;
  }

  if (trip.isNotFound) {
    return <TripNotFound />;
  }

  if (trip.isForbidden) {
    return <TripForbidden />;
  }

  if (trip.isError) {
    return (
      <section className="flex w-full max-w-lg flex-col gap-2 text-sm">
        <p className="text-muted-foreground">
          Couldn’t load this trip. Try again.
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => {
            void trip.refetch();
          }}
        >
          Retry
        </Button>
      </section>
    );
  }

  if (trip.isPending && trip.data === undefined) {
    return (
      <p className="w-full text-sm text-muted-foreground">Loading trip…</p>
    );
  }

  if (!trip.data) {
    return null;
  }

  const mapData = showMap ? geojson.data : undefined;
  const modalOpen = mapModalOpen && Boolean(mapData);
  const showInlineMap = Boolean(mapData) && isWide && !modalOpen;
  const showOpenMap = Boolean(mapData) && !isWide;

  return (
    <>
      <div className="grid w-full gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
        <div className="order-1 flex min-w-0 flex-col gap-8">
          {showOpenMap ? (
            <Button
              type="button"
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => {
                setMapModalOpen(true);
              }}
            >
              Open map
            </Button>
          ) : null}
          <TripDetail
            trip={trip.data}
            flightPlan={flightPlan.data}
            flightPlanLoading={flightPlan.isPending}
            flightPlanError={flightPlan.isError}
            onRetryFlightPlan={() => {
              void flightPlan.refetch();
            }}
            stayStretches={showStretchStays ? stretches : []}
          />
          <section className="flex w-full flex-col gap-3">
            <h2 className="font-heading text-lg font-semibold tracking-tight">
              Eat
            </h2>
            <PlacesPicker
              destinationId={trip.data.destination_id}
              categories={FOOD_CATEGORIES}
              pageSize={EAT_PAGE_SIZE}
              maxPages={EAT_MAX_PAGES}
            />
          </section>
          {showStretchStays ? null : (
            <section className="flex w-full flex-col gap-3">
              <h2 className="font-heading text-lg font-semibold tracking-tight">
                Stay
              </h2>
              <StayBlock tripId={id} />
            </section>
          )}
        </div>
        {showInlineMap && mapData ? (
          <div className="order-2 min-w-0 lg:sticky lg:top-24">
            <TripMapPanel
              geojson={mapData}
              tripId={id}
              className="h-[min(70vh,36rem)]"
              onCollapse={collapseMap}
              onExpand={() => {
                setMapModalOpen(true);
              }}
            />
          </div>
        ) : null}
      </div>
      <Sheet open={modalOpen} onOpenChange={setMapModalOpen}>
        <SheetContent
          side="bottom"
          className="h-[min(92dvh,100%)] gap-3 overflow-hidden p-4 pb-[calc(1rem+env(safe-area-inset-bottom)+3.5rem)] data-[side=bottom]:h-[min(92dvh,100%)]"
        >
          <SheetHeader className="p-0 pr-10">
            <SheetTitle>Trip map</SheetTitle>
            <SheetDescription>
              Stops and routes from this itinerary.
            </SheetDescription>
          </SheetHeader>
          {modalOpen && mapData ? (
            <TripMapPanel
              geojson={mapData}
              tripId={id}
              className="h-[min(72dvh,40rem)]"
              onCollapse={collapseMap}
            />
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
