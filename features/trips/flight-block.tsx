"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api/errors";
import type { TripFlightPlanOut } from "@/lib/api/trips";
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
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
      <div className="min-w-0 sm:w-28">
        <p className="font-heading text-2xl font-semibold tracking-tight">
          {fromIata}
        </p>
        <p className="truncate text-sm text-muted-foreground">{fromCity}</p>
      </div>
      <div className="flex min-w-0 flex-1 items-center gap-2 text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span className="shrink-0 text-xs font-medium tracking-wide uppercase">
          {date}
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>
      <div className="min-w-0 sm:w-28 sm:text-right">
        <p className="font-heading text-2xl font-semibold tracking-tight">
          {toIata}
        </p>
        <p className="truncate text-sm text-muted-foreground">{toCity}</p>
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
    <section className="flex w-full flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {title}
      </p>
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
          <p className="text-sm text-muted-foreground">
            Connection {flight.connection_status || "unknown"}
          </p>
          <p className="text-sm text-muted-foreground">
            Fare {plan.fare_status || "unknown"} · Flight number{" "}
            {plan.flight_number_status || "unknown"} · Schedule{" "}
            {plan.schedule_status || "unknown"}
          </p>
        </>
      ) : null}
    </section>
  );
}
