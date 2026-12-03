## Context

See `proposal.md` for why. Current state:

- `features/trips/trip-detail.tsx` calls `useTripMedia(trip.id)` and builds `heroMedia = mediaPending ? null : chooseHeroMedia(routedInOrder, mediaByPlace)`, then renders `<TripHero hero pending artHint />`.
- `TripHero` is a 16:9 box (21:9 from the `sm` breakpoint) with `overflow-hidden rounded-2xl`. It shows a pulsing muted layer while pending, a gradient banner only after it is settled with no photo, and `MediaImage` for a photo.
- `MediaImage` wraps `next/image` with `fill`, `sizes`, a custom `wikimediaLoader` for Commons originals (standard thumbnail widths 250 to 1920) and `unoptimized` for anything else, `loading="eager"` plus `fetchPriority="high"` for the hero, `decoding="async"`, `referrerPolicy="no-referrer"`, a fade-in on load, and a caption scrim. Failure falls back thumbnail, then original, then the tile.
- `TripOut` already carries `destination_id`. `lib/api/destinations.ts` has search, resolve, readiness, and prepare, but no media read.
- Next.js is 16.2.6 and React is 19.2. In the bundled Next docs, `priority` on `next/image` is deprecated in favour of `preload`, and for an image that must load early the guidance is `loading="eager"` or `fetchPriority="high"`.
- The backend route (`destination-area-media`) returns `{ area_name, items }` with at most one item. `items[0].source` is `wikimedia` or `pexels`.

## Goals / Non-Goals

**Goals:**

- A hero that shows a good photo of the destination's area whenever the backend has one, and degrades in a fixed, honest order.
- No layout shift, no downgrade swap, and a fast first image.
- Keep the existing image pipeline and its safety rules.

**Non-Goals:**

- A new image component, a new dependency, or the Next.js optimizer.
- Changing stop slots.
- Anything that needs a backend field the API does not have.

## Decisions

### 1. The hero choice is a pure function over two settled reads

`chooseHero({ area, stops, areaSettled, stopsSettled })` lives in `features/trips/trip-guidebook.ts` and returns `{ kind: "area" | "stop" | "stock", item, heading } | { kind: "pending" } | { kind: "none" }`.

- Area item that is not stock: return it as soon as the area read has settled; do not wait for the stop read.
- Otherwise wait until both reads have settled, then: first routed stop with a usable photo, else the area stock item, else none.
- While the area read is pending, return `pending` even if a stop photo is ready.

**Why this shape:** the preferred photo is usually the area photo, and it is cheap once cached, so it shows without waiting on the slower stop read. Waiting for the area read before using a stop photo is what prevents the "stop photo flashes, then the area photo replaces it" jump. Treating an error as settled keeps a backend outage from freezing the hero.

**Alternatives:** (a) show whatever arrives first and swap: rejected, it jumps and is the behavior we are removing; (b) a timer that gives up after N seconds: deferred (Open Questions), it can be added later without changing the order.

### 2. Data layer

`getDestinationMedia(destinationId, signal)` in `lib/api/destinations.ts` using `getJson` with `parse: "api"` and the generated `DestinationMediaOut` type. The hook `useDestinationMedia(destinationId)` mirrors `useTripMedia`: `enabled` only with an id, `retry: 1`, `staleTime` 30 minutes (the photo of an area does not change within a session), `refetchOnWindowFocus: false`, and the signal from TanStack Query so leaving the page aborts it. The key is `["destinations", id, "media"]`, so two trips to one destination share one read.

The area read and the trip media read start together when the page mounts. They do not depend on each other.

### 3. Loading the image

Keep `next/image` with the existing loader and `unoptimized` for non-Commons hosts.

- **Why not the Next optimizer (`remotePatterns`):** Commons already serves resized thumbnails at standard widths, so a second resize adds a hop and image optimization usage on the host for no size gain, and it would need `remotePatterns` for every provider. The trade-off is that thumbnail widths are limited to Wikimedia's standard set, which the loader already respects.
- **Why `loading="eager"` plus `fetchPriority="high"` and not `priority` or `preload`:** `priority` is deprecated in this Next version. `preload` adds a `<link rel="preload">` to the document head, which only helps when the URL is known at server render. Here the URL arrives after a client fetch, so a head preload cannot exist. Eager loading with high fetch priority is the correct tool.
- **`sizes`:** keep the box-accurate `(min-width: 1024px) 45vw, 100vw` so the loader picks 960, 1280, or 1920 and not the original.
- **Pexels and other hosts:** requested as given. The backend returns the provider's already-sized rendition (about 1200 by 627), so no thumbnail rule is needed.
- **Preconnect:** call `preconnect("https://upload.wikimedia.org")` from `react-dom` when the trip page mounts. The connection then opens in parallel with the media read, which saves the TLS setup (typically a few hundred milliseconds on mobile) once the URL arrives. It is a hint; failure has no effect.
- **Prefetch:** where the generate flow already holds the destination id, call `queryClient.prefetchQuery` with the same key so the area photo is ready when the trip page opens. If the id is not already available there, this is skipped, and no flow is rewritten for it.

### 4. Hero visuals

Layers inside the fixed box, bottom to top:

1. The category gradient (`categoryArt(artHint)` as today) with its icon, always present.
2. A soft shimmer while pending (`motion-safe:animate-pulse`, static under reduced motion).
3. The photo, `object-cover` with `object-position: 50% 40%` so skylines and landmarks keep their top, fading in over the gradient.
4. A bottom scrim, `from-black/75 via-black/35 to-transparent`, as today.
5. Caption: heading (area name, or stop name for a stop photo) in the heading font, then the credit line.
6. For stock only: a small "Stock photo" tag at the top left, a dark translucent pill with white text.

The gradient is not removed when the photo loads, so a transparent or slow-decoding image never shows a blank box. The 16:9 and 21:9 box sizes stay as they are.

**Alternative:** a blurred placeholder (`placeholder="blur"`). It needs `blurDataURL` for a remote image, which means a second download or a server-side step. The gradient already prevents a blank box, so this is left out.

### 5. Labels and alt text

`sourceLabel("pexels")` stays null because the credit already says "on Pexels". A new helper `isStockSource(source)` returns true for `pexels`. `photoAlt` takes the label, the subject name, and a stock flag: "Image from Wikimedia Commons related to Dhaka", "Stock photo related to Dhaka". A stop slot never renders an item for which `isStockSource` is true (defensive: the backend does not return stock for stops).

### 6. The spec change

The hero requirement in the `trips` spec is renamed and modified, not deleted, so the old "MUST NOT use a destination stock image" sentence is replaced by the ordered rule above. The credits requirement is modified with the full text. Both targets exist in the main spec only after `trip-photo-guidebook-ui` is archived.

## Risks / Trade-offs

- [A cold area read takes up to the backend budget (10 s) and the hero stays a shimmer meanwhile] → The wait happens once per destination (the result is cached on the backend and for 30 minutes in the client); the text, day list, and map are usable meanwhile. A cap on the wait is in Open Questions.
- [Area hero is a city photo, not the stops] → The caption names the area and the alt text says "related to", so no exact-place claim is made.
- [A 3:2 photo is cropped to 16:9 or 21:9] → `object-position` biased to the top; the backend's shape limits (1.3:1 to 2.4:1) keep the crop moderate.
- [A Wikipedia-hosted original path (not `/wikipedia/commons/`) would skip the thumbnail rule and load a large file] → The backend resolves images through Commons, so this should not occur; if it does, the `sizes` and eager request still apply and the fallback chain handles failures. Checked in the live task.
- [The preconnect or prefetch wastes a request on a trip with no photo] → Both are small and cached; they carry no user-visible effect.
- [The stock tag is missed by assistive tech] → The tag text is real text, and the alt text also says stock.

## Migration Plan

1. Archive `trip-photo-guidebook-ui` so the hero and credits requirements are in the main spec.
2. Apply `guideagent`'s `destination-area-media`, then run `npm run gen:types` here.
3. Ship the frontend. With the backend route missing or media off, the read fails or returns nothing and the hero behaves as it does today.
4. Rollback: revert the change; no data or config is involved.

## Open Questions

- Whether to cap the hero's wait for the area read (for example 4 s, then show the best available and never swap). It can be added without changing the order or the specs above.
