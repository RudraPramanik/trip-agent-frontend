"use client";

import { StayCard } from "./stay-card";
import { stayEmptyCopy } from "./trip-guidebook";
import { useTripStays } from "./use-trip-stays";

type StayBlockProps = {
  tripId: string;
};

export function StayBlock({ tripId }: StayBlockProps) {
  const stays = useTripStays(tripId);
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
          className="border-b border-border/50 pb-3 last:border-b-0 last:pb-0"
        >
          <StayCard tripId={tripId} stay={suggestion} />
        </li>
      ))}
    </ul>
  );
}
