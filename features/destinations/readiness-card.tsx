"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  isPrepareRateLimited,
  useDestinationPrepare,
} from "./use-destination-prepare";
import {
  PLANNER_PLACE_FLOOR,
  READINESS_POLL_TIMEOUT_MS,
  useDestinationReadiness,
} from "./use-destination-readiness";

const RATE_LIMIT_DISABLE_MS = 2000;

type ReadinessCardProps = {
  destinationId?: string;
  /** Display-only place label for generate URL — never sent to the API. */
  placeLabel?: string;
  /** Compact next-action surface inside the home plan stage. */
  variant?: "default" | "stage";
};

function generateHref(destinationId: string, placeLabel?: string): string {
  const params = new URLSearchParams();
  params.set("destination", destinationId);
  const place = placeLabel?.trim();
  if (place) {
    params.set("place", place);
  }
  return `/generate?${params.toString()}`;
}

export function ReadinessCard({
  destinationId,
  placeLabel,
  variant = "default",
}: ReadinessCardProps) {
  const id = destinationId?.trim() ?? "";
  const [preparing, setPreparing] = useState(false);
  const [pollTimedOut, setPollTimedOut] = useState(false);
  const [prepareDisabled, setPrepareDisabled] = useState(false);
  const readiness = useDestinationReadiness(id, { poll: preparing });
  const prepare = useDestinationPrepare(id);
  const isStage = variant === "stage";

  useEffect(() => {
    setPreparing(false);
    setPollTimedOut(false);
    setPrepareDisabled(false);
  }, [id]);

  useEffect(() => {
    if (
      readiness.data &&
      readiness.data.place_count >= PLANNER_PLACE_FLOOR
    ) {
      setPreparing(false);
      setPollTimedOut(false);
    }
  }, [readiness.data]);

  useEffect(() => {
    if (!preparing) {
      return;
    }
    const timeoutId = window.setTimeout(() => {
      setPreparing(false);
      setPollTimedOut(true);
    }, READINESS_POLL_TIMEOUT_MS);
    return () => window.clearTimeout(timeoutId);
  }, [preparing, id]);

  if (!id) {
    return null;
  }

  if (readiness.isNotFound) {
    return (
      <div
        className={cn(
          "w-full max-w-xl",
          isStage
            ? "rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-3 text-sm"
            : undefined,
        )}
        role="alert"
      >
        {isStage ? (
          <>
            <p className="font-medium">Destination not found</p>
            <p className="mt-1 text-muted-foreground">
              Search again and pick a result.
            </p>
          </>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Destination not found</CardTitle>
              <CardDescription>
                This place is missing or unknown. Search again and pick a result.
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    );
  }

  if (readiness.isError && readiness.data === undefined) {
    return (
      <div className="flex w-full max-w-xl flex-col gap-2">
        <p className="text-sm font-medium">Couldn’t check this place</p>
        <p className="text-sm text-muted-foreground">Try again.</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="w-fit"
          onClick={() => {
            void readiness.refetch();
          }}
        >
          Retry
        </Button>
      </div>
    );
  }

  if (readiness.isFetching && readiness.data === undefined) {
    return (
      <p className="w-full max-w-xl text-sm text-muted-foreground">
        Checking places…
      </p>
    );
  }

  if (!readiness.data) {
    return null;
  }

  const { place_count } = readiness.data;
  const atFloor = place_count >= PLANNER_PLACE_FLOOR;

  async function handleGetPlaces() {
    try {
      const result = await prepare.mutateAsync();
      if (result.status === "ready") {
        setPreparing(false);
        setPollTimedOut(false);
        void readiness.refetch();
        return;
      }
      setPollTimedOut(false);
      setPreparing(true);
    } catch (error) {
      if (isPrepareRateLimited(error)) {
        setPrepareDisabled(true);
        window.setTimeout(() => setPrepareDisabled(false), RATE_LIMIT_DISABLE_MS);
      }
    }
  }

  const statusLine = preparing ? (
    <p className="text-sm text-muted-foreground">Finding places…</p>
  ) : null;

  const timeoutLine =
    pollTimedOut && !atFloor ? (
      <p className="rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
        Not enough places yet to generate a trip. Try again, or pick another
        destination. This is not a login problem.
      </p>
    ) : null;

  const action = atFloor ? (
    <div className="flex flex-col gap-1.5">
      <Link
        href={generateHref(id, placeLabel)}
        className={cn(buttonVariants({ size: "lg" }), "w-full")}
      >
        Generate trip
      </Link>
      <p className="text-xs text-muted-foreground">
        Places are ready — describe your trip next.
      </p>
    </div>
  ) : (
    <div className="flex flex-col gap-1.5">
      <Button
        type="button"
        size="lg"
        className="w-full"
        onClick={() => {
          void handleGetPlaces();
        }}
        disabled={preparing || prepare.isPending || prepareDisabled}
      >
        {preparing || prepare.isPending
          ? "Finding places…"
          : "Get places for this trip"}
      </Button>
      <p className="text-xs text-muted-foreground">
        Loads nearby places for this destination. No login needed.
      </p>
    </div>
  );

  if (isStage) {
    return (
      <div className="flex w-full max-w-xl flex-col gap-3 border-t border-border/70 pt-4">
        {statusLine}
        {timeoutLine}
        {action}
      </div>
    );
  }

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle className="font-heading text-xl">Next step</CardTitle>
        <CardDescription>
          {atFloor
            ? "Places are ready — compose your trip."
            : "Load nearby places before generating a trip."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {statusLine}
        {timeoutLine}
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-1.5">
        {action}
      </CardFooter>
    </Card>
  );
}
