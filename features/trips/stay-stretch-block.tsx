"use client";

import type { StayStretchOut } from "@/lib/api/trips";
import { StayCard } from "./stay-card";
import { stayEmptyCopy } from "./trip-guidebook";

type StayStretchBlockProps = {
  tripId: string;
  stretch: StayStretchOut;
};

export function StayStretchBlock({ tripId, stretch }: StayStretchBlockProps) {
  const stay = stretch.stay;
  const emptyCopy = stayEmptyCopy(stay ? 1 : 0, false);
  const dayLabel =
    stretch.start_day === stretch.end_day
      ? `Day ${stretch.start_day}`
      : `Days ${stretch.start_day}–${stretch.end_day}`;

  return (
    <section className="flex w-full flex-col gap-2 rounded-2xl border border-border/70 bg-card p-4">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Stay · {dayLabel}
      </p>
      {stay ? (
        <StayCard tripId={tripId} stay={stay} />
      ) : (
        <p className="text-sm text-muted-foreground">{emptyCopy}</p>
      )}
    </section>
  );
}
