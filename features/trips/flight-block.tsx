"use client";

import { useState } from "react";
import { Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import type { TripFlightPlanOut } from "@/lib/api/trips";
import {
  flightConnectionCopy,
  flightFareCopy,
  flightNumberCopy,
  flightScheduleCopy,
} from "./trip-guidebook";
import { useSetFlightOrigin } from "./use-set-flight-origin";

type FlightBlockProps = {
  tripId: string;
  startDate?: string | null;
  plan: TripFlightPlanOut | undefined;
  leg: "outbound" | "inbound";
  loading?: boolean;
  error?: boolean;
  canSetOrigin?: boolean;
  onRetry?: () => void;
};

function airportCity(
  airport: TripFlightPlanOut["origin_airport"],
  fallback: string,
): string {
  const city = airport?.city?.trim();
  return city || fallback;
}

function airportCode(
  airport: TripFlightPlanOut["origin_airport"],
  fallback: string,
): string {
  return airport?.iata?.trim() || fallback;
}

function RoutePath({
  fromCity,
  fromIata,
  toCity,
  toIata,
  date,
}: {
  fromCity: string;
  fromIata: string;
  toCity: string;
  toIata: string;
  date: string;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex min-w-0 items-start gap-3 sm:w-32 sm:flex-col sm:gap-1">
        <span className="mt-1 size-3 shrink-0 rounded-full bg-primary ring-4 ring-primary/15 sm:mt-0" />
        <div className="min-w-0">
          <p className="font-heading text-2xl font-semibold tracking-tight">
            {fromIata}
          </p>
          <p className="truncate text-sm text-muted-foreground">{fromCity}</p>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2 text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Plane className="size-4" aria-hidden="true" />
        </span>
        <span className="shrink-0 text-xs font-medium tracking-wide uppercase">
          {date}
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="flex min-w-0 items-start gap-3 sm:w-32 sm:flex-col sm:items-end sm:gap-1 sm:text-right">
        <span className="mt-1 size-3 shrink-0 rounded-full bg-primary ring-4 ring-primary/15 sm:mt-0" />
        <div className="min-w-0">
          <p className="font-heading text-2xl font-semibold tracking-tight">
            {toIata}
          </p>
          <p className="truncate text-sm text-muted-foreground">{toCity}</p>
        </div>
      </div>
    </div>
  );
}

export function FlightBlock({
  tripId,
  startDate,
  plan,
  leg,
  loading = false,
  error = false,
  canSetOrigin = false,
  onRetry,
}: FlightBlockProps) {
  const setOrigin = useSetFlightOrigin(tripId);
  const [originText, setOriginText] = useState("");
  const [originError, setOriginError] = useState<string | null>(null);

  if (!startDate) {
    return null;
  }
  if (plan && !plan.enabled) {
    return null;
  }

  const flight = leg === "outbound" ? plan?.outbound : plan?.inbound;
  const showInbound = leg === "inbound";
  if (showInbound && !flight) {
    return null;
  }

  const title = leg === "outbound" ? "Outbound flight" : "Return flight";

  async function submitOrigin() {
    const value = originText.trim();
    if (!value) {
      setOriginError("Enter a city or airport, such as Dhaka or DAC.");
      return;
    }
    setOriginError(null);
    try {
      await setOrigin.mutateAsync(value);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Origin could not be used. Try a city or IATA code.";
      setOriginError(message);
    }
  }

  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Plane className="size-4" aria-hidden="true" />
          </span>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {title}
          </p>
        </div>
        {flight && plan?.available ? (
          <p className="font-heading text-lg font-semibold tracking-tight">
            {flightFareCopy(plan)}
          </p>
        ) : null}
      </div>
      {loading && !plan ? (
        <p className="text-sm text-muted-foreground">Loading flight plan…</p>
      ) : null}
      {error && !plan ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            Flight plan isn’t available right now.
          </p>
          {onRetry ? (
            <Button type="button" size="sm" variant="outline" onClick={onRetry}>
              Retry
            </Button>
          ) : null}
        </div>
      ) : null}
      {plan?.origin_needed && leg === "outbound" ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted-foreground">
            Add the city or airport you are flying from to draw this route.
            {plan.destination_airport
              ? ` Destination airport ${plan.destination_airport.iata}.`
              : ""}
          </p>
          {canSetOrigin ? (
            <form
              className="flex flex-col gap-2 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                void submitOrigin();
              }}
            >
              <Input
                value={originText}
                onChange={(event) => setOriginText(event.target.value)}
                placeholder="Dhaka or DAC"
                aria-label="Flight origin"
                className="h-10"
                disabled={setOrigin.isPending}
              />
              <Button type="submit" disabled={setOrigin.isPending}>
                Show route
              </Button>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">
              Origin is not set for this trip.
            </p>
          )}
          {originError ? (
            <p className="text-sm text-destructive">{originError}</p>
          ) : null}
        </div>
      ) : null}
      {flight && plan?.available ? (
        <>
          <RoutePath
            fromCity={
              leg === "outbound"
                ? airportCity(plan.origin_airport, flight.origin_iata)
                : airportCity(plan.destination_airport, flight.origin_iata)
            }
            fromIata={
              leg === "outbound"
                ? airportCode(plan.origin_airport, flight.origin_iata)
                : airportCode(plan.destination_airport, flight.origin_iata)
            }
            toCity={
              leg === "outbound"
                ? airportCity(plan.destination_airport, flight.destination_iata)
                : airportCity(plan.origin_airport, flight.destination_iata)
            }
            toIata={
              leg === "outbound"
                ? airportCode(plan.destination_airport, flight.destination_iata)
                : airportCode(plan.origin_airport, flight.destination_iata)
            }
            date={flight.date}
          />
          <p className="text-sm leading-relaxed text-muted-foreground">
            {[
              flight.airline?.trim() || null,
              flightNumberCopy(flight.flight_number, plan.flight_number_status),
              flightScheduleCopy(
                flight.departure_at,
                flight.arrival_at,
                plan.schedule_status,
              ),
              flightConnectionCopy(
                flight.connection_airports,
                flight.connection_status,
              ),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </>
      ) : null}
    </section>
  );
}
