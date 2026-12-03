"use client";

import { useState } from "react";
import { categoryArt } from "@/components/category-art";
import { cn } from "@/lib/utils";
import { MediaImage } from "./media-image";
import type { HeroChoice } from "./trip-guidebook";

type TripHeroProps = {
  /** What to show, from `chooseHero`. Stock photos are labelled inside the image. */
  choice: HeroChoice;
  /** Stop name used only to pick the banner gradient. */
  artHint: string | null;
};

const HERO_SIZES = "(min-width: 1024px) 45vw, 100vw";

/**
 * Fixed-size area at the top of the itinerary. The category gradient is always the
 * base layer, so a slow, failed, or missing photo never leaves a blank box. While the
 * reads are pending a soft shimmer sits over it (still under reduced motion). The
 * photo, when there is one, fades in over the gradient with its caption and credit.
 */
export function TripHero({ choice, artHint }: TripHeroProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const photo =
    choice.kind !== "pending" &&
    choice.kind !== "none" &&
    choice.item.url !== failedUrl
      ? choice
      : null;

  const art = categoryArt(artHint);
  const Icon = art.icon;
  const pending = choice.kind === "pending";

  return (
    <div
      className={cn(
        "relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-gradient-to-br ring-1 ring-black/5 sm:aspect-[21/9]",
        art.from,
        art.to,
      )}
    >
      {pending ? (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-white/10 motion-safe:animate-pulse"
        />
      ) : null}
      {photo ? null : (
        <span
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center"
        >
          <Icon className="size-16 text-white/25 sm:size-20" />
        </span>
      )}
      {photo ? (
        <MediaImage
          item={photo.item}
          subject={photo.heading}
          heading={photo.heading}
          sizes={HERO_SIZES}
          variant="hero"
          eager
          onFailed={() => {
            setFailedUrl(photo.item.url);
          }}
        />
      ) : null}
    </div>
  );
}
