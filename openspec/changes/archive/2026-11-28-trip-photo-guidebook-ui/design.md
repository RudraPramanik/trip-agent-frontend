## Context

See proposal.md for why. Current state:

- `GET /api/v1/trips/{id}/media` returns `{place_id, items[{url, source, attribution, fetched_at}]}` per routed stop. The database stores only that JSON (a URL and a credit). Nothing in the database or vector index holds image bytes, and the API never serves them. The browser fetches each image from the provider CDN.
- `features/trips/stop-media.tsx` renders a plain `<img src={item.url}>` and returns `null` when there is no usable photo. `chooseStopMedia` in `features/trips/trip-guidebook.ts` already picks the first item with a URL and an attribution.
- The Wikimedia provider returns the **original** file URL, with `?utm_*` tracking parameters. Measured on three real files: original 654 KB and 295 KB, the same 654 KB file at 500px is 56 KB and at 960px is 170 KB. A request for a 640px thumbnail returns HTTP 400, and rapid repeated requests return 429.
- Wikimedia's published policy: direct thumbnail requests are served only at standard widths (20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840). Browser hotlinking is allowed.
- Next.js 16.2.6 (`node_modules/next/dist/docs`): `priority` is deprecated in favour of `preload`; the built-in optimizer needs `images.remotePatterns` and `images.qualities`; a `loader` prop requires a Client Component; remote images need an explicit size or `fill`.
- `next.config.ts` has no `images` block and no CSP headers. `home-discovery` already uses native `<img>` with Commons thumbnails for the same reason (no remote optimizer allowlist).
- `components/category-art.tsx` gives each category a gradient, an icon, and an honesty label. Tests run with `node --test` and no extra package (Node 23 strips types).

## Goals / Non-Goals

**Goals:**

- Right-sized images straight from the provider, with no server cost and no allowlist to maintain.
- A trip list and hero that never change size when photos arrive.
- One graceful fallback chain: thumbnail, original once, category tile.
- Pure, unit-tested helpers for width choice, URL rewrite, URL guard, and hero choice.

**Non-Goals:**

- Anything that changes the API contract, the backend providers, or their matching quality.
- A gallery, lightbox, or image zoom.

## Decisions

### 1. The browser loads image bytes from the provider; the API only returns metadata

The media DTO stays `{url, source, attribution, fetched_at}`. The client never asks our API for bytes and never requests an image through the API origin.

**Alternatives:** store bytes in Postgres or Qdrant (rejected: bloats the database, loses CDN caching, and licensing credit still has to travel with the file); proxy images through the API (rejected: backend bandwidth and cost for no gain, and a new endpoint the contract does not define).

### 2. `next/image` with a custom loader that snaps to Wikimedia thumbnail steps

Use `next/image` with `fill` and a per-instance `loader`. For `upload.wikimedia.org/wikipedia/commons/<a>/<ab>/<File>` (not already `/thumb/`) the loader returns `.../commons/thumb/<a>/<ab>/<File>/<W>px-<File>` where `W` is the smallest of 250, 330, 500, 960, 1280, 1920 that is at least the width Next asks for. The `?utm_*` query is dropped. Any other URL, or a file type without a raster thumbnail rule (SVG, TIFF, PDF, video), is returned unchanged. The `quality` argument is ignored because Wikimedia's thumbnailer has no quality control.

The loader is a pure function in `lib/media/` so `node --test` can cover the width table and the rewrite. The component that passes it is a Client Component (a loader function cannot cross the server boundary), which `trip-detail` already is.

For a non-Wikimedia host the component renders with `unoptimized` and does not pass the loader. That avoids Next's development warning about a loader that ignores width, and it means no `srcset` is invented for a URL we cannot resize.

**Alternatives:**

- Built-in optimizer with `remotePatterns` (rejected): the Next server would fetch the original (up to the 50 MB default `maximumResponseBody`) from one IP address, which is exactly the traffic pattern that returned 429 in testing. It also adds an allowlist to maintain, `qualities` config, and optimizer quota on a hosted plan, and the first view of every photo pays a large server-side download.
- Plain `<img>` with a hand-built `srcset` (rejected): re-implements what `next/image` already does for `sizes`, lazy loading, `fill`, and decoding.
- Ask the backend for `thumburl` via the MediaWiki `iiurlwidth` parameter (best long term, sibling backend change). The loader leaves `/thumb/` URLs alone, so it works unchanged when that lands.

### 3. A fixed-size media slot on every routed stop

Each stop card is a row: media slot on the left, text on the right. The slot is 120×90 CSS px on mobile and 160×120 from the `sm` breakpoint (4:3), so the card height is set by the slot and the text, never by the media result. The slot has three states: shimmer (media pending), image, and category tile. The tile reuses `categoryArt` (gradient, icon) with its honesty label. `TripPlaceOut` carries no `category`, so the tile (and the hero banner) pass the stop name to `categoryArt` as a keyword hint; names that match nothing get the default gradient and icon.

The caption is an overlay inside the slot on a bottom scrim: line one is the source label, line two is the credit, cut to one line. The full text is in a visually hidden node and the `title` attribute. Because the caption lives inside the slot, a photo arriving cannot change the card height.

**Alternatives:** a full-width 16:10 image above the text (rejected: most stops have no usable photo, so either most cards show a tall gradient block or the list jumps when photos arrive); a gradient only on failed images (rejected: not what the existing spec promises and still shifts layout).

### 4. Hero chosen from stop photos, never from stock

A pure helper walks the routed stops in day then stop order and returns the first usable media item with its stop name. The hero is fixed at 16:9 on mobile and 21:9 from `sm`, rounded, with a bottom scrim holding the stop name and the same two-line credit. With no usable photo, while pending, or on failure, it renders a gradient banner from the first routed stop's category, with no caption. It sits above the existing header, so the header and its actions are untouched.

The hero image uses `loading="eager"` and `fetchPriority="high"`. It does not use `preload`: the URL is only known after a client-side query, so there is no `<head>` to put a preload link in at render time. `sizes` is `(min-width: 1024px) 45vw, 100vw`.

**Alternatives:** a destination stock image (rejected: contradicts the honesty rule and the spec); the hero inside the header (rejected: needs a restructure of a block that is out of scope).

### 5. Fallback chain keyed by URL, no effect-driven state

A small state machine per image: `thumb`, then `original`, then `tile`. The component is keyed by the item URL, so a new URL starts at `thumb` without a reset effect. `onError` advances one step. Fade-in is an opacity transition (about 200 ms, `motion-safe`) driven by `onLoad` over the shimmer or tile, so there is no blur placeholder to generate for a remote image.

### 6. The URL guard lives in the existing pure helper

`chooseStopMedia` gains the `https` and no-credentials check, next to its existing attribution check, and the hero helper reuses it. The backend already enforces a host allowlist; the frontend check is a second layer, not a replacement. Source labels live in the same module.

### 7. Honest alt and caption text

Alt text reads "Image from {source label} related to {stop name}". The caption is the source label plus the credit as plain text, never HTML. Photos set `referrerPolicy="no-referrer"` so a trip page path is not sent to the provider.

### 8. The media query is a quiet, cached enhancement

`useTripMedia` keeps its single retry and gains `staleTime` (5 minutes) and `refetchOnWindowFocus: false`. The slot treats `isPending` as shimmer and any error as an empty list. There is no toast: photos are decoration, and the existing guidance still requires the day list to stay usable.

### 9. Where the code goes

`lib/media/wikimedia-thumb.ts` (pure width, rewrite, and classify), `features/trips/trip-guidebook.ts` (choose, guard, labels, hero), `features/trips/media-image.tsx` (the `next/image` wrapper and chain), `features/trips/stop-media.tsx` (slot), `features/trips/trip-hero.tsx` (hero), wired in `trip-detail.tsx`. `app/` is not touched. `next.config.ts` and `package.json` are not touched.

## Risks / Trade-offs

- [Thumbnail URL layout is a convention, not a documented API] → the original is requested once on failure, the loader is unit-tested against real URL shapes, and it passes `/thumb/` URLs through so a backend-provided thumbnail URL works unchanged.
- [Wikimedia returns 429 under heavy repeated requests] → traffic comes from each visitor's browser, thumbnails are CDN-cached, only standard widths are requested, and a double failure ends in the category tile.
- [A matched photo may be the wrong place] → the frontend cannot know. It labels the source and credit and avoids exact-venue alt text. Matching accuracy is the sibling backend change.
- [First view of a new trip waits on slow backend resolution (about 30 seconds measured for 18 stops, client timeout 20 seconds)] → shimmer, then tiles; the one retry picks up places the backend already cached. A backend pre-enrichment change removes the wait.
- [Original-file fallback can be several MB] → it happens once per image, lazily, and only after the thumbnail failed.
- [A future CSP would block provider images] → `next.config.ts` has none today; any later `img-src` must include `upload.wikimedia.org`.

## Migration Plan

Frontend only. Ship any time; with `MEDIA_ENRICH_ENABLED` off the page shows category tiles and a gradient hero, and nothing breaks. To see photos locally, turn the backend flag on. Rollback is a revert: the old text-only cards return. No env var, no config change, no generated-type change.

## Open Questions

- Exact slot and hero dimensions and caption type size may be tuned visually during apply, as long as they stay constant across media states.
