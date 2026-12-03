## 1. Prerequisites

- [x] 1.1 Archive `trip-photo-guidebook-ui` so its hero and credits requirements are in `openspec/specs/trips/spec.md`, then run `openspec validate trip-area-hero --strict` and confirm it passes.
- [x] 1.2 Confirm the backend change `destination-area-media` is applied and the API is running with the route. Run `npm run gen:types` and confirm the diff is only the new route and the `pexels` source value; `DestinationMediaOut` (or the generated equivalent) now exists.

## 2. Data layer

- [x] 2.1 Add `getDestinationMedia(destinationId, signal)` and the `DestinationMediaOut` type export to `lib/api/destinations.ts`, using `getJson` with `parse: "api"` and the generated type. No hand-written wire type.
- [x] 2.2 Add `features/trips/use-destination-media.ts`: key `["destinations", id, "media"]`, enabled only with an id, `retry: 1`, 30-minute `staleTime`, no refetch on focus, signal passed through.

## 3. Hero choice and labels (pure helpers, `trip-guidebook.ts`)

- [x] 3.1 Add `isStockSource(source)` (true for `pexels`) and extend `photoAlt` with a stock case and the area wording. Keep `sourceLabel("pexels")` null.
- [x] 3.2 Make `chooseStopMedia` ignore stock items so a stop slot never shows one.
- [x] 3.3 Replace `chooseHeroMedia` use with `chooseHero({ area, stops, areaSettled, stopsSettled })` returning area, stop, stock, pending, or none, with the order and no-swap rule from the spec.
- [x] 3.4 Add `node --test` cases: area beats stop; stop when area is empty; real stop beats area stock; stock when nothing else; pending while the area read is pending even if a stop photo is ready; area photo returned without waiting for the stop read; error counts as settled; stock slot guard; alt text for area, stop, and stock; credit with markup stays text.

## 4. Hero UI

- [x] 4.1 Rework `trip-hero.tsx`: gradient as the base layer always, shimmer while pending (motion-safe), photo layer, accept the new choice shape, and keep the fixed 16:9 and 21:9 box.
- [x] 4.2 Update `media-image.tsx` for the hero: heading from the choice (area name or stop name), `object-position` 50% 40%, fade-in under `motion-safe`, the bottom scrim, and a "Stock photo" tag shown only for stock items and only once the photo has loaded.
- [x] 4.3 Wire `trip-detail.tsx`: call `useDestinationMedia(trip.destination_id)` beside `useTripMedia`, compute settled flags (success or error), pass the choice to `TripHero`, and call `preconnect("https://upload.wikimedia.org")` from `react-dom` once on mount.
- [x] 4.4 Where the generate flow already holds the destination id, call `queryClient.prefetchQuery` with the same key and function. If the id is not already there, skip this task and note why; do not rework the flow.
- [x] 4.5 Confirm no other caller of the old hero helper remains, and that the hero image request stays eager with `fetchPriority="high"` and the accurate `sizes`.

## 5. Verify

- [x] 5.1 Run `npm run lint`, `npx tsc --noEmit` (there is no typecheck script), the existing `node --test` command for `features/trips/trip-guidebook.test.ts`, and `npm run build`.
- [ ] 5.2 With backend and frontend running and media enabled, open a trip to a destination with an area photo. Confirm: the hero shows the area photo with the area name and credit; the hero box does not change size when the photo arrives (no layout shift); the request is for a standard Wikimedia thumbnail width; the connection to `upload.wikimedia.org` is opened early; the area read is made once and a second trip to the same destination does not repeat it.
- [ ] 5.3 Check the fallbacks in the browser: a destination with no area photo shows the first stop photo, then the gradient; block the area route and confirm no toast or error text appears and the hero falls through; with reduced motion on, confirm no shimmer or fade.
- [ ] 5.4 If a Pexels key is set on the backend, confirm the "Stock photo" tag, the stock alt text, and that a stop photo wins over stock. If it is not set, note that this path was verified by the unit tests only.
- [ ] 5.5 Check caption legibility on a bright photo at a phone width and at a wide width.

## 6. Docs

- [x] 6.1 Update `docs/feature_ui.md` §5.1: the hero order, the stock label, the area read, and the loading choices (eager plus high fetch priority, preconnect, no Next optimizer).
