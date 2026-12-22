"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setTripFlightOrigin } from "@/lib/api/trips";

export function useSetFlightOrigin(tripId: string) {
  const queryClient = useQueryClient();
  const id = tripId.trim();

  return useMutation({
    mutationFn: (origin: string) => setTripFlightOrigin(id, { origin }),
    retry: false,
    onSuccess: (plan) => {
      queryClient.setQueryData(["trips", id, "flight-plan"], plan);
      void queryClient.invalidateQueries({ queryKey: ["trips", id] });
    },
  });
}
