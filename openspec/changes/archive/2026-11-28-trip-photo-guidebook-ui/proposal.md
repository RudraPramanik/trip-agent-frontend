## Why

Trip stops look like plain text. `StopMedia` renders nothing when a stop has no credited photo, so the "gradient" the `trips` spec promises never appears. When a photo does exist, the page loads it as a raw `<img>` pointing at the provider's original file. A sample Wikimedia original is 654 KB, while the same file at Wikimedia's 500px thumbnail is 56 KB. There is also no reserved space (the list jumps when photos arrive), no loading state, and alt text that says "Photo of {venue}" even though a provider match is not verified.

The images are not stored in our database or vector index. The API returns only a URL and a credit line per place (`GET /api/v1/trips/{id}/media`), and the browser downloads the image bytes straight from the provider CDN. This change makes that browser-side loading fast, stable, and good-looking, and keeps it honest.

## What Changes

- Add a small image primitive for trips built on `next/image` with a **custom loader**. For `upload.wikimedia.org` originals it requests Wikimedia's own thumbnail at the smallest standard width that covers the requested size (20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840). Any other URL passes through unchanged. The Next.js built-in optimizer and `images.remotePatterns` are not used.
- Give every routed stop card a **fixed-size thumbnail slot** that is always present. It shows a shimmer while the media read is pending, then the credited photo (fades in), or the category tile (gradient and icon) when there is no usable photo. The slot never changes size, so the list does not shift.
- Add a **trip hero** at the top of the itinerary. It uses the first routed stop (day order) that has a credited photo, captioned with that stop's name and credit, and falls back to a category gradient banner with no photo claim.
- Show a caption with the **source label and credit** (for example "Wikimedia Commons · Jane Doe") as plain text, and replace "Photo of {venue}" alt text with wording that does not claim the picture is that exact venue.
- Image load failure falls back once from the thumbnail URL to the original URL, then to the category tile.
- The trip media query becomes a quiet enhancement: it has a stale time, no error toast, and a failed read leaves category tiles.
- Update `docs/feature_ui.md` imagery lines that still say `PlaceOut` has no image URL.

## Capabilities

### New Capabilities

- None.

### Modified Capabilities

- `trips`: The routed-stop photo requirement changes from "photo or no render" to "photo or category tile in a fixed slot". New requirements cover the trip hero, the image loader and its fallback chain, reserved loading space, and honest captions and alt text.

## Impact

- **Code:** `features/trips/stop-media.tsx` (replaced by a slot component), `features/trips/trip-detail.tsx`, `features/trips/trip-guidebook.ts`, `features/trips/use-trip-media.ts`, a new pure loader under `lib/media/`, and `components/category-art.tsx` (reused, not changed).
- **API and types:** None. The `PlaceMediaOut` shape (`url`, `source`, `attribution`, `fetched_at`) is unchanged and no field is invented. No `gen:types` change.
- **Config and dependencies:** No `next.config.ts` change, no `package.json` change, no new env var.
- **Tests:** `node --test` for the loader, the URL guard, and the hero and slot choice helpers.
- **Depends on:** nothing new in the backend. With `MEDIA_ENRICH_ENABLED` off, the page shows category tiles and a gradient hero. Real photos need that flag on.
- **Unchanged:** stays block (the contract has no stay photos), explore feed, home discovery rails, map, selection, day edits, narrative markdown rules.

## Non-goals

- Backend matching accuracy, `Category:` Commons tags, provider order, cache poisoning, and pre-enrichment. Those are a sibling `guideagent` change. The frontend cannot detect a wrong match, so it labels the source and credit instead of claiming accuracy.
- The Next.js built-in image optimizer, `remotePatterns`, or proxying image bytes through our API.
- Stay photos, explore-feed photos, home discovery rails, lightbox or gallery, PDF export, satellite map toggle.
