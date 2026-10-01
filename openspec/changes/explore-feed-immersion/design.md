## Context

See proposal.md for motivation. Explore Nearby already ships under `features/explore` with live `usePlaces` + labeled preview mock, CSS `columns` masonry, and `FeedCard` gradient panels. Product chrome (`SessionHeader`, `PageFrame`, travel tokens) exists from `modern-product-ui-and-explore-nearby`. Wire rules are unchanged: no nearby API, no `PlaceOut` image URLs, honesty over fake venue photos.

## Goals / Non-Goals

**Goals:**

- Make `/explore` feel Instagram-like through **composition** (chrome, density, media tiles, sheet actions, motion)—not through new APIs or social features.
- Keep all existing live / preview / GPS / no-mutate-trip contracts green.
- Add phone bottom nav so immersive Explore stays reachable without fighting a crowded header.

**Non-Goals:**

- Backend nearby/radius, reverse geocode, or place photo fields.
- Home / Generate / Trip deep visual redesign (follow-up).
- New npm packages for infinite scroll or IG clones.
- Likes, follows, stories, add-to-trip from Explore.

## Decisions

### 1. Composition-only immersion (Path A), with richer category art (Path B lite)

**Choice:** Restyle existing explore feature; upgrade `categoryArt` (variable heights / aspect ratios, stronger gradients). No stock photo CDN claiming venue identity.

**Alternatives:** Real venue photos (needs BE) — deferred. Skip art upgrade — weaker IG energy.

### 2. Collapsible place picker, not permanent search hero

**Choice:** When `destination` is set or preview feed is showing, destination search + GPS live in a sheet or “Change place” control. Empty state still shows search + location CTAs prominently.

**Alternatives:** Keep always-visible search card — rejected (blocks immersion).

### 3. Card → Sheet for CTAs

**Choice:** Tile shows media + name/category overlay (scrim). Tap opens existing shadcn `Sheet` (or `Dialog` on wide) with summary, distance, Plan / Generate (live) or Search on Plan (preview). Keyboard: tile is a button; sheet traps focus.

**Alternatives:** Keep twin buttons on every card — rejected. Long-press menus — worse a11y.

### 4. Honesty off the tile face

**Choice:** `alt` text + one-line note in the detail sheet. Remove the visible “not a photo…” stamp from every tile.

**Alternatives:** Keep stamped caption — honest but kills immersion.

### 5. Motion without new libraries

**Choice:** CSS / existing `tw-animate-css` for skeleton pulse and short opacity/translate on tile enter (150–250ms). No Lottie, no Framer unless already in tree.

**Alternatives:** Framer Motion package — out of scope (no new packages without need).

### 6. Bottom nav in shell, not explore-only

**Choice:** Add a layout-level bottom nav (≈`<md`) in `components/layout` composed with header destinations; Explore does not own global nav. Header remains on all breakpoints; bottom nav is additive on narrow.

**Alternatives:** Explore-only sticky footer — inconsistent. Hide header on Explore mobile — hurts Login/session chip.

### 7. Explore `PageFrame` density

**Choice:** Explore route uses a denser frame (less vertical padding / full-bleed feed width within `max-w-6xl` or slightly wider). Do not fork the entire design system.

**Alternatives:** Separate Explore layout root — heavier than needed.

### 8. Data path unchanged

**Choice:** Keep `LiveFeed` → `usePlaces`; `PreviewFeed` → mock catalog; geolocation explicit-request only. Adapter/provider pattern stays in-feature; still no `lib/api/explore.ts`.

## Risks / Trade-offs

- **[Risk] Illustration-only media still feels “fake IG”** → Mitigation: varied aspect ratios + scrims + density; copy never claims venue photos; document BE photo follow-up.
- **[Risk] Sheet + bottom nav + header chrome collision on small screens** → Mitigation: sheet height capped; bottom nav `safe-area`; primary actions inside sheet above nav.
- **[Risk] Removing face disclaimer looks like lying** → Mitigation: `alt` + sheet honesty line; Preview badge stays on preview tiles.
- **[Trade-off] Bottom nav adds chrome everywhere on phone** → Accepted; Explore immersion needs sticky Plan/Explore/Trips; header can become more compact later.
- **[Risk] In-flight F6 / verify changes** → Mitigation: do not rewrite `lib/api/places.ts`; consume places barrel only.

## Migration Plan

1. Ship UI-only behind normal deploy; no API or env changes.
2. Rollback: revert explore feature + layout bottom nav + category-art tweaks; contracts unchanged.
3. No data migration. Preview mock ids remain namespaced / non-API.

## Open Questions

- Exact breakpoint for bottom nav (`md` vs `lg`) — implementer picks one Tailwind breakpoint and keeps scenarios at ~375px green.
- Whether wide desktop uses `Dialog` vs side `Sheet` for card detail — either satisfies the spec.
