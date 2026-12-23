"use client";

import type { LodgingSuggestionOut, StayStretchOut } from "@/lib/api/trips";
import { StayCard } from "./stay-card";
import { stayEmptyCopy } from "./trip-guidebook";

type StayStretchBlockProps = {
  tripId: string;
  stretch: StayStretchOut;
};

function stretchPicks(stretch: StayStretchOut): LodgingSuggestionOut[] {
  if (stretch.stays && stretch.stays.length > 0) {
    return stretch.stays.slice(0, 3);
  }
  return stretch.stay ? [stretch.stay] : [];
}

export function StayStretchBlock({ tripId, stretch }: StayStretchBlockProps) {
  const picks = stretchPicks(stretch);
  const emptyCopy = stayEmptyCopy(picks.length, false);
  const dayLabel =
    stretch.start_day === stretch.end_day
      ? `Day ${stretch.start_day}`
      : `Days ${stretch.start_day}–${stretch.end_day}`;
  const priced = picks.filter((stay) => stay.price_total != null);
  const lowestTotal =
    priced.length > 0
      ? Math.min(...priced.map((stay) => Number(stay.price_total)))
      : null;

  return (
    <section className="flex w-full flex-col gap-3 rounded-2xl border border-border/70 bg-card p-4">
      <div className="space-y-1">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Stay · {dayLabel}
        </p>
        {picks.length > 1 ? (
          <p className="text-sm text-muted-foreground">
            {priced.length > 1
              ? "Pick a hotel. One option is the lowest sourced stay total."
              : "Pick a hotel."}
          </p>
        ) : null}
      </div>
      {picks.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {picks.map((stay) => {
            const isLowest =
              lowestTotal != null &&
              stay.price_total != null &&
              Number(stay.price_total) === lowestTotal;
            return (
              <li
                key={stay.place_id}
                className="border-b border-border/50 pb-4 last:border-b-0 last:pb-0"
              >
                {isLowest && priced.length > 1 ? (
                  <p className="mb-2 text-xs font-medium tracking-wide text-primary uppercase">
                    Lowest price
                  </p>
                ) : null}
                <StayCard tripId={tripId} stay={stay} />
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">{emptyCopy}</p>
      )}
    </section>
  );
}
