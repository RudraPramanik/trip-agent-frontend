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
}: ReadinessCardProps) {
  const id = destinationId?.trim() ?? "";
  const [preparing, setPreparing] = useState(false);
  const [pollTimedOut, setPollTimedOut] = useState(false);
  const [prepareDisabled, setPrepareDisabled] = useState(false);
  const readiness = useDestinationReadiness(id, { poll: preparing });
  const prepare = useDestinationPrepare(id);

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
      <Card className="w-full max-w-xl" role="alert">
        <CardHeader>
          <CardTitle>Destination not found</CardTitle>
          <CardDescription>
            This place is missing or unknown. Search again and pick a result.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (readiness.isError && readiness.data === undefined) {
    return (
      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Couldn’t check this place</CardTitle>
          <CardDescription>Try again.</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              void readiness.refetch();
            }}
          >
            Retry
          </Button>
        </CardFooter>
      </Card>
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

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Next step</CardTitle>
        <CardDescription>
          {atFloor
            ? "Places are ready — compose your trip."
            : "Load nearby places before generating a trip."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {preparing ? (
          <p className="text-sm text-muted-foreground">Finding places…</p>
        ) : null}
        {pollTimedOut && !atFloor ? (
          <p className="rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-950 dark:bg-amber-950/40 dark:text-amber-100">
            Not enough places yet to generate a trip. Try again, or pick another
            destination. This is not a login problem.
          </p>
        ) : null}
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-1.5">
        {atFloor ? (
          <>
            <Link
              href={generateHref(id, placeLabel)}
              className={cn(buttonVariants())}
            >
              Generate trip
            </Link>
            <p className="text-xs text-muted-foreground">
              Compose your trip next.
            </p>
          </>
        ) : (
          <>
            <Button
              type="button"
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
          </>
        )}
      </CardFooter>
    </Card>
  );
}
