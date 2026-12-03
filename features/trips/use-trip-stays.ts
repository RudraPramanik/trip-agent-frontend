"use client";

import { useQuery } from "@tanstack/react-query";
import { getTripStays } from "@/lib/api/trips";

export function useTripStays(tripId: string) {
  const id = tripId.trim();
  return useQuery({
    queryKey: ["trips", id, "stays"],
    queryFn: ({ signal }) => getTripStays(id, signal),
    enabled: Boolean(id),
    retry: 1,
  });
}
