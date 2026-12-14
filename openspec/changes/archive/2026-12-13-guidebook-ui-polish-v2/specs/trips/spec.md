## ADDED Requirements

### Requirement: Trip detail reads as an editorial guidebook

On an accessible trip detail page, the itinerary MUST read as a published guidebook rather than a dense admin dump: each day MUST have a clear chapter-style heading (day number and, when Option A narrative title is present, that title), stop rows MUST keep a consistent visual rhythm with the existing fixed media slot before stop identity and times, and preference / status metadata MUST sit in a secondary header band that does not overpower the day chapters. Existing media honesty, markdown-only narrative, Eat catalog placement under the itinerary, stay block, claim/delete, and owner day-edit contracts MUST still hold. The system MUST NOT invent trip titles, destination names, stop photos, or narrative when the API or Option A cache does not provide them.

#### Scenario: Days appear as chapters

- **WHEN** a visitor opens an accessible trip with at least one day that has stops
- **THEN** each day is visually grouped under a chapter-style heading and stop rows remain ordered from `TripOut.places`

#### Scenario: Empty narrative still shows the day

- **WHEN** a day has stops but no Option A narrative title or prose
- **THEN** the day chapter still renders with its day number and stops and does not invent prose

#### Scenario: Media and Eat contracts stay under the polish

- **WHEN** the guidebook layout is shown
- **THEN** stop media slots, hero choice order, Eat under the itinerary, and list-first map rules still behave as already specified for this capability

### Requirement: Non-owner trip chrome stays quieter than owner edit tools

On trip detail, owner-only day-edit and add-stop controls MUST remain available to owners as already specified, but for guests and non-owner viewers those controls MUST stay hidden or disabled with the existing login or ownership paths and MUST NOT dominate the guidebook reading layout. Claim and delete MUST keep their existing visibility and failure-copy rules. The system MUST NOT collapse guest session-mismatch 403 into a login CTA.

#### Scenario: Guest reading an accessible guest trip

- **WHEN** a guest views a trip their session can access
- **THEN** the day chapters and map/list remain primary and day-edit controls are not presented as the main chrome

#### Scenario: Guest forbidden still has no login CTA

- **WHEN** trip GET returns 403 and the viewer is a guest
- **THEN** session-mismatch copy is shown and no login CTA is offered

### Requirement: Map and list selection motion stays intentional and reduced-motion safe

When marker and card share one selection (already required), the UI MAY use short opacity or transform motion (about 150–250ms) to reinforce the shared selection. When the user prefers reduced motion, selection MUST still update without requiring decorative motion. The system MUST NOT add animation libraries or Lottie for this polish.

#### Scenario: Selecting a stop still syncs map and list

- **WHEN** a visitor selects a stop from the list or the map
- **THEN** the matching list row and map marker share selection as already specified

#### Scenario: Reduced motion keeps selection without decorative motion

- **WHEN** the visitor has prefers-reduced-motion and selects a stop
- **THEN** selection still updates and the page does not depend on decorative animation to convey the selected stop
