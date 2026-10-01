## ADDED Requirements

### Requirement: Explore feed is immersive and media-first

When a live or preview feed has cards to show, `/explore` MUST present a photo-forward masonry (or equivalent card grid) as the primary surface. Destination search and geolocation onboarding MUST NOT permanently occupy a large bordered hero above the feed; they MUST be available through a compact control (for example “Change place”, a sheet, or collapsed panel). Marketing copy that describes the feed as “Instagram-style” MUST NOT be required on the page. Category filter chips and a short location header (destination-anchored, “Near you” for preview, or pick-a-place when empty) MUST remain reachable. Loading MUST show a non-blocking skeleton or equivalent placeholder for the masonry, not only a single text line. The system MUST NOT invent nearby HTTP, place photos on `PlaceOut`, or infinite scroll of fabricated items.

#### Scenario: Feed dominates when places exist

- **WHEN** a visitor opens `/explore?destination=` with a known destination and places return non-empty `items`
- **THEN** the place masonry (or card grid) is the dominant viewport content and destination search is not locked as a full bordered hero above the feed

#### Scenario: Search remains reachable without a permanent hero

- **WHEN** a visitor has a live destination selected on Explore
- **THEN** they can still open destination search (compact control or sheet) and change `?destination=` through the existing destinations barrel contract

#### Scenario: Loading uses feed skeletons

- **WHEN** the live places query is pending and no places data is available yet
- **THEN** the UI shows masonry/card skeletons (or equivalent placeholders) rather than only a single “Loading…” text line

### Requirement: Place cards open a detail sheet for actions

A feed card MUST be activatable to open a detail surface (sheet, dialog, or equivalent) that shows at least the place name and category when present, and MAY show summary and distance. Plan / Generate (or preview “Search on Plan”) CTAs MUST live primarily on that detail surface, not as a permanent twin-button row on every tile face. Live cards MUST still navigate only with the real `destination_id`; preview cards MUST still not use fake uuids. Explore MUST still not call trip day-edit endpoints.

#### Scenario: Tap opens detail with plan actions

- **WHEN** a visitor activates a live place card in the feed
- **THEN** a detail surface opens with the place name and a way to navigate to home or generate using that place’s real `destination_id`, and no day-edit mutation is issued

#### Scenario: Tile face is not the only CTA home

- **WHEN** the live feed renders multiple place cards
- **THEN** each tile does not require a permanent side-by-side Plan and Generate button pair on the card face for the primary action path

### Requirement: Category media varies without claiming venue photos

Category illustrations used on Explore tiles MUST support visually distinct treatments (including varied aspect ratios or heights across categories) so the masonry feels media-rich. Honesty that media is not a photograph of the OSM venue MUST be conveyed via accessible text (`alt` and/or the detail surface), and MUST NOT be required as a visible caption stamped across every tile face. Image or asset load failure MUST still fall back to a non-photo treatment. The system MUST NOT use `dangerouslySetInnerHTML` or `rehype-raw` for place summaries.

#### Scenario: Varied tile media without face disclaimer stamp

- **WHEN** the live feed shows places from more than one category
- **THEN** tile media treatments are not identical flat panels with a visible “not a photo of this venue” caption on every face, and honesty remains available via `alt` or the detail surface

#### Scenario: Failed media still usable

- **WHEN** a card’s category media fails to load
- **THEN** the card remains usable with name (and category if present) and a non-photo fallback

## MODIFIED Requirements

### Requirement: Card media and copy stay honest

Explore cards MUST NOT claim stock or category illustrations are photographs of that OSM venue. Honesty MUST be available through accessible text (`alt` and/or the place detail surface) and MUST NOT depend on a visible disclaimer caption stamped on every tile face. When `PlaceOut.summary` is present it MAY be shown as text (not raw HTML), typically on the detail surface. Image load failure MUST fall back to a non-photo treatment (gradient, icon, or equivalent). The system MUST NOT use `dangerouslySetInnerHTML` or `rehype-raw` for place summaries.

#### Scenario: Failed image still shows a card

- **WHEN** a card image fails to load
- **THEN** the card remains usable with name (and category if present) and a non-photo fallback

#### Scenario: Summary is not raw HTML

- **WHEN** a live `PlaceOut` has a summary string
- **THEN** it is shown as text or markdown without raw HTML injection

#### Scenario: Honesty is not tile-face stamped

- **WHEN** the live feed renders place tiles
- **THEN** tiles do not require a visible “not a photo of this venue” caption on every card face, while honesty remains available via `alt` or the detail surface
