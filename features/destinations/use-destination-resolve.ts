"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { resolveDestination } from "@/lib/api/destinations";
import {
  classifyResolveError,
  shouldRetryResolveFailure,
  type ResolveFailureKind,
} from "./resolve-helpers";
import { isSearchRateLimited } from "./use-destination-search";

const DEBOUNCE_MS = 300;

function useDebouncedValue(value: string, delay: number): string {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);

  return debounced;
}

export function useDestinationResolve(q: string) {
  const debouncedQ = useDebouncedValue(q, DEBOUNCE_MS);
  const enabled = debouncedQ.trim().length >= 2;

  const query = useQuery({
    queryKey: ["destinations", "resolve", debouncedQ],
    queryFn: ({ signal }) => resolveDestination(debouncedQ, signal),
    enabled,
    retry: shouldRetryResolveFailure,
    staleTime: 15_000,
  });

  const failureKind: ResolveFailureKind | null = query.isError
    ? classifyResolveError(query.error)
    : null;

  return {
    data: query.data,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    failureKind,
    refetch: query.refetch,
    isRateLimited: isSearchRateLimited(query.error),
    enabled,
    debouncedQ,
  };
}
