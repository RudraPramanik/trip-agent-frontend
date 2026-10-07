"use client";

import { useEffect, useState } from "react";
import { DestinationSearch } from "@/features/destinations";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { LiveFeed } from "./live-feed";
import { PreviewFeed } from "./preview-feed";
import { useGeolocation } from "./use-geolocation";

type ExplorePageProps = {
  destinationId?: string;
};

export function ExplorePage({ destinationId }: ExplorePageProps) {
  const id = destinationId?.trim() ?? "";
  const geo = useGeolocation();
  const origin = geo.state.status === "granted" ? geo.state.origin : undefined;
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    setPickerOpen(false);
  }, [id]);

  const hasLive = Boolean(id);
  const hasPreview = !hasLive && geo.state.status === "granted" && Boolean(origin);
  const hasFeed = hasLive || hasPreview;
  const showEmptyOnboarding = !hasFeed;

  const locationLabel = hasLive
    ? "Places in this destination"
    : hasPreview
      ? "Near you"
      : "Pick a place to explore";

  return (
    <div className="flex flex-col gap-4 pb-4">
      <div className="sticky top-[3.25rem] z-30 -mx-4 border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Explore
            </p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {locationLabel}
            </h1>
          </div>
          {hasFeed ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setPickerOpen(true);
              }}
            >
              Change place
            </Button>
          ) : null}
        </div>
      </div>

      {showEmptyOnboarding ? (
        <div className="flex flex-col gap-4">
          <p className="max-w-xl text-sm text-muted-foreground">
            Search a destination for the live place catalog, or use your
            location for a labeled preview until a nearby API exists.
          </p>
          <section className="max-w-xl rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
            <h2 className="mb-3 text-sm font-medium">Pick a destination</h2>
            <DestinationSearch resultPath="/explore" />
          </section>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={geo.state.status === "pending"}
              onClick={() => {
                geo.request();
              }}
            >
              {geo.state.status === "pending" ? "Locating…" : "Use my location"}
            </Button>
          </div>
          {geo.state.status === "denied" || geo.state.status === "unavailable" ? (
            <Card role="status">
              <CardHeader>
                <CardTitle>
                  {geo.state.status === "denied"
                    ? "Location permission denied"
                    : "Location unavailable"}
                </CardTitle>
                <CardDescription>
                  That’s fine. Search a destination above to browse the live
                  place catalog. We do not invent a nearby API from GPS.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : null}
        </div>
      ) : null}

      {hasLive ? <LiveFeed destinationId={id} origin={origin} /> : null}
      {hasPreview && origin ? <PreviewFeed origin={origin} /> : null}

      <Sheet open={pickerOpen} onOpenChange={setPickerOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[min(85vh,36rem)] overflow-y-auto rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom)+3.5rem)] md:pb-6"
        >
          <SheetHeader>
            <SheetTitle>Change place</SheetTitle>
            <SheetDescription>
              Pick another destination or refresh your location for preview.
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-4 px-4 pb-4">
            <DestinationSearch resultPath="/explore" />
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={geo.state.status === "pending"}
                onClick={() => {
                  geo.request();
                }}
              >
                {geo.state.status === "pending"
                  ? "Locating…"
                  : "Use my location"}
              </Button>
              {geo.state.status === "granted" ? (
                <p className="text-xs text-muted-foreground">
                  Location on — distances are approximate.
                </p>
              ) : null}
            </div>
            {geo.state.status === "denied" ||
            geo.state.status === "unavailable" ? (
              <p className="text-sm text-muted-foreground" role="status">
                {geo.state.status === "denied"
                  ? "Location permission denied."
                  : "Location unavailable."}{" "}
                Search a destination instead.
              </p>
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
