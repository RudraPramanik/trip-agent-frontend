## 1. Home selected-place chip

- [x] 1.1 Add an explicit selected mode to `DestinationSearch` (id plus optional `place` label). Home passes it; Explore empty search and **Change place** do not.
- [x] 1.2 While selected on home, render a chip with clear, unmount resolve results, and do not request resolve. Show `display_name` and country from the chosen row. If the id is set and `place` is missing, show generic selected-place copy and do not show the uuid.
- [x] 1.3 On row or hub select, replace the URL with `?destination=<id>&place=<display name>`. Clear removes both, restores an empty typeable field, and shows no results until a new query of at least two characters.
- [x] 1.4 Leave hub and ambiguous lists mounted and the field typeable until one option is chosen.

## 2. Quiet place-count gate

- [x] 2.1 In the readiness card, remove tier, score, enriched percent, indexed percent, the tier badge, and sparse or limited warning copy. Keep the readiness fetch.
- [x] 2.2 When `place_count` is at least 10, show **Generate trip** immediately (no get-places click), linking to `/generate?destination=` and including `place` when known. The click must not POST planner generate.
- [x] 2.3 When `place_count` is below 10, show **Get places for this trip** and do not auto-call prepare. On click, POST prepare with no `radius_km`, poll as today, and show one “Finding places…” line. On floor, swap to **Generate trip**. On timeout, 404, 5xx, and 429, keep the current failure and retry behavior.

## 3. Compose without id or coordinates

- [x] 3.1 Remove the visible destination uuid and the advanced base latitude/longitude block from compose. Keep the hidden `destination_id`, Days, and Stay.
- [x] 3.2 Submit `base_lat` and `base_lng` unset. Show the `place` label when the generate URL has it; otherwise show generic selected-place copy and still do not show the uuid.
- [x] 3.3 Point the 409 not-ready copy at getting places on home, matching the new button, and keep the link back to `/?destination=`.

## 4. Home copy and checks

- [x] 4.1 Update the home hero so it describes search, getting places when the catalog is short, and generating the trip.
- [x] 4.2 Check home: select becomes a chip and other rows leave the document; clear restores typing; a short catalog shows only get-places; a catalog already at the floor shows **Generate trip**; compose hides the id and coordinates and still submits `destination_id`.
- [x] 4.3 Check Explore empty search and **Change place** stay typeable with a destination already selected.
