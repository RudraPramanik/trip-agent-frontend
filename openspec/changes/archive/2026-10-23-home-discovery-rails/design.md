## Context

See proposal.md for why. Home (`app/page.tsx`) is a server page that mounts `DestinationSearch` and `ReadinessCard` inside one dark stage and then ends. Search text lives in `DestinationSearch` client state. A selected place is the `destination` and `place` URL params; the field becomes a chip and is not typeable. `selectHref` already replaces the URL with only those two params. Explore mounts the same search component with `resultPath="/explore"` and must keep a typeable field. There is no `images.remotePatterns` entry in `next.config.ts`. Trip detail already owns Eat and an unavailable Stay, and it has no flights section.

## Goals / Non-Goals

**Goals:**

- Add the three home rails as a feature the home page mounts, with a URL handoff into the existing search field.
- Keep image loading and card content out of the JSON gateway and out of Query.
- Keep Explore’s search behavior unchanged when it does not receive a draft query.

**Non-Goals:**

- A media provider, enrich job, or `next/image` remote allowlist.
- Changing readiness copy, generate, or trip-detail Eat / Stay.

## Decisions

### Rails are a home feature, mounted by the page

**Choice:** Add `features/home-discovery/` (catalog, rail UI, public barrel). `app/page.tsx` renders that barrel after the dark stage, on the normal page background. The page still does not call the gateway, `fetch`, or Query.

**Alternative:** Put the rails inside `features/destinations`. Rejected because the catalog is editorial home content, and destinations would then own photography that Explore must not show.

### Card activation writes `?q=` and nothing else

**Choice:** A card calls `router.replace` with only `q` set to that card’s place name, then scrolls to `#destination-search`. Home reads `q` the same way it already reads `destination` and `place`, and passes it to `DestinationSearch` as a draft query. When `destination` is absent, the search field shows that draft and the existing debounced resolve runs. When a card is activated during a selection, dropping `destination` and `place` is what clears the chip. `selectHref` already omits `q` on the next selection, so choosing a resolve row still yields only `destination` and `place`.

Explore does not pass a draft query, so a stray `q` on `/explore` does not prefill Explore.

**Alternative:** Lift query state in a store shared by both features. Rejected because destination selection is specified to stay in the URL, not a client store, and the features would import each other.

**Alternative:** Have the card navigate straight to `/generate`. Rejected because generate requires a resolved destination id, and the card must not invent one.

### The search field accepts an external draft without fighting later typing

**Choice:** `SearchField` takes an optional draft string. It applies that value when the draft changes, including the first render, and then leaves keystrokes alone until the draft changes again. `DestinationSearch` passes the draft only while no destination is selected. Selecting a destination still clears local query state.

### Photographs are curated `<img>` URLs, not optimized remote images

**Choice:** The catalog is a fixed list in the feature module: four cards per rail. Each card has a section, place name (at least two characters, city-scale so resolve is meaningful), one line, image URL, credit, and alt text equal to the place name. The UI uses a native image element (`loading="lazy"`, explicit width and height). No `fetch` of the image bytes, no new env var, no change to `next.config.ts`.

Place names are chosen during implementation from cities a guest can type into resolve. The spec does not fix the city list.

**Alternative:** `next/image` with a Commons remote pattern. Rejected because it adds optimizer config and a new host allowlist for a static editorial set.

**Alternative:** Self-hosted files in `public/`. Acceptable later if a Commons URL fails the image-failure scenario; the first pass uses the catalog URL so credit and source stay next to the card.

### The rail scrolls inside itself

**Choice:** Each row is `overflow-x-auto` with fixed-width cards. The page section uses `min-w-0` and does not set a min-width larger than the viewport. Headings stay in normal document flow so a 375px page does not scroll sideways. Cards are `button` elements so they are keyboard operable.

## Risks / Trade-offs

- [Risk] Commons hotlink returns 403 or a broken thumbnail. → The card keeps the place name and credit. Implementation checks each catalog URL in the browser and replaces a dead URL in the catalog before the rails are called done.
- [Risk] Visitors treat Stay or Flights as live inventory. → Cards have no price, rating, availability, or outbound vendor link. The one line is a planning prompt, not a fare or a room.
- [Risk] A draft `q` and a selected `destination` both sit on the URL. → Card activation writes `q` alone. Selection writes `destination` and `place` alone. The field uses the draft only when no destination id is present.
- [Risk] Prefill during a resolve 429 leaves the field disabled. → The existing short disable still applies. The draft remains in the field for when input is enabled again. The card does not add a second request path.
- [Risk] Explore and home share `DestinationSearch`. → Draft is an optional home-only prop. Explore’s call site stays as it is.

## Migration Plan

Frontend-only. Shipping is the home page mount plus the search draft prop. Rollback is reverting those files; no data migration and no API change.

## Open Questions

None. The exact four cities per rail are an implementation choice inside the catalog rules above.
