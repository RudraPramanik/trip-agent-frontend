"use client";

import type { StayStretchOut } from "@/lib/api/trips";
import { stayEmptyCopy } from "./trip-guidebook";
import { useConfirmStayBase } from "./use-confirm-stay-base";
import { Button } from "@/components/ui/button";

type StayStretchBlockProps = {
  tripId: string;
  stretch: StayStretchOut;
};

export function StayStretchBlock({ tripId, stretch }: StayStretchBlockProps) {
  const confirm = useConfirmStayBase(tripId);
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
        <>
          <p className="font-medium">{stay.name}</p>
          <p className="text-sm text-muted-foreground">
            {stay.distance_to_base_km.toFixed(1)} km from base
          </p>
          <p className="text-sm text-muted-foreground">Price unknown</p>
          <p className="text-sm text-muted-foreground">Availability unknown</p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={confirm.isPending}
            onClick={() => {
              confirm.mutate({ placeId: stay.place_id });
            }}
          >
            Use as trip base
          </Button>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{emptyCopy}</p>
      )}
    </section>
  );
}
