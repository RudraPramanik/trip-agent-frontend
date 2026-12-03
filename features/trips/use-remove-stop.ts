"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { removeDayStop } from "@/lib/api/trips";
import {
  applyTripEditSuccess,
  loadedTripVersion,
  noteTripVersionConflict,
} from "./trip-edit-cache";

export function useRemoveStop(tripId: string) {
  const queryClient = useQueryClient();
  const id = tripId.trim();

  return useMutation({
    mutationFn: (vars: { day: number; placeId: string }) =>
      removeDayStop(
        id,
        vars.day,
        vars.placeId,
        undefined,
        loadedTripVersion(queryClient, id),
      ),
    retry: false,
    onSuccess: (trip) => {
      applyTripEditSuccess(queryClient, id, trip);
    },
    onError: (error) => {
      noteTripVersionConflict(queryClient, id, error);
    },
  });
}
