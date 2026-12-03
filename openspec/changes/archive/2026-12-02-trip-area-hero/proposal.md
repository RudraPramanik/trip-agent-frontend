## Why

The trip hero is a gradient for most trips, because it borrows the photo of the first stop that has one and few stops have a photo. The backend change `destination-area-media` adds one credited photo of the destination's city or area. The frontend needs to read it and use it as the hero, with a carefully ordered fallback, a good loading experience, and honest labels. The current `trips` spec says the hero "MUST NOT use a destination stock image", so that rule has to be changed on purpose, not worked around.

Images are not stored in our database or vector index. The API returns a URL and a credit line, and the browser downloads the bytes from the provider's CDN. This change keeps that.

## What Changes

- Read the new `GET /api/v1/destinations/{destination_id}/media` for the trip's `destination_id`, through `lib/api` with the generated type, as a quiet, cached, optional read.
- Choose the hero in this order: area photo from Wikimedia Commons, then the first routed stop's photo, then an area stock photo, then the category gradient. A lower choice is never shown and then swapped for a higher one.
- Rework the hero visuals: the gradient is always the base layer, a soft shimmer shows while photos are pending, the photo cross-fades over it, a bottom scrim keeps the caption readable, and the caption is the area name (or the stop name for a stop photo) with the credit. Motion is off with reduced-motion.
- Label stock photos: a visible "Stock photo" tag on the hero, alt text that says stock, and no claim that it shows a specific place.
- Load the hero well: keep `next/image` with the existing Wikimedia thumbnail loader and `unoptimized` (no Next optimizer, no `remotePatterns`), request the hero eagerly with `fetchPriority="high"` (not the deprecated `priority`), keep an accurate `sizes`, preconnect to `upload.wikimedia.org` when the trip page mounts, and prefetch the area read when the destination is already known.
- Change the `trips` spec: rename and widen the hero requirement, extend the credits requirement for stock photos, and add requirements for the area read, stock labelling, and hero loading continuity.
- Update `docs/feature_ui.md` §5.1 to match.

### Non-goals

- No backend change, no new endpoint, no new field. The `destination-area-media` change in `guideagent` supplies the route, and `PlaceMediaOut` keeps its four fields.
- No Next.js image optimizer, `remotePatterns`, or proxying image bytes through our API.
- No blurred low-quality placeholder from a second download. The gradient base layer is the placeholder.
- No change to stop thumbnails, the stay block, the explore feed, home rails, the map, or the narrative rules.
- No gallery or lightbox, no photo on the trips list, no link-back field for stock credits.

### AGENTS.md constraints that apply

- HTTP only through `lib/api`, with `AbortSignal`, and types generated from OpenAPI (`npm run gen:types`); no invented endpoint or field.
- Feature code stays in `features/trips`; the client is a thin `lib/api` function plus a hook.
- Provider text renders as plain text only.
- Pure helpers are tested with `node --test`; no new test package.

### Prerequisites to flag

- The backend change `destination-area-media` must be applied and the OpenAPI types regenerated before this change is applied. Until the route exists the area read fails quietly and the hero keeps today's behavior.
- `trip-photo-guidebook-ui` is fully done but not archived, so its hero requirement is not yet in `openspec/specs/trips/spec.md`. Archive it first; this change's rename and modify deltas target that requirement and `openspec validate` fails until it is in the main spec.
- Pexels stock photos only appear when the backend turns them on (key, source token, allowed host). With them off, the stock path never triggers.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `trips`: the hero requirement is renamed and widened to area photo, stop photo, stock photo, or gradient with a fixed order; the credits requirement covers stock labelling; new requirements cover the quiet destination media read, stock labelling, and hero loading continuity.

## Impact

- **Code:** `lib/api/destinations.ts` (new function and type), `features/trips/use-destination-media.ts` (new), `features/trips/trip-guidebook.ts` (hero choice, stock helper, alt text), `features/trips/trip-hero.tsx`, `features/trips/media-image.tsx` (stock tag, area heading), `features/trips/trip-detail.tsx` (wiring, preconnect), and where the generate flow already holds the destination id, one prefetch call.
- **Types:** `npm run gen:types` after the backend route exists; the only expected diff is the new route and schema.
- **Config and dependencies:** no `next.config.ts`, `package.json`, or env change.
- **Tests:** `node --test` for the hero choice order, the no-swap rule, the stock helper, and the alt text.
- **Docs:** `docs/feature_ui.md` §5.1.
- **Unchanged:** stop slots and their loader, the map, selection, edits, and every other capability.
