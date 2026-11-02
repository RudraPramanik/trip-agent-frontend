"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { discoverySections, type DiscoveryCard } from "./catalog";

function DiscoveryCardButton({
  card,
  onActivate,
}: {
  card: DiscoveryCard;
  onActivate: (placeName: string) => void;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onActivate(card.placeName)}
      className="flex w-64 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-border/80 bg-card text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <span className="relative block aspect-[4/5] bg-muted">
        {failed ? null : (
          // Commons thumbs stay on a native image so home does not add a remote optimizer allowlist.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={card.imageUrl}
            alt={card.alt}
            width={card.width}
            height={card.height}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
            onError={() => setFailed(true)}
          />
        )}
      </span>
      <span className="flex flex-col gap-1 p-3">
        <span className="font-heading text-base font-semibold tracking-tight">
          {card.placeName}
        </span>
        <span className="text-sm text-muted-foreground">{card.line}</span>
        <span className="text-[11px] leading-snug text-muted-foreground/80">
          {card.credit}
        </span>
      </span>
    </button>
  );
}

export function DiscoveryRails() {
  const router = useRouter();

  function activate(placeName: string) {
    const params = new URLSearchParams();
    params.set("q", placeName);
    router.replace(`/?${params.toString()}`);
    document.getElementById("destination-search")?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }

  return (
    <section aria-label="Trip ideas" className="min-w-0 overflow-x-hidden bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
        <p className="max-w-xl text-sm text-muted-foreground">
          Ideas to plan around. Choosing a card searches that place.
        </p>
        {discoverySections.map((section) => (
          <div key={section.id} className="min-w-0">
            <h2 className="font-heading text-2xl font-semibold tracking-tight">
              {section.title}
            </h2>
            <ul className="mt-4 flex min-w-0 gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
              {section.cards.map((card) => (
                <li key={card.id} className="shrink-0">
                  <DiscoveryCardButton card={card} onActivate={activate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
