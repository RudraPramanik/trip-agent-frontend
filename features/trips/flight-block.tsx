"use client";

import type { TripFlightPlanOut } from "@/lib/api/trips";

type FlightBlockProps = {
  plan: TripFlightPlanOut | undefined;
  leg: "outbound" | "inbound";
};

function airportLabel(
  airport: TripFlightPlanOut["origin_airport"],
  fallback: string,
): string {
  if (!airport) {
    return fallback;
  }
  const city = airport.city?.trim();
  return city ? `${city} (${airport.iata})` : airport.iata;
}

export function FlightBlock({ plan, leg }: FlightBlockProps) {
  if (!plan?.available) {
    return null;
  }
  const flight = leg === "outbound" ? plan.outbound : plan.inbound;
  if (!flight) {
    return null;
  }
  const from =
    leg === "outbound"
      ? airportLabel(plan.origin_airport, flight.origin_iata)
      : airportLabel(plan.destination_airport, flight.origin_iata);
  const to =
    leg === "outbound"
      ? airportLabel(plan.destination_airport, flight.destination_iata)
      : airportLabel(plan.origin_airport, flight.destination_iata);
  const originHint =
    leg === "outbound" && plan.origin_city?.trim()
      ? plan.origin_city.trim()
      : null;

  return (
    <section className="flex w-full flex-col gap-2 rounded-2xl border border-border/70 bg-card p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {leg === "outbound" ? "Outbound flight" : "Return flight"}
      </p>
      <p className="font-heading text-lg font-semibold tracking-tight">
        {from} to {to}
      </p>
      <p className="text-sm text-muted-foreground">{flight.date}</p>
      {originHint ? (
        <p className="text-sm text-muted-foreground">From {originHint}</p>
      ) : null}
      <p className="text-sm text-muted-foreground">Fare unknown</p>
      <p className="text-sm text-muted-foreground">Flight number unknown</p>
      <p className="text-sm text-muted-foreground">
        Connection {flight.connection_status || "unknown"}
      </p>
    </section>
  );
}
