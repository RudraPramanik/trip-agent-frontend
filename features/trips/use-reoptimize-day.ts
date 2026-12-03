"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { reoptimizeDay } from "@/lib/api/trips";
import {
  applyTripEditSuccess,
  loadedTripVersion,
  noteTripVersionConflict,
} from "./trip-edit-cache";

export function useReoptimizeDay(tripId: string) {
  const queryClient = useQueryClient();
  const id = tripId.trim();

  return useMutation({
    mutationFn: (vars: { day: number }) =>
      reoptimizeDay(id, vars.day, undefined, loadedTripVersion(queryClient, id)),
    retry: false,
    onSuccess: (trip) => {
      applyTripEditSuccess(queryClient, id, trip);
    },
    onError: (error) => {
      noteTripVersionConflict(queryClient, id, error);
    },
  });
}
