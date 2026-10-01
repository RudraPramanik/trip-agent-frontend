"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { categoryArt, categoryHonestyLabel } from "@/components/category-art";

export type FeedCardItem = {
  id: string;
  name: string;
  category: string;
  summary: string | null;
  destinationId?: string;
  preview?: boolean;
  distanceKm?: number;
};

type FeedCardProps = {
  item: FeedCardItem;
};

export function FeedCard({ item }: FeedCardProps) {
  const [open, setOpen] = useState(false);
  const art = categoryArt(item.category);
  const Icon = art.icon;
  const honesty = categoryHonestyLabel(item.category);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
        className="group w-full break-inside-avoid text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <article className="animate-feed-tile relative overflow-hidden rounded-2xl shadow-sm transition-transform duration-200 group-hover:scale-[1.01] group-active:scale-[0.99]">
          <div
            role="img"
            aria-label={honesty}
            className={cn(
              "relative flex flex-col justify-end overflow-hidden bg-gradient-to-br text-white",
              art.from,
              art.to,
              art.tileClass,
            )}
          >
            <span
              className="pointer-events-none absolute inset-0 opacity-30"
              aria-hidden
              style={{
                backgroundImage:
                  "radial-gradient(circle at 20% 20%, white 0.5px, transparent 0.6px), radial-gradient(circle at 80% 60%, white 0.4px, transparent 0.5px)",
                backgroundSize: "18px 18px, 22px 22px",
              }}
            />
            <span className="absolute top-3 right-3 rounded-full bg-black/30 p-2 backdrop-blur-sm">
              <Icon className="size-4" aria-hidden />
            </span>
            {item.preview ? (
              <Badge
                variant="secondary"
                className="absolute top-3 left-3 border-0 bg-black/35 text-white backdrop-blur-sm"
              >
                Preview
              </Badge>
            ) : null}
            <div className="relative z-[1] bg-gradient-to-t from-black/75 via-black/35 to-transparent p-3 pt-10">
              <h3 className="font-heading text-base leading-snug font-semibold text-white drop-shadow-sm">
                {item.name}
              </h3>
              {item.category ? (
                <p className="mt-1 text-xs font-medium text-white/85">
                  {item.category}
                </p>
              ) : null}
            </div>
          </div>
        </article>
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[min(85vh,40rem)] gap-0 overflow-y-auto rounded-t-2xl pb-[calc(1rem+env(safe-area-inset-bottom)+3.5rem)] md:pb-6"
        >
          <SheetHeader className="gap-2 border-b border-border/60 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <SheetTitle className="text-lg">{item.name}</SheetTitle>
              {item.preview ? <Badge variant="secondary">Preview</Badge> : null}
            </div>
            {item.category ? (
              <Badge variant="outline" className="w-fit">
                {item.category}
              </Badge>
            ) : null}
            <SheetDescription>
              {item.summary?.trim()
                ? item.summary
                : "No summary for this place yet."}
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-2 px-4 py-3 text-sm text-muted-foreground">
            {item.distanceKm !== undefined ? (
              <p>{item.distanceKm.toFixed(1)} km from you</p>
            ) : null}
            <p className="text-xs">{honesty}</p>
          </div>

          <SheetFooter className="border-t border-border/60 pt-3">
            {item.preview ? (
              <Link
                href="/"
                className={cn(buttonVariants({ variant: "default" }), "w-full")}
              >
                Search this on Plan
              </Link>
            ) : item.destinationId ? (
              <div className="flex w-full flex-col gap-2 sm:flex-row">
                <Link
                  href={`/?destination=${encodeURIComponent(item.destinationId)}`}
                  className={cn(buttonVariants({ size: "default" }), "flex-1")}
                >
                  Plan this destination
                </Link>
                <Link
                  href={`/generate?destination=${encodeURIComponent(item.destinationId)}`}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "default" }),
                    "flex-1",
                  )}
                >
                  Generate
                </Link>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No destination linked to this place.
              </p>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
