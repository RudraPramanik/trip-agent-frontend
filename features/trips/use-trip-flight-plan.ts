"use client";

import { useQuery } from "@tanstack/react-query";
import { getTripFlightPlan } from "@/lib/api/trips";

export function useTripFlightPlan(tripId: string) {
  const id = tripId.trim();
  return useQuery({
    queryKey: ["trips", id, "flight-plan"],
    queryFn: ({ signal }) => getTripFlightPlan(id, signal),
    enabled: Boolean(id),
    retry: 1,
  });
}
