"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { components } from "@/types/generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiHostnameMismatchesPage } from "@/lib/config";
import {
  parseClarificationQuestion,
  parseItineraryDone,
  parseStreamError,
} from "@/lib/sse/planner";
import { useNarrativeStore } from "@/store/narrative";
import { ClarificationForm } from "./clarification-form";
import {
  LocationPanel,
  type LocationSelection,
} from "./location-panel";
import {
  isDestinationNotReady,
  isGenerateRateLimited,
  usePlannerGenerate,
} from "./use-planner-generate";
import { ProgressPanel } from "./progress-panel";

type PlanRequest = components["schemas"]["PlanRequest"];

const composeSchema = z.object({
  raw_input: z.string().refine((value) => value.trim().length >= 1, {
    message: "Describe your trip",
  }),
  days: z.string().optional(),
  travel_dates: z.string().optional(),
  origin: z.string().optional(),
  accommodation_label: z.string().optional(),
});

type ComposeValues = z.infer<typeof composeSchema>;

const RATE_LIMIT_DISABLE_MS = 2000;

function emptyToNullNumber(value: string | undefined): number | null {
  if (value === undefined || value.trim() === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toPlanRequest(
  values: ComposeValues,
  destinationId: string,
  location: LocationSelection | null,
  locationPanelOff: boolean,
): PlanRequest {
  const accommodation = values.accommodation_label?.trim() ?? "";
  const body: PlanRequest = {
    destination_id: destinationId,
    raw_input: values.raw_input.trim(),
    days: emptyToNullNumber(values.days),
    base_lat: null,
    base_lng: null,
    accommodation_label: accommodation === "" ? null : accommodation,
  };
  const travelDates = values.travel_dates?.trim() ?? "";
  if (travelDates) {
    body.travel_dates = travelDates;
  }
  const origin = values.origin?.trim() ?? "";
  if (origin) {
    body.origin = origin;
  }
  if (!locationPanelOff && location) {
    body.discovery_anchor = location.discovery_anchor;
    const strategy = location.searchArea?.strategy;
    const omitRadius =
      strategy === "city_boundary" ||
      strategy === "admin_boundary" ||
      strategy === "polygon";
    if (!omitRadius && location.radius_km !== null) {
      body.radius_km = location.radius_km;
    }
  }
  return body;
}

function homeReadinessHref(destinationId: string, placeLabel?: string): string {
  const params = new URLSearchParams();
  params.set("destination", destinationId);
  const place = placeLabel?.trim();
  if (place) {
    params.set("place", place);
  }
  return `/?${params.toString()}`;
}

type ComposeFormProps = {
  destinationId: string;
  placeLabel?: string;
};

function ComposeForm({ destinationId, placeLabel }: ComposeFormProps) {
  const router = useRouter();
  const generate = usePlannerGenerate();
  const setNarrative = useNarrativeStore((state) => state.setNarrative);
  const handledTerminalRef = useRef<string | null>(null);
  const [rateLimited, setRateLimited] = useState(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [missingTripId, setMissingTripId] = useState(false);
  const [locationSelection, setLocationSelection] =
    useState<LocationSelection | null>(null);
  const [locationPanelOff, setLocationPanelOff] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<ComposeValues>({
    resolver: zodResolver(composeSchema),
    defaultValues: {
      raw_input: "",
      days: "",
      travel_dates: "",
      origin: "",
      accommodation_label: "",
    },
    mode: "onSubmit",
  });

  useEffect(() => {
    if (!generate.error || !isGenerateRateLimited(generate.error)) {
      return;
    }
    setRateLimited(true);
    const id = window.setTimeout(() => setRateLimited(false), RATE_LIMIT_DISABLE_MS);
    return () => window.clearTimeout(id);
  }, [generate.error]);

  useEffect(() => {
    const terminal = generate.lastEvent;
    if (!terminal || generate.status !== "done") {
      return;
    }

    const key = `${terminal.event}:${terminal.data}`;
    if (handledTerminalRef.current === key) {
      return;
    }
    handledTerminalRef.current = key;

    if (terminal.event === "itinerary_done") {
      const { tripId, days } = parseItineraryDone(terminal.data);
      if (!tripId) {
        setMissingTripId(true);
        return;
      }

      if (days && days.length > 0) {
        setNarrative(tripId, {
          days: days.map((day, index) => ({
            day: day.day ?? index + 1,
            title: day.title ?? null,
            narrative: day.narrative ?? null,
          })),
        });
      }

      router.push(`/trips/${encodeURIComponent(tripId)}`);
      return;
    }

    if (terminal.event === "error") {
      setStreamError(parseStreamError(terminal.data));
    }
  }, [generate.lastEvent, generate.status, router, setNarrative]);

  const submitDisabled = generate.isStreaming || rateLimited;
  const notReady =
    generate.error && isDestinationNotReady(generate.error)
      ? generate.error
      : null;
  const genericError =
    generate.error && !isDestinationNotReady(generate.error)
      ? generate.error
      : null;

  const clarificationNeeded =
    generate.status === "done" &&
    generate.lastEvent?.event === "clarification_needed";

  const onSubmit = (values: ComposeValues) => {
    setStreamError(null);
    setMissingTripId(false);
    handledTerminalRef.current = null;
    void generate.start(
      toPlanRequest(values, destinationId, locationSelection, locationPanelOff),
    );
  };

  const handleClarificationSubmit = (request: PlanRequest) => {
    setStreamError(null);
    setMissingTripId(false);
    handledTerminalRef.current = null;
    void generate.start(request);
  };

  const currentPlanRequest = toPlanRequest(
    getValues(),
    destinationId,
    locationSelection,
    locationPanelOff,
  );
  const clarificationQuestion =
    clarificationNeeded && generate.lastEvent
      ? parseClarificationQuestion(generate.lastEvent.data)
      : "";

  const destinationHeading = placeLabel?.trim() || "Selected place";

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      {notReady ? (
        <section
          className="rounded-xl border border-amber-200/80 bg-amber-50/90 p-3.5 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100"
          role="alert"
        >
          <p className="font-medium">Not enough places yet</p>
          <p className="mt-1 text-amber-950/80 dark:text-amber-100/80">
            {notReady.message}
          </p>
          <p className="mt-1">
            Get places for this trip on home, then try again. This is not a login
            problem.
          </p>
          <Link
            href={homeReadinessHref(destinationId, placeLabel)}
            className="mt-2 inline-block text-primary underline-offset-4 hover:underline"
          >
            Back to get places
          </Link>
        </section>
      ) : null}

      {genericError ? (
        <section
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm"
          role="alert"
        >
          <p className="font-medium">Couldn&apos;t start generate</p>
          <p className="mt-1 text-muted-foreground">{genericError.message}</p>
        </section>
      ) : null}

      {streamError ? (
        <section
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm"
          role="alert"
        >
          <p className="font-medium">Generation failed</p>
          <p className="mt-1 text-muted-foreground">{streamError}</p>
        </section>
      ) : null}

      {missingTripId ? (
        <section
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 text-sm"
          role="alert"
        >
          <p className="font-medium">Trip not created</p>
          <p className="mt-1 text-muted-foreground">
            The planner finished without a trip. Try generating again.
          </p>
        </section>
      ) : null}

      {generate.isStreaming ? (
        <section className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-card p-3.5 text-sm shadow-sm">
          <p className="text-muted-foreground">Building your trip…</p>
          <Button type="button" size="sm" variant="outline" onClick={generate.cancel}>
            Cancel
          </Button>
        </section>
      ) : null}

      <ProgressPanel
        events={generate.progressEvents}
        isStreaming={generate.isStreaming}
      />

      {clarificationNeeded ? (
        <ClarificationForm
          question={clarificationQuestion}
          originalRawInput={currentPlanRequest.raw_input}
          baseRequest={currentPlanRequest}
          disabled={generate.isStreaming}
          onSubmit={handleClarificationSubmit}
        />
      ) : null}

      <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <Link
            href={homeReadinessHref(destinationId, placeLabel)}
            className="inline-flex max-w-full items-center rounded-full border border-border/80 bg-muted/40 px-3 py-1 text-sm text-foreground transition-colors hover:bg-muted"
          >
            <span className="truncate">{destinationHeading}</span>
          </Link>
          <span className="text-xs text-muted-foreground">Trip brief</span>
        </div>

        <form
          className="flex flex-col gap-6"
          method="post"
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit(onSubmit)(event);
          }}
          noValidate
        >
          <input type="hidden" name="destination_id" value={destinationId} readOnly />

          <div className="flex flex-col gap-2">
            <label htmlFor="raw_input" className="font-heading text-lg font-semibold tracking-tight">
              What kind of trip?
            </label>
            <Textarea
              id="raw_input"
              rows={7}
              className="min-h-40 resize-y text-base leading-relaxed sm:text-lg"
              placeholder="A few days in the hills, food and walking…"
              disabled={submitDisabled}
              {...register("raw_input")}
            />
            {errors.raw_input ? (
              <p className="text-xs text-destructive" role="alert">
                {errors.raw_input.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="days" className="text-sm font-medium">
                Days{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="days"
                type="text"
                inputMode="numeric"
                className="h-10"
                disabled={submitDisabled}
                {...register("days")}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="travel_dates" className="text-sm font-medium">
                Dates{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="travel_dates"
                type="text"
                className="h-10"
                placeholder="12 Jan to 15 Jan"
                disabled={submitDisabled}
                {...register("travel_dates")}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="origin" className="text-sm font-medium">
                Origin{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="origin"
                type="text"
                className="h-10"
                placeholder="Dhaka or DAC"
                disabled={submitDisabled}
                {...register("origin")}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="accommodation_label" className="text-sm font-medium">
                Stay{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <Input
                id="accommodation_label"
                type="text"
                className="h-10"
                placeholder="Hotel or neighborhood"
                disabled={submitDisabled}
                {...register("accommodation_label")}
              />
            </div>
          </div>

          <details className="rounded-xl border border-border/60 bg-muted/20 px-3 py-2">
            <summary className="cursor-pointer text-sm font-medium text-muted-foreground">
              Advanced location options
            </summary>
            <div className="mt-3 pb-1">
              <LocationPanel
                destinationLabel={destinationHeading}
                initialQuery={placeLabel?.trim() ?? ""}
                enabled
                disabled={submitDisabled}
                onSelectionChange={setLocationSelection}
                onPanelOffChange={setLocationPanelOff}
              />
            </div>
          </details>

          <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitDisabled}>
            {generate.isStreaming ? "Generating…" : "Generate trip"}
          </Button>
        </form>
      </section>
    </div>
  );
}

function HostMismatchWarning() {
  const [pageHostname, setPageHostname] = useState<string | undefined>();

  useEffect(() => {
    setPageHostname(window.location.hostname);
  }, []);

  if (!apiHostnameMismatchesPage(pageHostname)) {
    return null;
  }

  return (
    <section
      className="rounded-lg border border-border/70 bg-muted/50 px-3 py-2 text-xs text-muted-foreground"
      role="status"
    >
      <p>
        App and API hosts differ — open both on the same host (localhost or
        127.0.0.1) so guest trips stay reachable after generate.
      </p>
    </section>
  );
}

type PlannerComposeProps = {
  destinationId?: string;
  placeLabel?: string;
};

export function PlannerCompose({
  destinationId,
  placeLabel,
}: PlannerComposeProps) {
  const id = destinationId?.trim() ?? "";

  if (!id) {
    return (
      <div className="flex w-full max-w-2xl flex-col gap-3">
        <HostMismatchWarning />
        <section className="rounded-2xl border border-border/80 bg-card p-5 shadow-sm">
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            Pick a destination first
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Search on home and choose a place, then come back to compose.
          </p>
          <Link
            href="/"
            className="mt-3 inline-block text-sm text-primary underline-offset-4 hover:underline"
          >
            Back to search
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <HostMismatchWarning />
      <ComposeForm destinationId={id} placeLabel={placeLabel} />
    </div>
  );
}
