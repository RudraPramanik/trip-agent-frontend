"use client";

import { Button } from "@/components/ui/button";
import { stayEmptyCopy } from "./trip-guidebook";
import { useConfirmStayBase } from "./use-confirm-stay-base";
import { useTripStays } from "./use-trip-stays";

type StayBlockProps = {
  tripId: string;
};

export function StayBlock({ tripId }: StayBlockProps) {
  const stays = useTripStays(tripId);
  const confirm = useConfirmStayBase(tripId);
  const suggestions = stays.data?.suggestions ?? [];
  const emptyCopy = stayEmptyCopy(suggestions.length, stays.isError);

  if (stays.isPending && stays.data === undefined) {
    return <p className="text-sm text-muted-foreground">Loading stays…</p>;
  }

  if (emptyCopy) {
    return <p className="text-sm text-muted-foreground">{emptyCopy}</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {suggestions.map((suggestion) => (
        <li
          key={suggestion.place_id}
          className="flex flex-col gap-2 border-b border-border/50 pb-3 last:border-b-0 last:pb-0"
        >
          <div className="space-y-1">
            <p className="font-medium">{suggestion.name}</p>
            <p className="text-sm text-muted-foreground">
              {suggestion.distance_to_base_km.toFixed(1)} km from base
            </p>
            <p className="text-sm text-muted-foreground">Price unknown</p>
            <p className="text-sm text-muted-foreground">Availability unknown</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={confirm.isPending}
            onClick={() => {
              confirm.mutate({ placeId: suggestion.place_id });
            }}
          >
            Use as trip base
          </Button>
        </li>
      ))}
    </ul>
  );
}
