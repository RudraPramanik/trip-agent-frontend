"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { LodgingSuggestionOut } from "@/lib/api/trips";
import { stayPhotoUrl, stayPriceCopy } from "./trip-guidebook";
import { useConfirmStayBase } from "./use-confirm-stay-base";

type StayCardProps = {
  tripId: string;
  stay: LodgingSuggestionOut;
};

export function StayCard({ tripId, stay }: StayCardProps) {
  const confirm = useConfirmStayBase(tripId);
  const photo = stayPhotoUrl(stay.photo_url);
  const [failedPhoto, setFailedPhoto] = useState<string | null>(null);
  const showPhoto = photo !== null && photo !== failedPhoto;
  const rating =
    stay.star_rating != null && stay.star_rating > 0 ? stay.star_rating : null;

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {showPhoto ? (
        // Hotel photos stay on a native image so the trip page does not add a remote optimizer allowlist.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt={stay.name}
          width={160}
          height={120}
          loading="lazy"
          className="h-[90px] w-full rounded-xl object-cover sm:h-[120px] sm:w-[160px]"
          onError={() => setFailedPhoto(photo)}
        />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="space-y-1">
          <p className="font-medium">{stay.name}</p>
          {rating != null ? (
            <p className="text-sm text-muted-foreground">
              {rating} {rating === 1 ? "star" : "stars"}
            </p>
          ) : null}
          <p className="text-sm text-muted-foreground">
            {stay.distance_to_base_km.toFixed(1)} km from base
          </p>
          <p className="text-sm text-muted-foreground">{stayPriceCopy(stay)}</p>
          <p className="text-sm text-muted-foreground">
            {stay.availability_status === "available"
              ? "Available"
              : "Availability unknown"}
          </p>
        </div>
        {stay.place_id ? (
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
        ) : null}
      </div>
    </div>
  );
}
