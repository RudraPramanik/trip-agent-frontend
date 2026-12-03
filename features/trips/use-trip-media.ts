"use client";

import { useQuery } from "@tanstack/react-query";
import { getTripMedia } from "@/lib/api/trips";

export function useTripMedia(tripId: string) {
  const id = tripId.trim();
  return useQuery({
    queryKey: ["trips", id, "media"],
    queryFn: ({ signal }) => getTripMedia(id, signal),
    enabled: Boolean(id),
    retry: 1,
    // Photos are decoration: reuse a good result, and never refetch just because the tab regained focus.
    staleTime: 5 * 60_000,
    refetchOnWindowFocus: false,
  });
}
