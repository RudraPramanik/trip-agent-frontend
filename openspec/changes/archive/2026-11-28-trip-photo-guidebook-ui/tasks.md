## 1. Pure helpers (no UI yet)

- [x] 1.1 Add `lib/media/wikimedia-thumb.ts` with: `classify(url)` (Wikimedia Commons original, Wikimedia thumbnail, or other), `thumbWidthFor(requestedWidth)` returning the smallest of 250, 330, 500, 960, 1280, 1920 that covers it (capped at 1920), and `wikimediaLoader({ src, width })` that rewrites an original to `/thumb/<a>/<ab>/<File>/<W>px-<File>`, drops the query string, and returns every other URL (other hosts, `/thumb/` URLs, SVG/TIFF/PDF/video files) unchanged. Ignore `quality`.
- [x] 1.2 Extend `features/trips/trip-guidebook.ts`: add the `https`-and-no-credentials check to `chooseStopMedia`, add `sourceLabel(source)` (`wikimedia` to "Wikimedia Commons", `osm` to "OpenStreetMap", `opentripmap` to "OpenTripMap", else no label), add `photoAlt(sourceLabel, stopName)` ("Image from {label} related to {name}"), and add `chooseHeroMedia(routedStopsInOrder, mediaByPlace)` returning the first usable item with its stop name, or none.
- [x] 1.3 Add `node --test` cases: width table edges (1, 250, 251, 330, 331, 500, 960, 1920, 4000), the real URL shapes seen in testing (`Asad_gate.jpg?utm_...`, a percent-encoded `%2C` file name, a Bengali percent-encoded name), already-thumbnail and other-host passthrough, `.svg` and `.tif` passthrough, never a width outside the allowed list, `http` and credentialed URLs rejected, blank attribution rejected, source labels, alt text without an exact-venue claim, hero order across days.
- [x] 1.4 Run `node --test lib/media/wikimedia-thumb.test.ts features/trips/trip-guidebook.test.ts features/trips/trip-selection.test.ts` and confirm all pass.

## 2. Image primitive

- [x] 2.1 Add `features/trips/media-image.tsx` (Client Component): `next/image` with `fill`, the `sizes` the caller passes, `decoding="async"`, `referrerPolicy="no-referrer"`, and `loader={wikimediaLoader}` for Wikimedia originals or `unoptimized` with no loader for any other host. Do not use `priority`; accept `eager` for the hero as `loading="eager"` plus `fetchPriority="high"`.
- [x] 2.2 Implement the fallback chain `thumb`, `original`, `tile` with `onError`, keyed by the item URL so a new URL restarts at `thumb` without a reset effect. The original step renders with `unoptimized` and the raw URL.
- [x] 2.3 Fade the image in over the placeholder or tile with a short opacity transition driven by `onLoad`, with a `motion-safe` guard.
- [x] 2.4 Render the two-line caption overlay (source label, then credit cut to one line) on a bottom scrim, with the full text in a visually hidden node and a `title`. Render credit text as React text only.

## 3. Stop slot

- [x] 3.1 Replace the body of `features/trips/stop-media.tsx` with a fixed-size slot (120x90 mobile, 160x120 from `sm`, 4:3) that shows the shimmer while media is pending, the image with caption when `chooseStopMedia` returns a photo, and the category tile otherwise. Reuse `categoryArt` for gradient, icon, and the "category illustration, not a photograph of this venue" label.
- [x] 3.2 Rework the stop card in `features/trips/trip-detail.tsx` into a row (slot left, text right) so the card height is set by the slot and the text and not by the media result. Keep the existing selection, `id`, scroll, and click behavior unchanged. Do not look up media for `suggested` or `removed` rows.
- [x] 3.3 Pass "pending" to the slot from the media query and treat any error as an empty list.

## 4. Trip hero

- [x] 4.1 Add `features/trips/trip-hero.tsx` with a 16:9 (mobile) and 21:9 (`sm` and up) rounded area. With a hero item it shows the image, the stop name, and the credit on a scrim. Otherwise, and while pending, and after an image failure, it shows a gradient banner from the first routed stop's category with no caption.
- [x] 4.2 Mount the hero above the existing header in `trip-detail.tsx`. Pass `sizes="(min-width: 1024px) 45vw, 100vw"` and `eager` loading. Do not change the header, actions, map, or day edit controls.

## 5. Media query

- [x] 5.1 In `features/trips/use-trip-media.ts` add a 5 minute `staleTime` and `refetchOnWindowFocus: false`. Keep `retry: 1`. Do not add a toast or an error panel for a failed read.

## 6. Docs

- [x] 6.1 Update `docs/feature_ui.md` section 5.1 imagery lines (they still say `PlaceOut` has no image URL) to describe the media read, the category tile, and the credit caption.
- [x] 6.2 Update `docs/app/system.md` media notes to describe the thumbnail loader and the fallback chain, and note that `next.config.ts` has no `images` block and that a future CSP must allow `upload.wikimedia.org` in `img-src`.

## 7. Proof

- [x] 7.1 Run `npx tsc --noEmit` and `npm run lint` and confirm both are clean. (Done: `tsc` is clean and every file this change touches lints clean. `npm run lint` still reports errors in 12 unrelated files that were already failing, for example `trip-map.tsx`; they are out of scope here.)
- [x] 7.2 In the browser with the backend flag `MEDIA_ENRICH_ENABLED` on: open a trip. Confirm the shimmer slots appear first, then photos or category tiles replace them with no card height change; the hero shows the first credited stop photo or the banner; the network panel shows Wikimedia requests at 250, 330, 500, 960, 1280, or 1920 px thumbnails and none for an original file; scrolling far down defers the images below; and credits read "Wikimedia Commons · {credit}".
- [x] 7.3 Break it on purpose: block `upload.wikimedia.org` and confirm tiles and the banner stay; return an empty media list and confirm tiles; turn the backend flag off and confirm tiles, a banner hero, no error message, and a usable trip.
- [x] 7.4 Confirm no changes to `next.config.ts`, `package.json`, `types/generated/api.d.ts`, or any file under `app/`.
