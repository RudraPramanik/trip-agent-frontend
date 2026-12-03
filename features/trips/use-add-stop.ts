"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addDayStop, type AddStopIn } from "@/lib/api/trips";
import {
  applyTripEditSuccess,
  loadedTripVersion,
  noteTripVersionConflict,
} from "./trip-edit-cache";

export function useAddStop(tripId: string) {
  const queryClient = useQueryClient();
  const id = tripId.trim();

  return useMutation({
    mutationFn: (vars: { day: number; body: AddStopIn }) =>
      addDayStop(id, vars.day, vars.body, undefined, loadedTripVersion(queryClient, id)),
    retry: false,
    onSuccess: (trip) => {
      applyTripEditSuccess(queryClient, id, trip);
    },
    onError: (error) => {
      noteTripVersionConflict(queryClient, id, error);
    },
  });
}
