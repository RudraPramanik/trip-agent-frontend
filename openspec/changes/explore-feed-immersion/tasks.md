## 1. Shell and layout density

- [x] 1.1 Add phone-class bottom nav (Plan `/`, Explore `/explore`, Trips `/trips`) in `components/layout`, guest-enabled and fetch-free; hide at `md+` (or chosen breakpoint) when header already covers those links
- [x] 1.2 Wire bottom nav into the root product shell with safe-area padding so it does not cover primary content
- [x] 1.3 Add a denser Explore `PageFrame` (or density prop) so `/explore` can go feed-first without changing Home/Generate padding defaults

## 2. Category media and tile face

- [x] 2.1 Upgrade `components/category-art` with varied aspect ratios / heights and richer gradients per category (still illustration-only)
- [x] 2.2 Restyle `FeedCard` as media-first scrim tile (name/category overlay); remove on-face “not a photo…” stamp; keep honesty in `alt`
- [x] 2.3 Ensure Preview badge remains visible on preview tiles and failed media falls back to non-photo treatment

## 3. Card detail sheet

- [x] 3.1 Add place detail sheet/dialog opened from tile activation (keyboard-focusable tile button)
- [x] 3.2 Move Plan / Generate (live) and Search on Plan (preview) CTAs into the detail surface; include summary, distance, and honesty line when applicable
- [x] 3.3 Verify no day-edit mutations and preview ids never used as `destination_id` / `place_id`

## 4. Immersive Explore chrome

- [x] 4.1 Refactor `ExplorePage`: empty state keeps prominent search + GPS; with live/preview feed, collapse search/GPS behind “Change place” (or sheet)
- [x] 4.2 Add sticky location header + category chips above the masonry; remove required “Instagram-style…” marketing copy
- [x] 4.3 Add masonry skeleton placeholders while live places are pending; short CSS enter animation on tiles (no new packages)
- [x] 4.4 Keep `LiveFeed` → `usePlaces` and `PreviewFeed` → mock; no `lib/api/explore.ts` or invented nearby HTTP

## 5. Verification

- [x] 5.1 Smoke guest `/explore` (empty, live `?destination=`, GPS preview, denied location) and confirm contracts + immersive layout
- [x] 5.2 Smoke ~375px width: bottom nav works; sheet CTAs usable above nav; no horizontal page scroll
- [x] 5.3 Confirm header Search still does not call destinations HTTP; Explore still uses places barrel only for live cards
- [x] 5.4 Update `docs/app/system.md` snapshot for Explore immersion + bottom nav if the as-built UI section exists
