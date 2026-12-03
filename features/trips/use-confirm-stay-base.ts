"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { confirmStayAsBase } from "@/lib/api/trips";
import { ApiError } from "@/lib/api/errors";
import {
  applyTripEditSuccess,
  loadedTripVersion,
  noteTripVersionConflict,
} from "./trip-edit-cache";

export function useConfirmStayBase(tripId: string) {
  const queryClient = useQueryClient();
  const id = tripId.trim();

  return useMutation({
    mutationFn: (vars: { placeId: string }) =>
      confirmStayAsBase(
        id,
        vars.placeId,
        {},
        undefined,
        loadedTripVersion(queryClient, id),
      ),
    retry: false,
    onSuccess: (trip) => {
      applyTripEditSuccess(queryClient, id, trip);
      void queryClient.invalidateQueries({ queryKey: ["trips", id, "stays"] });
      void queryClient.invalidateQueries({ queryKey: ["trips", id, "geojson"] });
      void queryClient.invalidateQueries({ queryKey: ["trips", id, "media"] });
    },
    onError: (error) => {
      noteTripVersionConflict(queryClient, id, error);
      const message =
        error instanceof ApiError
          ? error.message
          : "Could not set that stay as the trip base.";
      toast.error(message);
    },
  });
}
