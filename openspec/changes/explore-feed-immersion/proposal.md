## Why

Explore already works (live places catalog + labeled GPS preview), but it still reads like a form-first product page: long explainer copy, bordered search card, and gradient tiles with on-card honesty captions. Guests expect an Instagram-like discovery surface—immersive, media-first, thumb-stopping—without inventing a nearby API or venue photos the wire contract does not provide.

## What Changes

- Restyle `/explore` into a **composition-first Instagram-energy feed**: denser masonry, image-dominant tiles, sticky location + category chrome, reduced marketing copy.
- Move destination search and GPS onboarding out of the permanent hero (collapsed / sheet / “Change place”) so the feed can dominate when content exists.
- Upgrade category illustration packs (variable aspect ratios, richer gradients) while keeping honesty in `alt` / detail sheet—not stamped on every tile face.
- Replace twin Plan/Generate buttons on every card with **tap card → detail sheet** (summary, distance, primary CTAs).
- Add short enter/skeleton motion for feed tiles; masonry skeleton while places load.
- Optional narrow-viewport **bottom tabs** for Plan / Explore / Trips if the immersive feed needs a persistent mobile shell (no new routes).
- **FE only.** No new HTTP modules, no nearby/radius/reverse-geocode paths, no place image URLs invented on `PlaceOut`, no likes/follows/stories, no add-to-trip from Explore.

## Capabilities

### New Capabilities

<!-- None — immersion extends existing explore + shell product behavior. -->

### Modified Capabilities

- `explore-nearby`: Immersive feed chrome, media-first cards, detail sheet actions, stronger category art with honesty off the tile face; preserve live/preview/GPS contracts.
- `product-ui`: Allow Explore to use a denser / full-bleed layout treatment than Plan/Generate while keeping shared tokens and modular page mounts.
- `session-shell`: Optional mobile bottom nav for Plan / Explore / Trips so immersive Explore stays reachable without competing header chrome on small viewports.

## Impact

- **Code:** `features/explore/*`, `components/category-art` (or equivalent), possibly `components/layout/*`, `features/auth/session-header.tsx`, `app/explore/page.tsx`, light `globals.css` token tweaks.
- **APIs:** None. Live feed stays `GET /api/v1/places?destination_id=` via places barrel; preview stays in-feature mock.
- **Dependencies:** No new packages (no IG-clone kits, no infinite-scroll libraries).
- **Out of scope:** Backend nearby API, real venue photos, Home/Generate/Trip deep redesign (follow-up), social mechanics, chat planner shell.
