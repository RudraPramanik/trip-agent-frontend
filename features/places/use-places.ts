"use client";

import { useQuery } from "@tanstack/react-query";
import { listPlaces } from "@/lib/api/places";
import { ApiError } from "@/lib/api/errors";
import { loadPagedPlaces, type PagedPlaceCatalog } from "./catalog-pages";

export type UsePlacesOptions = {
  pageSize: number;
  maxPages: number;
};

export function usePlaces(
  destinationId: string,
  options?: UsePlacesOptions,
) {
  const id = destinationId.trim();
  const paging = options !== undefined;

  const query = useQuery({
    queryKey: paging
      ? ["places", id, "pages", options.pageSize, options.maxPages]
      : ["places", id],
    queryFn: async ({ signal }): Promise<PagedPlaceCatalog> => {
      if (!paging) {
        const page = await listPlaces({ destination_id: id }, signal);
        return { items: page.items, incomplete: false };
      }
      return loadPagedPlaces(id, options.pageSize, options.maxPages, signal);
    },
    enabled: Boolean(id),
    retry: 1,
  });

  const error = query.error;
  const isNotFound =
    error instanceof ApiError &&
    (error.status === 404 || error.code === "not_found");
  const catalogIncomplete = query.data?.incomplete ?? false;

  return {
    data: query.data,
    items: query.data?.items ?? [],
    catalogIncomplete,
    isPending: query.isPending,
    isFetching: query.isFetching,
    isSuccess: query.isSuccess,
    isError: query.isError,
    isNotFound,
    error,
    refetch: query.refetch,
    enabled: Boolean(id),
  };
}
