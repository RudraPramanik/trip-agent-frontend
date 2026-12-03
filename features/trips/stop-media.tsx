"use client";

import { useState } from "react";
import { categoryArt, categoryHonestyLabel } from "@/components/category-art";
import type { PlaceMediaOut } from "@/lib/api/trips";
import { cn } from "@/lib/utils";
import { MediaImage } from "./media-image";
import { chooseStopMedia } from "./trip-guidebook";

type StopMediaProps = {
  items: PlaceMediaOut[] | undefined;
  /** The stop name. Used for alt text and as a best-effort keyword hint for the tile. */
  label: string;
  /** True while the trip media read has not finished. */
  pending: boolean;
};

/** Slot size is fixed for the viewport, so media arriving never changes the card height. */
const SLOT_CLASS =
  "relative block h-[90px] w-[120px] shrink-0 overflow-hidden rounded-xl bg-muted ring-1 ring-black/5 sm:h-[120px] sm:w-[160px]";

const SLOT_SIZES = "(min-width: 640px) 160px, 120px";

/**
 * One media slot per routed stop: a loading placeholder while the read is pending,
 * the credited photo when there is one, otherwise a category tile. The tile is an
 * illustration and never claims to be a photograph of the venue.
 */
export function StopMedia({ items, label, pending }: StopMediaProps) {
  const choice = pending ? null : chooseStopMedia(items);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  const photo =
    choice?.kind === "photo" && choice.item.url !== failedUrl ? choice.item : null;

  if (pending || photo) {
    return (
      <span className={SLOT_CLASS}>
        <span aria-hidden="true" className="absolute inset-0 animate-pulse bg-muted" />
        {photo ? (
          <MediaImage
            item={photo}
            subject={label}
            sizes={SLOT_SIZES}
            variant="slot"
            onFailed={() => {
              setFailedUrl(photo.url);
            }}
          />
        ) : null}
      </span>
    );
  }

  const art = categoryArt(label);
  const Icon = art.icon;
  return (
    <span
      role="img"
      aria-label={categoryHonestyLabel(label)}
      className={cn(SLOT_CLASS, "bg-gradient-to-br", art.from, art.to)}
    >
      <span className="absolute inset-0 flex items-center justify-center">
        <Icon aria-hidden="true" className="size-8 text-white/85 sm:size-10" />
      </span>
    </span>
  );
}
