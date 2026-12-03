"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { searchLocations } from "@/lib/api/locations";
import { ApiError } from "@/lib/api/errors";

const DEBOUNCE_MS = 300;

function isSearchRateLimited(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 429 || error.code === "rate_limit_exceeded")
  );
}

function useDebouncedValue(value: string, delay: number): string {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export function isLocationPanelOff(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

export function useLocationSearch(q: string, enabled: boolean) {
  const debouncedQ = useDebouncedValue(q, DEBOUNCE_MS);
  const trimmed = debouncedQ.trim();
  const queryEnabled = enabled && trimmed.length >= 2;

  const query = useQuery({
    queryKey: ["locations", "search", trimmed],
    queryFn: ({ signal }) => searchLocations(trimmed, signal),
    enabled: queryEnabled,
    retry: (failureCount, error) => {
      if (isLocationPanelOff(error) || isSearchRateLimited(error)) {
        return false;
      }
      return failureCount < 1;
    },
    staleTime: 15_000,
  });

  const panelOff = isLocationPanelOff(query.error);

  return {
    data: panelOff ? undefined : query.data,
    isFetching: query.isFetching,
    isError: query.isError && !panelOff,
    error: panelOff ? null : query.error,
    refetch: query.refetch,
    isRateLimited: isSearchRateLimited(query.error),
    panelOff,
    enabled: queryEnabled,
    debouncedQ: trimmed,
  };
}
