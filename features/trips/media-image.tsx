"use client";

import Image from "next/image";
import { useState } from "react";
import type { PlaceMediaOut } from "@/lib/api/trips";
import { classifyMediaUrl, wikimediaLoader } from "@/lib/media/wikimedia-thumb";
import { cn } from "@/lib/utils";
import { creditText, isStockSource, photoAlt, sourceLabel } from "./trip-guidebook";

/**
 * thumb: Wikimedia's own thumbnail at a standard width (loader).
 * original: the URL exactly as the API gave it (other hosts, or after a thumbnail failure).
 * tile: nothing rendered; the parent's category tile is showing.
 */
type Stage = "thumb" | "original" | "tile";

type MediaImageProps = {
  item: PlaceMediaOut;
  /** The stop name (slot) or the area name (hero). Used only as context in the alt text. */
  subject: string;
  /** `sizes` for the rendered box, so the browser picks a sensible thumbnail. */
  sizes: string;
  variant: "slot" | "hero";
  /** Hero only: loads at high priority instead of lazily. */
  eager?: boolean;
  /** Hero only: the stop name, shown above the credit. */
  heading?: string;
  /** Called once, when no image could be shown (thumbnail and original both failed). */
  onFailed?: () => void;
};

/**
 * A credited provider image that fills its positioned parent. The parent owns the
 * size and the placeholder or tile underneath, so a late or failed image never
 * changes layout. State is keyed by URL, so a new URL starts from the thumbnail.
 */
export function MediaImage(props: MediaImageProps) {
  return <MediaImageInner key={props.item.url} {...props} />;
}

function MediaImageInner({
  item,
  subject,
  sizes,
  variant,
  eager = false,
  heading,
  onFailed,
}: MediaImageProps) {
  const canThumb = classifyMediaUrl(item.url) === "wikimedia-original";
  const [stage, setStage] = useState<Stage>(canThumb ? "thumb" : "original");
  const [loaded, setLoaded] = useState(false);

  if (stage === "tile") {
    return null;
  }

  const label = sourceLabel(item.source);
  const stock = isStockSource(item.source);
  const credit = creditText(item.attribution);
  const fullCredit = label ? `${label} · ${credit}` : credit;
  const useLoader = stage === "thumb";

  function handleError() {
    setLoaded(false);
    if (stage === "thumb") {
      setStage("original");
      return;
    }
    setStage("tile");
    onFailed?.();
  }

  return (
    <span className="absolute inset-0 block" title={fullCredit}>
      <Image
        key={stage}
        src={item.url}
        alt={photoAlt(label, subject, stock)}
        fill
        sizes={sizes}
        loader={useLoader ? wikimediaLoader : undefined}
        unoptimized={!useLoader}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => {
          setLoaded(true);
        }}
        onError={handleError}
        className={cn(
          "object-cover motion-safe:transition-opacity motion-safe:duration-200",
          variant === "hero" && "object-[50%_40%]",
          loaded ? "opacity-100" : "opacity-0",
        )}
      />
      {loaded ? (
        <>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 flex flex-col text-white",
              "bg-gradient-to-t from-black/75 via-black/35 to-transparent",
              variant === "hero"
                ? "gap-0.5 px-4 pt-14 pb-3"
                : "px-2 pt-8 pb-1.5 text-[10px] leading-tight",
            )}
          >
            {variant === "hero" && heading ? (
              <span className="truncate font-heading text-base font-semibold sm:text-lg">
                {heading}
              </span>
            ) : null}
            {label ? (
              <span
                className={cn(
                  "truncate font-medium",
                  variant === "hero" && "text-xs text-white/90",
                )}
              >
                {label}
              </span>
            ) : null}
            <span
              className={cn(
                "truncate text-white/85",
                variant === "hero" && "text-xs",
              )}
            >
              {credit}
            </span>
          </span>
          {variant === "hero" && stock ? (
            <span className="absolute top-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
              Stock photo
            </span>
          ) : null}
          <span className="sr-only">{fullCredit}</span>
        </>
      ) : null}
    </span>
  );
}
