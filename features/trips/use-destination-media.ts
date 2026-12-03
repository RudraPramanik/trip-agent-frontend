"use client";

import { queryOptions, useQuery } from "@tanstack/react-query";
import { getDestinationMedia } from "@/lib/api/destinations";

/**
 * Shared by the trip page and the generate flow's prefetch, so both use one cache entry.
 * The area photo of a destination does not change within a session: reuse it for 30 minutes.
 */
export function destinationMediaQueryOptions(destinationId: string) {
  const id = destinationId.trim();
  return queryOptions({
    queryKey: ["destinations", id, "media"] as const,
    queryFn: ({ signal }) => getDestinationMedia(id, signal),
    enabled: Boolean(id),
    retry: 1,
    staleTime: 30 * 60_000,
    refetchOnWindowFocus: false,
  });
}

export function useDestinationMedia(destinationId: string | null | undefined) {
  return useQuery(destinationMediaQueryOptions(destinationId ?? ""));
}
