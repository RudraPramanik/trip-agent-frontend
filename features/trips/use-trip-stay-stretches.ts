"use client";

import { useQuery } from "@tanstack/react-query";
import { getTripStayStretches } from "@/lib/api/trips";

export function useTripStayStretches(tripId: string) {
  const id = tripId.trim();
  return useQuery({
    queryKey: ["trips", id, "stay-stretches"],
    queryFn: ({ signal }) => getTripStayStretches(id, signal),
    enabled: Boolean(id),
    retry: 1,
  });
}
