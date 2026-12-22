## Purpose

Renders post-save hotel cards on the trip page from generated stay fields.

## ADDED Requirements

### Requirement: Stay cards show only generated sourced facts
The Stay block and stay stretch MUST show the hotel `name`. They MUST show `photo_url`, `star_rating`, and `price_total` only when those generated fields are present. When `price_total` is missing, the card MUST keep "Price unknown". When `quote_kind` is `sandbox`, the card MUST say the price is a sandbox quote. The card MUST NOT invent a booking link or a route marker.

#### Scenario: Source returns name, photo, and total
- **WHEN** a stay suggestion includes a name, photo, and stay total
- **THEN** the trip page shows those facts on the stay card

#### Scenario: Missing price keeps unknown copy
- **WHEN** a stay suggestion has a name and no `price_total`
- **THEN** the card shows the name and "Price unknown"

### Requirement: Empty stay reads keep the itinerary usable
When stay reads are loading, empty, or fail, the days MUST stay visible. Empty stays MUST keep "Stays are unavailable." Confirm-as-base MUST appear only when the suggestion includes `place_id`.

#### Scenario: Empty stretch keeps unavailable copy
- **WHEN** a stay stretch has no stay
- **THEN** the days remain visible and the stay area uses "Stays are unavailable."
